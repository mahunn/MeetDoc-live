-- Migration: 07_oauth_profile_metadata.sql
-- Purpose: Support Google OAuth (and other social providers) metadata cleanly when
-- creating public.profiles rows, while strictly enforcing role = 'patient' for all
-- self-registered / OAuth users.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_full_name text;
  v_avatar_url text;
  v_custom_id text;
BEGIN
  -- Security hardening: Public / OAuth sign-ups can ONLY ever be 'patient'.
  -- Admin-created doctors pass 'provisioned_role' inside raw_app_meta_data.
  IF NEW.raw_app_meta_data IS NOT NULL AND NEW.raw_app_meta_data ? 'provisioned_role' THEN
    v_role := NEW.raw_app_meta_data->>'provisioned_role';
    IF v_role NOT IN ('patient', 'doctor', 'admin') THEN
      v_role := 'patient';
    END IF;
  ELSE
    v_role := 'patient';
  END IF;

  v_full_name := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'name', ''),
    split_part(NEW.email, '@', 1)
  );

  v_avatar_url := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'avatar_url', ''),
    NULLIF(NEW.raw_user_meta_data->>'picture', '')
  );

  -- Sync role to app_metadata for JWT claims
  UPDATE auth.users
  SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', v_role)
  WHERE id = NEW.id;

  INSERT INTO public.profiles (id, email, full_name, phone, avatar_url, role, account_status, preferred_language)
  VALUES (
    NEW.id,
    NEW.email,
    v_full_name,
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    v_avatar_url,
    v_role,
    CASE WHEN v_role = 'doctor' THEN 'pending_verification' ELSE 'active' END,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'preferred_language', ''), 'en')
  )
  ON CONFLICT (id) DO NOTHING;

  -- Automatically create patient row if patient
  IF v_role = 'patient' THEN
    v_custom_id := 'PT-' || lpad(nextval('public.seq_patient_custom_id')::text, 4, '0');
    INSERT INTO public.patients (user_id, custom_id)
    VALUES (NEW.id, v_custom_id)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

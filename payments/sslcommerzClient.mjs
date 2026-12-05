import {
  buildSupabaseServerHeaders,
  fetchAuthoritativeAppointment,
  settleAppointmentInSupabase,
} from './bkashClient.mjs'

const DEFAULT_SANDBOX_BASE_URL = 'https://sandbox.sslcommerz.com'
const DEFAULT_LIVE_BASE_URL = 'https://securepay.sslcommerz.com'
const DEFAULT_SUPABASE_URL = 'https://mubtuzslqoujoelzpxbg.supabase.co'

function cleanEnv(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function isPlaceholder(value) {
  if (!value) return true
  const lower = value.toLowerCase()
  return (
    lower.includes('your_ssl') ||
    lower.includes('your_store') ||
    lower.includes('your_rotated') ||
    lower.includes('your-supabase') ||
    lower.includes('paste-your') ||
    lower.includes('placeholder') ||
    (value.startsWith('<') && value.endsWith('>'))
  )
}

function isValidSupabaseServerKeyFormat(value) {
  if (isPlaceholder(value)) return false
  return value.startsWith('sb_secret_') || value.split('.').length === 3
}

export function getSslCommerzConfig(env = process.env) {
  const isLive = cleanEnv(env.SSLCZ_IS_LIVE).toLowerCase() === 'true'
  const baseUrl = (
    cleanEnv(env.SSLCZ_BASE_URL) ||
    (isLive ? DEFAULT_LIVE_BASE_URL : DEFAULT_SANDBOX_BASE_URL)
  ).replace(/\/+$/, '')

  const storeId = cleanEnv(env.SSLCZ_STORE_ID)
  const storePasswd = cleanEnv(env.SSLCZ_STORE_PASSWD)

  const supabaseUrl = (
    cleanEnv(env.SUPABASE_URL) ||
    cleanEnv(env.VITE_SUPABASE_URL) ||
    DEFAULT_SUPABASE_URL
  ).replace(/\/+$/, '')
  const supabaseSecretKey =
    cleanEnv(env.SUPABASE_SECRET_KEY) || cleanEnv(env.SUPABASE_SERVICE_ROLE_KEY)

  const sslcommerzConfigured = !isPlaceholder(storeId) && !isPlaceholder(storePasswd)
  const supabaseSettlementConfigured =
    Boolean(supabaseUrl) && isValidSupabaseServerKeyFormat(supabaseSecretKey)

  const mode = !isLive && baseUrl.includes('sandbox') ? 'sandbox' : 'live'

  return {
    baseUrl,
    storeId,
    storePasswd,
    sslcommerzConfigured,
    supabaseUrl,
    supabaseSecretKey,
    supabaseSettlementConfigured,
    mode,
    publicAppUrl: (
      cleanEnv(env.PUBLIC_APP_URL) || 'https://meetdoc-live.vercel.app'
    ).replace(/\/+$/, ''),
    mobileDeepLinkCallback:
      cleanEnv(env.MOBILE_DEEP_LINK_CALLBACK) ||
      'com.meetdoc.meetdocmobile://payment-callback',
  }
}

export function mapSslCommerzMethod(cardType, fallback = 'bKash') {
  const raw = String(cardType || '').toLowerCase()
  if (raw.includes('bkash')) return 'bKash'
  if (raw.includes('nagad')) return 'Nagad'
  if (
    raw.includes('visa') ||
    raw.includes('master') ||
    raw.includes('amex') ||
    raw.includes('card')
  ) {
    return 'Visa/Mastercard'
  }
  if (
    raw.includes('bank') ||
    raw.includes('city') ||
    raw.includes('brac') ||
    raw.includes('ibbl') ||
    raw.includes('ebl') ||
    raw.includes('mtbl')
  ) {
    return 'Bank Transfer'
  }
  const allowed = new Set(['bKash', 'Nagad', 'Visa/Mastercard', 'Bank Transfer'])
  return allowed.has(fallback) ? fallback : 'bKash'
}

export function normalizeDemoPhone(phone) {
  const cleaned = String(phone || '').trim().replace(/[^\d+]/g, '')
  return cleaned.length >= 6 ? cleaned.slice(0, 20) : '01700000000'
}

export function resolveSafeOrigin(candidateOrigin, publicAppUrl) {
  if (typeof candidateOrigin !== 'string') return publicAppUrl
  const trimmed = candidateOrigin.trim().replace(/\/+$/, '')
  if (!/^https?:\/\/[^/\s]+$/i.test(trimmed)) return publicAppUrl
  try {
    const parsed = new URL(trimmed)
    const allowedPublic = new URL(publicAppUrl)
    if (parsed.origin === allowedPublic.origin) return parsed.origin
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname.endsWith('.vercel.app')
    ) {
      return parsed.origin
    }
  } catch {
    return publicAppUrl
  }
  return publicAppUrl
}

export function buildSslCommerzTranId(invoiceNumber) {
  const cleanInvoice =
    String(invoiceNumber || 'APT')
      .replace(/[^0-9a-zA-Z_-]/g, '')
      .slice(0, 14) || 'APT'
  const suffix = Date.now().toString(36).toUpperCase().slice(-8)
  return `MD_${cleanInvoice}_${suffix}`.slice(0, 30)
}

export async function createSslCommerzSession(
  config,
  {
    amount,
    appointmentId = '',
    merchantInvoiceNumber = '',
    paymentMethod = 'bKash',
    customerName = 'MeetDoc Patient',
    customerEmail = 'patient@meetdoc.app',
    customerPhone = '01700000000',
    productName = 'MeetDoc Telehealth Consultation',
    successUrl,
    failUrl,
    cancelUrl,
    ipnUrl,
    source = 'web',
  },
  fetchImpl = globalThis.fetch
) {
  if (!config.sslcommerzConfigured) {
    throw new Error(
      'SSLCommerz is not configured yet. Set SSLCZ_STORE_ID and SSLCZ_STORE_PASSWD in Vercel Environment Variables.'
    )
  }

  const numericAmount = Number(amount)
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error('Invalid payment amount.')
  }

  const tranId = buildSslCommerzTranId(merchantInvoiceNumber || appointmentId)
  const safeName = String(customerName || 'MeetDoc Patient').trim().slice(0, 50) || 'MeetDoc Patient'
  const safeEmail =
    typeof customerEmail === 'string' && customerEmail.includes('@')
      ? customerEmail.trim().slice(0, 50)
      : 'patient@meetdoc.app'
  const safePhone = normalizeDemoPhone(customerPhone)
  const safeProduct = String(productName || 'MeetDoc Telehealth Consultation').trim().slice(0, 120)

  const form = new URLSearchParams({
    store_id: config.storeId,
    store_passwd: config.storePasswd,
    total_amount: numericAmount.toFixed(2),
    currency: 'BDT',
    tran_id: tranId,
    success_url: successUrl,
    fail_url: failUrl,
    cancel_url: cancelUrl,
    ipn_url: ipnUrl,
    shipping_method: 'NO',
    product_name: safeProduct,
    product_category: 'Healthcare',
    product_profile: 'non-physical-goods',
    cus_name: safeName,
    cus_email: safeEmail,
    cus_add1: 'Dhaka',
    cus_city: 'Dhaka',
    cus_postcode: '1207',
    cus_country: 'Bangladesh',
    cus_phone: safePhone,
    value_a: String(appointmentId || ''),
    value_b: String(merchantInvoiceNumber || tranId),
    value_c: String(paymentMethod || 'bKash'),
    value_d: String(source || 'web'),
  })

  const res = await fetchImpl(`${config.baseUrl}/gwprocess/v4/api.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: form.toString(),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok || data.status !== 'SUCCESS' || !data.GatewayPageURL) {
    throw new Error(
      data.failedreason ||
        data.message ||
        `SSLCommerz session initialization failed (HTTP ${res.status})`
    )
  }

  return {
    provider: 'SSLCommerz',
    sessionkey: data.sessionkey || null,
    gatewayUrl: data.GatewayPageURL,
    tranId,
    amount: numericAmount.toFixed(2),
    currency: 'BDT',
    merchantInvoiceNumber: merchantInvoiceNumber || tranId,
    mode: config.mode,
  }
}

export async function validateSslCommerzPayment(
  config,
  valId,
  fetchImpl = globalThis.fetch
) {
  if (!config.sslcommerzConfigured) {
    throw new Error('SSLCommerz credentials are not configured on the payment server.')
  }
  if (!valId || typeof valId !== 'string') {
    throw new Error('val_id is required to validate an SSLCommerz transaction.')
  }

  const query = new URLSearchParams({
    val_id: valId,
    store_id: config.storeId,
    store_passwd: config.storePasswd,
    v: '1',
    format: 'json',
  })

  const res = await fetchImpl(
    `${config.baseUrl}/validator/api/validationserverAPI.php?${query.toString()}`,
    {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }
  )

  const data = await res.json().catch(() => ({}))
  const status = String(data.status || '').toUpperCase()
  if (!res.ok || (status !== 'VALID' && status !== 'VALIDATED')) {
    throw new Error(
      data.error ||
        data.failedreason ||
        `SSLCommerz validation failed (status: ${status || `HTTP ${res.status}`}).`
    )
  }

  return {
    valId: data.val_id || valId,
    tranId: data.tran_id || '',
    bankTranId: data.bank_tran_id || '',
    trxID: data.bank_tran_id || data.tran_id || data.val_id || valId,
    amount: data.currency_amount || data.amount || null,
    currency: data.currency_type || data.currency || 'BDT',
    status,
    cardType: data.card_type || '',
    cardIssuer: data.card_issuer || '',
    paymentMethod: mapSslCommerzMethod(data.card_type || data.card_issuer, data.value_c || 'bKash'),
    appointmentId: data.value_a || '',
    customId: data.value_b || '',
    requestedMethod: data.value_c || '',
    source: data.value_d || 'web',
  }
}

export {
  buildSupabaseServerHeaders,
  fetchAuthoritativeAppointment,
  settleAppointmentInSupabase,
}

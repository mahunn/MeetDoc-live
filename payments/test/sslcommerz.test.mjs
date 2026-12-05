import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createSslCommerzSession,
  getSslCommerzConfig,
  mapSslCommerzMethod,
  normalizeDemoPhone,
  resolveSafeOrigin,
  validateSslCommerzPayment,
} from '../sslcommerzClient.mjs'

test('getSslCommerzConfig reports unconfigured for placeholder or empty values', () => {
  const cfg = getSslCommerzConfig({
    SSLCZ_STORE_ID: 'your_sslcommerz_store_id',
    SSLCZ_STORE_PASSWD: '',
  })
  assert.equal(cfg.sslcommerzConfigured, false)
  assert.equal(cfg.mode, 'sandbox')
  assert.equal(cfg.baseUrl, 'https://sandbox.sslcommerz.com')
})

test('normalizeDemoPhone accepts any demo phone number and falls back safely', () => {
  assert.equal(normalizeDemoPhone('01828-034555'), '01828034555')
  assert.equal(normalizeDemoPhone('+880 1711-000000'), '+8801711000000')
  assert.equal(normalizeDemoPhone('1234567890'), '1234567890')
  assert.equal(normalizeDemoPhone(''), '01700000000')
})

test('mapSslCommerzMethod maps SSLCommerz card_type values to MeetDoc ledger methods', () => {
  assert.equal(mapSslCommerzMethod('BKASH-BKash'), 'bKash')
  assert.equal(mapSslCommerzMethod('NAGAD-Nagad'), 'Nagad')
  assert.equal(mapSslCommerzMethod('VISA-Dutch Bangla'), 'Visa/Mastercard')
  assert.equal(mapSslCommerzMethod('CITYTOUCH-City Bank'), 'Bank Transfer')
  assert.equal(mapSslCommerzMethod('', 'Nagad'), 'Nagad')
})

test('resolveSafeOrigin permits production, localhost, and Vercel preview origins only', () => {
  const pub = 'https://meetdoc-live.vercel.app'
  assert.equal(resolveSafeOrigin('http://localhost:5173', pub), 'http://localhost:5173')
  assert.equal(resolveSafeOrigin('https://meetdoc-live.vercel.app/', pub), 'https://meetdoc-live.vercel.app')
  assert.equal(resolveSafeOrigin('https://evil.example.com', pub), pub)
})

test('createSslCommerzSession posts v4 form payload and returns GatewayPageURL', async () => {
  let captured = null
  const mockFetch = async (url, opts) => {
    captured = { url, opts }
    return {
      ok: true,
      status: 200,
      json: async () => ({
        status: 'SUCCESS',
        sessionkey: 'SSLCZ_SESSION_123',
        GatewayPageURL: 'https://sandbox.sslcommerz.com/EasyCheckOut/test123',
      }),
    }
  }

  const cfg = getSslCommerzConfig({
    SSLCZ_STORE_ID: 'meetd67890abcdef',
    SSLCZ_STORE_PASSWD: 'meetd67890abcdef@ssl',
  })

  const session = await createSslCommerzSession(
    cfg,
    {
      amount: 1200,
      appointmentId: 'apt-uuid-1',
      merchantInvoiceNumber: 'APT-9213',
      paymentMethod: 'bKash',
      customerName: 'Mahin Ahmad',
      customerEmail: 'mahin@example.com',
      customerPhone: '01828034555',
      successUrl: 'https://meetdoc-live.vercel.app/api/sslcommerz/success',
      failUrl: 'https://meetdoc-live.vercel.app/api/sslcommerz/fail',
      cancelUrl: 'https://meetdoc-live.vercel.app/api/sslcommerz/cancel',
      ipnUrl: 'https://meetdoc-live.vercel.app/api/sslcommerz/ipn',
    },
    mockFetch
  )

  assert.equal(session.provider, 'SSLCommerz')
  assert.equal(session.gatewayUrl, 'https://sandbox.sslcommerz.com/EasyCheckOut/test123')
  assert.equal(captured.url, 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php')
  assert.equal(captured.opts.headers['Content-Type'], 'application/x-www-form-urlencoded')

  const params = new URLSearchParams(captured.opts.body)
  assert.equal(params.get('store_id'), 'meetd67890abcdef')
  assert.equal(params.get('total_amount'), '1200.00')
  assert.equal(params.get('cus_phone'), '01828034555')
  assert.equal(params.get('shipping_method'), 'NO')
  assert.equal(params.get('value_a'), 'apt-uuid-1')
})

test('validateSslCommerzPayment validates val_id and extracts normalized transaction data', async () => {
  const mockFetch = async (url) => {
    assert.match(url, /\/validator\/api\/validationserverAPI\.php\?/)
    assert.match(url, /val_id=VAL_998877/)
    return {
      ok: true,
      status: 200,
      json: async () => ({
        status: 'VALID',
        val_id: 'VAL_998877',
        tran_id: 'MD_APT-9213_ABC123',
        bank_tran_id: '261205141234001',
        currency_amount: '1200.00',
        currency_type: 'BDT',
        card_type: 'BKASH-BKash',
        value_a: 'apt-uuid-1',
        value_b: 'APT-9213',
        value_c: 'bKash',
        value_d: 'web',
      }),
    }
  }

  const cfg = getSslCommerzConfig({
    SSLCZ_STORE_ID: 'meetd67890abcdef',
    SSLCZ_STORE_PASSWD: 'meetd67890abcdef@ssl',
  })

  const validated = await validateSslCommerzPayment(cfg, 'VAL_998877', mockFetch)
  assert.equal(validated.status, 'VALID')
  assert.equal(validated.trxID, '261205141234001')
  assert.equal(validated.paymentMethod, 'bKash')
  assert.equal(validated.appointmentId, 'apt-uuid-1')
})

test('Express /api/payments/status and /api/sslcommerz/success validate and redirect with 303', async () => {
  const { createPaymentsApp } = await import('../index.mjs')

  const mockFetch = async (url) => {
    if (url.includes('/rest/v1/appointments?')) {
      return {
        ok: true,
        status: 200,
        json: async () => [
          {
            id: 'apt-uuid-1',
            custom_id: 'APT-9213',
            consultation_fee: 1200,
            payment_status: 'PENDING',
            status: 'UPCOMING',
          },
        ],
      }
    }
    if (url.includes('/validator/api/validationserverAPI.php')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          status: 'VALID',
          val_id: 'VAL_ROUTE_1',
          tran_id: 'MD_APT9213_XYZ',
          bank_tran_id: 'BANK_TRX_777',
          currency_amount: '1200.00',
          currency_type: 'BDT',
          card_type: 'NAGAD-Nagad',
          value_a: 'apt-uuid-1',
          value_b: 'APT-9213',
          value_c: 'Nagad',
          value_d: 'web',
        }),
      }
    }
    if (url.endsWith('/rest/v1/rpc/confirm_appointment_payment')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({ success: true, payment_status: 'PAID' }),
      }
    }
    throw new Error(`Unexpected fetch URL: ${url}`)
  }

  const app = createPaymentsApp({
    env: {
      SSLCZ_STORE_ID: 'meetd67890abcdef',
      SSLCZ_STORE_PASSWD: 'meetd67890abcdef@ssl',
      SUPABASE_URL: 'https://mubtuzslqoujoelzpxbg.supabase.co',
      SUPABASE_SECRET_KEY: 'sb_secret_test_key',
      PUBLIC_APP_URL: 'https://meetdoc-live.vercel.app',
    },
    fetchImpl: mockFetch,
  })

  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const { port } = server.address()

  try {
    const statusRes = await fetch(`http://127.0.0.1:${port}/api/payments/status`)
    assert.equal(statusRes.status, 200)
    const statusJson = await statusRes.json()
    assert.equal(statusJson.activeProvider, 'sslcommerz')
    assert.equal(statusJson.sslcommerz.configured, true)

    const successRes = await fetch(
      `http://127.0.0.1:${port}/api/sslcommerz/success?appointmentId=apt-uuid-1&customId=APT-9213&source=web&origin=https://meetdoc-live.vercel.app`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          val_id: 'VAL_ROUTE_1',
          tran_id: 'MD_APT9213_XYZ',
        }).toString(),
        redirect: 'manual',
      }
    )

    assert.equal(successRes.status, 303)
    const location = successRes.headers.get('location') || ''
    assert.match(location, /^https:\/\/meetdoc-live\.vercel\.app\/payment\/callback\?/)
    assert.match(location, /provider=sslcommerz/)
    assert.match(location, /status=success/)
    assert.match(location, /trxID=BANK_TRX_777/)
    assert.match(location, /method=Nagad/)
    assert.match(location, /settled=true/)
  } finally {
    await new Promise((resolve) => server.close(resolve))
  }
})

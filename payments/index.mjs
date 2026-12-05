import express from 'express'
import {
  createBkashCheckout,
  executeBkashCheckout,
  fetchAuthoritativeAppointment,
  getBkashConfig,
  settleAppointmentInSupabase,
} from './bkashClient.mjs'
import {
  createSslCommerzSession,
  getSslCommerzConfig,
  resolveSafeOrigin,
  validateSslCommerzPayment,
} from './sslcommerzClient.mjs'

function pickField(req, ...keys) {
  for (const key of keys) {
    const bodyVal = req.body && typeof req.body[key] === 'string' ? req.body[key].trim() : ''
    if (bodyVal) return bodyVal
    const queryVal = req.query && typeof req.query[key] === 'string' ? req.query[key].trim() : ''
    if (queryVal) return queryVal
  }
  return ''
}

export function createPaymentsApp({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  const app = express()
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    if (req.method === 'OPTIONS') {
      res.status(204).end()
      return
    }
    next()
  })

  // Unified gateway status router
  const paymentsRouter = express.Router()

  paymentsRouter.get('/status', (_req, res) => {
    const bkash = getBkashConfig(env)
    const sslcommerz = getSslCommerzConfig(env)
    const activeProvider = sslcommerz.sslcommerzConfigured
      ? 'sslcommerz'
      : bkash.bkashConfigured
      ? 'bkash'
      : null

    res.json({
      activeProvider,
      sslcommerz: {
        provider: 'SSLCommerz',
        configured: sslcommerz.sslcommerzConfigured,
        settlementConfigured: sslcommerz.supabaseSettlementConfigured,
        mode: sslcommerz.mode,
      },
      bkash: {
        provider: 'bKash',
        configured: bkash.bkashConfigured,
        settlementConfigured: bkash.supabaseSettlementConfigured,
        mode: bkash.mode,
      },
    })
  })

  // SSLCommerz v4 Hosted Checkout & Validation router
  const sslRouter = express.Router()

  sslRouter.get('/status', (_req, res) => {
    const config = getSslCommerzConfig(env)
    res.json({
      provider: 'SSLCommerz',
      configured: config.sslcommerzConfigured,
      settlementConfigured: config.supabaseSettlementConfigured,
      mode: config.mode,
    })
  })

  sslRouter.post('/create', async (req, res) => {
    try {
      const config = getSslCommerzConfig(env)
      if (!config.sslcommerzConfigured) {
        res.status(503).json({
          error:
            'SSLCommerz is not configured yet. Set SSLCZ_STORE_ID and SSLCZ_STORE_PASSWD in Vercel Environment Variables.',
        })
        return
      }

      const {
        appointmentId,
        customId,
        amount,
        paymentMethod = 'bKash',
        customerName,
        customerEmail,
        customerPhone,
        doctorName,
        callbackOrigin,
        source = 'web',
      } = req.body || {}

      let authoritativeAmount = amount
      let invoiceNumber =
        customId ||
        (appointmentId ? `APT-${String(appointmentId).slice(0, 8)}` : `MD-${Date.now()}`)

      if (appointmentId && config.supabaseSettlementConfigured) {
        const apt = await fetchAuthoritativeAppointment(config, appointmentId, fetchImpl)
        if (apt.payment_status === 'PAID') {
          res.status(409).json({ error: 'This appointment has already been paid.' })
          return
        }
        authoritativeAmount = apt.consultation_fee
        if (apt.custom_id) {
          invoiceNumber = apt.custom_id
        }
      }

      const origin = resolveSafeOrigin(callbackOrigin, config.publicAppUrl)
      const callbackQuery = new URLSearchParams()
      if (appointmentId) callbackQuery.set('appointmentId', String(appointmentId))
      if (invoiceNumber) callbackQuery.set('customId', String(invoiceNumber))
      if (paymentMethod) callbackQuery.set('method', String(paymentMethod))
      callbackQuery.set('source', source === 'mobile' ? 'mobile' : 'web')
      callbackQuery.set('origin', origin)

      const qs = callbackQuery.toString()
      const successUrl = `${origin}/api/sslcommerz/success?${qs}`
      const failUrl = `${origin}/api/sslcommerz/fail?${qs}`
      const cancelUrl = `${origin}/api/sslcommerz/cancel?${qs}`
      const ipnUrl = `${config.publicAppUrl}/api/sslcommerz/ipn`

      const productName = doctorName
        ? `MeetDoc Consultation — ${doctorName}`
        : 'MeetDoc Telehealth Consultation'

      const session = await createSslCommerzSession(
        config,
        {
          amount: authoritativeAmount,
          appointmentId: appointmentId || '',
          merchantInvoiceNumber: invoiceNumber,
          paymentMethod,
          customerName,
          customerEmail,
          customerPhone,
          productName,
          successUrl,
          failUrl,
          cancelUrl,
          ipnUrl,
          source: source === 'mobile' ? 'mobile' : 'web',
        },
        fetchImpl
      )

      res.json({
        success: true,
        ...session,
      })
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to create SSLCommerz checkout session.',
      })
    }
  })

  const handleSslSuccess = async (req, res) => {
    const config = getSslCommerzConfig(env)
    const valId = pickField(req, 'val_id')
    const tranId = pickField(req, 'tran_id')
    const appointmentId = pickField(req, 'appointmentId', 'value_a')
    const customId = pickField(req, 'customId', 'value_b')
    const requestedMethod = pickField(req, 'method', 'value_c') || 'bKash'
    const source = pickField(req, 'source', 'value_d') || 'web'
    const origin = resolveSafeOrigin(pickField(req, 'origin'), config.publicAppUrl)

    const redirectBase =
      source === 'mobile'
        ? config.mobileDeepLinkCallback
        : `${origin}/payment/callback`

    const params = new URLSearchParams({ provider: 'sslcommerz' })
    if (appointmentId) params.set('appointmentId', appointmentId)
    if (customId) params.set('customId', customId)

    if (!valId) {
      params.set('status', 'failed')
      params.set('message', 'Missing SSLCommerz validation ID (val_id).')
      res.redirect(303, `${redirectBase}?${params.toString()}`)
      return
    }

    try {
      const validated = await validateSslCommerzPayment(config, valId, fetchImpl)
      const resolvedAppointmentId = appointmentId || validated.appointmentId
      const resolvedCustomId = customId || validated.customId
      const resolvedMethod = validated.paymentMethod || requestedMethod

      if (resolvedAppointmentId && config.supabaseSettlementConfigured) {
        const apt = await fetchAuthoritativeAppointment(config, resolvedAppointmentId, fetchImpl)
        const expectedAmount = Number(apt.consultation_fee)
        const paidAmount = Number(validated.amount)
        if (
          Number.isFinite(expectedAmount) &&
          Number.isFinite(paidAmount) &&
          Math.abs(expectedAmount - paidAmount) > 1
        ) {
          throw new Error(
            `Validated amount (৳${paidAmount}) does not match consultation fee (৳${expectedAmount}).`
          )
        }
      }

      const settlement = await settleAppointmentInSupabase(
        config,
        {
          appointmentId: resolvedAppointmentId,
          trxID: validated.trxID || tranId || valId,
          paymentMethod: resolvedMethod,
        },
        fetchImpl
      )

      if (resolvedCustomId) params.set('customId', resolvedCustomId)
      params.set('status', 'success')
      params.set('trxID', validated.trxID || tranId || valId)
      params.set('valId', validated.valId)
      if (validated.amount) params.set('amount', String(validated.amount))
      params.set('method', resolvedMethod)
      params.set('settled', settlement.settled ? 'true' : 'false')
      if (!settlement.settled && settlement.reason) {
        params.set('settlementNotice', settlement.reason)
      }

      res.redirect(303, `${redirectBase}?${params.toString()}`)
    } catch (err) {
      params.set('status', 'failed')
      params.set(
        'message',
        err instanceof Error ? err.message : 'SSLCommerz payment validation failed.'
      )
      res.redirect(303, `${redirectBase}?${params.toString()}`)
    }
  }

  const handleSslFailureOrCancel = (outcome) => (req, res) => {
    const config = getSslCommerzConfig(env)
    const appointmentId = pickField(req, 'appointmentId', 'value_a')
    const customId = pickField(req, 'customId', 'value_b')
    const source = pickField(req, 'source', 'value_d') || 'web'
    const origin = resolveSafeOrigin(pickField(req, 'origin'), config.publicAppUrl)
    const errorMsg = pickField(req, 'error', 'failedreason', 'message')

    const redirectBase =
      source === 'mobile'
        ? config.mobileDeepLinkCallback
        : `${origin}/payment/callback`

    const params = new URLSearchParams({
      provider: 'sslcommerz',
      status: outcome,
    })
    if (appointmentId) params.set('appointmentId', appointmentId)
    if (customId) params.set('customId', customId)
    if (errorMsg) params.set('message', errorMsg)

    res.redirect(303, `${redirectBase}?${params.toString()}`)
  }

  sslRouter.post('/success', handleSslSuccess)
  sslRouter.get('/success', handleSslSuccess)
  sslRouter.post('/fail', handleSslFailureOrCancel('failed'))
  sslRouter.get('/fail', handleSslFailureOrCancel('failed'))
  sslRouter.post('/cancel', handleSslFailureOrCancel('cancelled'))
  sslRouter.get('/cancel', handleSslFailureOrCancel('cancelled'))

  sslRouter.post('/ipn', async (req, res) => {
    try {
      const config = getSslCommerzConfig(env)
      const valId = pickField(req, 'val_id')
      const status = pickField(req, 'status').toUpperCase()
      if (!valId || (status && status !== 'VALID' && status !== 'VALIDATED')) {
        res.status(200).json({ received: true, settled: false })
        return
      }
      const validated = await validateSslCommerzPayment(config, valId, fetchImpl)
      const appointmentId = pickField(req, 'value_a') || validated.appointmentId
      const settlement = await settleAppointmentInSupabase(
        config,
        {
          appointmentId,
          trxID: validated.trxID,
          paymentMethod: validated.paymentMethod,
        },
        fetchImpl
      )
      res.status(200).json({ received: true, settled: settlement.settled })
    } catch (err) {
      res.status(500).json({
        received: false,
        error: err instanceof Error ? err.message : 'IPN validation failed.',
      })
    }
  })

  // bKash Tokenized Checkout router (preserved for direct bKash merchant credentials)
  const bkashRouter = express.Router()

  bkashRouter.get('/status', (_req, res) => {
    const config = getBkashConfig(env)
    res.json({
      provider: 'bKash',
      configured: config.bkashConfigured,
      settlementConfigured: config.supabaseSettlementConfigured,
      mode: config.mode,
    })
  })

  bkashRouter.post('/create', async (req, res) => {
    try {
      const config = getBkashConfig(env)
      if (!config.bkashConfigured) {
        res.status(503).json({
          error:
            'bKash Tokenized Checkout is not configured yet. Set BKASH_APP_KEY, BKASH_APP_SECRET, BKASH_USERNAME, and BKASH_PASSWORD in Vercel Environment Variables.',
        })
        return
      }

      const {
        appointmentId,
        customId,
        amount,
        payerReference,
        callbackOrigin,
        source = 'web',
      } = req.body || {}

      let authoritativeAmount = amount
      let invoiceNumber =
        customId ||
        (appointmentId ? `APT-${String(appointmentId).slice(0, 8)}` : `MD-${Date.now()}`)

      if (appointmentId && config.supabaseSettlementConfigured) {
        const apt = await fetchAuthoritativeAppointment(config, appointmentId, fetchImpl)
        if (apt.payment_status === 'PAID') {
          res.status(409).json({ error: 'This appointment has already been paid.' })
          return
        }
        authoritativeAmount = apt.consultation_fee
        if (apt.custom_id) {
          invoiceNumber = apt.custom_id
        }
      }

      const origin = resolveSafeOrigin(callbackOrigin, config.publicAppUrl)

      const query = new URLSearchParams()
      if (appointmentId) query.set('appointmentId', String(appointmentId))
      if (invoiceNumber) query.set('customId', String(invoiceNumber))

      let callbackURL
      if (source === 'mobile') {
        query.set('source', 'mobile')
        callbackURL = `${origin}/api/bkash/callback?${query.toString()}`
      } else {
        callbackURL = `${origin}/payment/bkash/callback?${query.toString()}`
      }

      const checkout = await createBkashCheckout(
        config,
        {
          amount: authoritativeAmount,
          payerReference: payerReference || invoiceNumber,
          callbackURL,
          merchantInvoiceNumber: invoiceNumber,
        },
        fetchImpl
      )

      res.json({
        success: true,
        ...checkout,
      })
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to create bKash checkout session.',
      })
    }
  })

  bkashRouter.post('/execute', async (req, res) => {
    try {
      const config = getBkashConfig(env)
      const { paymentID, appointmentId } = req.body || {}

      if (!paymentID) {
        res.status(400).json({ error: 'paymentID is required.' })
        return
      }

      const executed = await executeBkashCheckout(config, paymentID, fetchImpl)
      const settlement = await settleAppointmentInSupabase(
        config,
        { appointmentId, trxID: executed.trxID, paymentMethod: 'bKash' },
        fetchImpl
      )

      res.json({
        success: true,
        status: 'PAID',
        paymentID: executed.paymentID,
        trxID: executed.trxID,
        amount: executed.amount,
        currency: executed.currency,
        merchantInvoiceNumber: executed.merchantInvoiceNumber,
        settled: settlement.settled,
        settlementNotice: settlement.reason || null,
      })
    } catch (err) {
      res.status(502).json({
        success: false,
        error: err instanceof Error ? err.message : 'bKash payment execution failed.',
      })
    }
  })

  bkashRouter.get('/callback', async (req, res) => {
    const config = getBkashConfig(env)
    const paymentID = typeof req.query.paymentID === 'string' ? req.query.paymentID : ''
    const status = typeof req.query.status === 'string' ? req.query.status : 'failure'
    const appointmentId = typeof req.query.appointmentId === 'string' ? req.query.appointmentId : ''
    const customId = typeof req.query.customId === 'string' ? req.query.customId : ''
    const source = typeof req.query.source === 'string' ? req.query.source : 'web'

    const redirectBase =
      source === 'mobile'
        ? config.mobileDeepLinkCallback
        : `${config.publicAppUrl}/payment/bkash/callback`

    const params = new URLSearchParams()
    if (appointmentId) params.set('appointmentId', appointmentId)
    if (customId) params.set('customId', customId)

    if (status !== 'success' || !paymentID) {
      params.set('status', status || 'cancelled')
      res.redirect(302, `${redirectBase}?${params.toString()}`)
      return
    }

    try {
      const executed = await executeBkashCheckout(config, paymentID, fetchImpl)
      await settleAppointmentInSupabase(
        config,
        { appointmentId, trxID: executed.trxID, paymentMethod: 'bKash' },
        fetchImpl
      )
      params.set('status', 'success')
      params.set('trxID', executed.trxID)
      params.set('paymentID', executed.paymentID)
      res.redirect(302, `${redirectBase}?${params.toString()}`)
    } catch (err) {
      params.set('status', 'failure')
      params.set('message', err instanceof Error ? err.message : 'Payment execution failed')
      res.redirect(302, `${redirectBase}?${params.toString()}`)
    }
  })

  // Mount gateway routers (Vercel services preserves full request path)
  app.use('/api/payments', paymentsRouter)
  app.use('/api/sslcommerz', sslRouter)
  app.use('/api/bkash', bkashRouter)
  // Standalone local fallback
  app.use('/', bkashRouter)

  return app
}

const app = createPaymentsApp()
export default app

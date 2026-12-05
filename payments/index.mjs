import express from 'express'
import {
  createBkashCheckout,
  executeBkashCheckout,
  fetchAuthoritativeAppointment,
  generateSandboxPaymentId,
  generateSandboxTrxId,
  getBkashConfig,
  settleAppointmentInSupabase,
  validateSandboxCredentials,
} from './bkashClient.mjs'

export function createPaymentsApp({ env = process.env, fetchImpl = globalThis.fetch } = {}) {
  const app = express()
  app.use(express.json())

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

  const router = express.Router()

  router.get('/status', (_req, res) => {
    const config = getBkashConfig(env)
    res.json({
      provider: 'bKash',
      configured: config.bkashConfigured,
      settlementConfigured: config.supabaseSettlementConfigured,
      mode: config.mode,
    })
  })

  router.post('/create', async (req, res) => {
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
      let invoiceNumber = customId || (appointmentId ? `APT-${String(appointmentId).slice(0, 8)}` : `MD-${Date.now()}`)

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

      const origin =
        typeof callbackOrigin === 'string' && /^https?:\/\/[^/\s]+$/i.test(callbackOrigin.trim())
          ? callbackOrigin.trim().replace(/\/+$/, '')
          : config.publicAppUrl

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

      if (config.useCustomSandbox) {
        const numericAmount = Number(authoritativeAmount)
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
          res.status(400).json({ error: 'Invalid payment amount.' })
          return
        }
        const paymentID = generateSandboxPaymentId()
        const checkoutParams = new URLSearchParams()
        checkoutParams.set('paymentID', paymentID)
        if (appointmentId) checkoutParams.set('appointmentId', String(appointmentId))
        if (invoiceNumber) checkoutParams.set('customId', String(invoiceNumber))
        checkoutParams.set('amount', String(numericAmount))
        if (payerReference) checkoutParams.set('phone', String(payerReference))
        checkoutParams.set('source', source === 'mobile' ? 'mobile' : 'web')

        res.json({
          success: true,
          paymentID,
          bkashURL: `${origin}/payment/bkash/checkout?${checkoutParams.toString()}`,
          amount: String(numericAmount),
          currency: 'BDT',
          merchantInvoiceNumber: invoiceNumber,
          mode: 'sandbox',
        })
        return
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

  router.post('/sandbox/confirm', async (req, res) => {
    try {
      const config = getBkashConfig(env)
      if (!config.useCustomSandbox) {
        res.status(403).json({ error: 'Sandbox checkout confirmation is disabled in live mode.' })
        return
      }

      const { paymentID, appointmentId, customId, walletNumber, otp, pin } = req.body || {}
      const check = validateSandboxCredentials(config, { walletNumber, otp, pin })
      if (!check.valid) {
        res.status(400).json({ success: false, error: check.error })
        return
      }

      let amount = null
      let invoiceNumber = customId || null

      if (appointmentId && config.supabaseSettlementConfigured) {
        const apt = await fetchAuthoritativeAppointment(config, appointmentId, fetchImpl)
        if (apt.payment_status === 'PAID') {
          res.status(409).json({ success: false, error: 'This appointment has already been paid.' })
          return
        }
        amount = String(apt.consultation_fee)
        if (apt.custom_id) invoiceNumber = apt.custom_id
      }

      const trxID = generateSandboxTrxId()
      const settlement = await settleAppointmentInSupabase(
        config,
        { appointmentId, trxID, paymentMethod: 'bKash' },
        fetchImpl
      )

      const mobileParams = new URLSearchParams()
      mobileParams.set('status', 'success')
      mobileParams.set('trxID', trxID)
      if (paymentID) mobileParams.set('paymentID', String(paymentID))
      if (appointmentId) mobileParams.set('appointmentId', String(appointmentId))
      if (invoiceNumber) mobileParams.set('customId', String(invoiceNumber))

      res.json({
        success: true,
        status: 'PAID',
        paymentID: paymentID || generateSandboxPaymentId(),
        trxID,
        amount,
        currency: 'BDT',
        merchantInvoiceNumber: invoiceNumber,
        customerMsisdn: check.walletNumber,
        settled: settlement.settled,
        settlementNotice: settlement.reason || null,
        mobileRedirectUrl: `${config.mobileDeepLinkCallback}?${mobileParams.toString()}`,
      })
    } catch (err) {
      res.status(500).json({
        success: false,
        error: err instanceof Error ? err.message : 'Failed to confirm sandbox bKash payment.',
      })
    }
  })

  router.post('/execute', async (req, res) => {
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

  router.get('/callback', async (req, res) => {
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

  // Mount at both /api/bkash (Vercel services path preservation) and root (standalone local)
  app.use('/api/bkash', router)
  app.use('/', router)

  return app
}

const app = createPaymentsApp()
export default app

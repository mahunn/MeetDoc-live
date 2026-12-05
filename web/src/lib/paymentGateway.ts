import type { DbPaymentMethod } from '../types/database'

export interface PaymentInitiationRequest {
  amount: number
  currency: string
  method: DbPaymentMethod
  customerPhone?: string
  description: string
}

export interface PaymentInitiationResult {
  gatewayConfigured: boolean
  status: 'PAID' | 'PENDING'
  transactionReference: string | null
  notice: string
}

export interface BkashGatewayStatus {
  provider: 'bKash'
  configured: boolean
  settlementConfigured: boolean
  mode: 'sandbox' | 'live'
}

export interface SslCommerzGatewayStatus {
  provider: 'SSLCommerz'
  configured: boolean
  settlementConfigured: boolean
  mode: 'sandbox' | 'live'
}

export interface PaymentGatewaysStatus {
  activeProvider: 'sslcommerz' | 'bkash' | null
  sslcommerz: SslCommerzGatewayStatus
  bkash: BkashGatewayStatus
}

export interface BkashCreateSessionRequest {
  appointmentId: string
  customId?: string
  amount: number
  payerReference?: string
  callbackOrigin?: string
}

export interface BkashCreateSessionResult {
  paymentID: string
  bkashURL: string
  amount: string
  currency: string
  merchantInvoiceNumber: string
  mode: 'sandbox' | 'live'
}

export interface BkashExecuteResult {
  success: boolean
  status: 'PAID'
  paymentID: string
  trxID: string
  amount?: string
  currency?: string
  merchantInvoiceNumber?: string | null
  settled: boolean
  settlementNotice?: string | null
}

export interface SslCommerzCreateSessionRequest {
  appointmentId: string
  customId?: string
  amount: number
  paymentMethod?: 'bKash' | 'Nagad' | 'Visa/Mastercard'
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  doctorName?: string
  callbackOrigin?: string
}

export interface SslCommerzCreateSessionResult {
  provider: 'SSLCommerz'
  sessionkey: string | null
  gatewayUrl: string
  tranId: string
  amount: string
  currency: string
  merchantInvoiceNumber: string
  mode: 'sandbox' | 'live'
}

/**
 * Payment gateway configuration check.
 * Real payments require a server-side gateway integration (SSLCommerz or bKash Tokenized Checkout)
 * that verifies execution/validation server-to-server before marking payments PAID.
 */
const configuredGateway = import.meta.env.VITE_PAYMENT_GATEWAY_URL as string | undefined

export const isPaymentGatewayConfigured = Boolean(
  configuredGateway &&
    configuredGateway.trim().length > 0 &&
    !configuredGateway.includes('placeholder')
)

export function getBkashApiBaseUrl(): string {
  if (isPaymentGatewayConfigured && configuredGateway) {
    return configuredGateway.trim().replace(/\/+$/, '')
  }
  return '/api/bkash'
}

export function getSslCommerzApiBaseUrl(): string {
  return '/api/sslcommerz'
}

export function getPaymentsStatusUrl(): string {
  return '/api/payments/status'
}

export async function fetchBkashStatus(): Promise<BkashGatewayStatus> {
  try {
    const res = await fetch(`${getBkashApiBaseUrl()}/status`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      return { provider: 'bKash', configured: false, settlementConfigured: false, mode: 'sandbox' }
    }
    const data = (await res.json()) as Partial<BkashGatewayStatus>
    return {
      provider: 'bKash',
      configured: Boolean(data.configured),
      settlementConfigured: Boolean(data.settlementConfigured),
      mode: data.mode === 'live' ? 'live' : 'sandbox',
    }
  } catch {
    return { provider: 'bKash', configured: false, settlementConfigured: false, mode: 'sandbox' }
  }
}

export async function fetchPaymentGatewaysStatus(): Promise<PaymentGatewaysStatus> {
  const defaultStatus: PaymentGatewaysStatus = {
    activeProvider: null,
    sslcommerz: {
      provider: 'SSLCommerz',
      configured: false,
      settlementConfigured: false,
      mode: 'sandbox',
    },
    bkash: {
      provider: 'bKash',
      configured: false,
      settlementConfigured: false,
      mode: 'sandbox',
    },
  }

  try {
    const res = await fetch(getPaymentsStatusUrl(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
    if (res.ok) {
      const data = (await res.json()) as Partial<PaymentGatewaysStatus>
      const ssl: SslCommerzGatewayStatus = {
        provider: 'SSLCommerz',
        configured: Boolean(data.sslcommerz?.configured),
        settlementConfigured: Boolean(data.sslcommerz?.settlementConfigured),
        mode: data.sslcommerz?.mode === 'live' ? 'live' : 'sandbox',
      }
      const bkash: BkashGatewayStatus = {
        provider: 'bKash',
        configured: Boolean(data.bkash?.configured),
        settlementConfigured: Boolean(data.bkash?.settlementConfigured),
        mode: data.bkash?.mode === 'live' ? 'live' : 'sandbox',
      }
      const activeProvider = ssl.configured ? 'sslcommerz' : bkash.configured ? 'bkash' : null
      return { activeProvider, sslcommerz: ssl, bkash }
    }
  } catch {
    // Fall back to individual status check below
  }

  const bkash = await fetchBkashStatus()
  return {
    ...defaultStatus,
    activeProvider: bkash.configured ? 'bkash' : null,
    bkash,
  }
}

export async function createSslCommerzPaymentSession(
  req: SslCommerzCreateSessionRequest
): Promise<SslCommerzCreateSessionResult> {
  const res = await fetch(`${getSslCommerzApiBaseUrl()}/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      appointmentId: req.appointmentId,
      customId: req.customId,
      amount: req.amount,
      paymentMethod: req.paymentMethod || 'bKash',
      customerName: req.customerName,
      customerEmail: req.customerEmail,
      customerPhone: req.customerPhone,
      doctorName: req.doctorName,
      callbackOrigin: req.callbackOrigin || window.location.origin,
      source: 'web',
    }),
  })

  const data = (await res.json().catch(() => ({}))) as Partial<SslCommerzCreateSessionResult> & {
    error?: string
  }

  if (!res.ok || !data.gatewayUrl || !data.tranId) {
    throw new Error(data.error || `Failed to initialize SSLCommerz checkout (HTTP ${res.status}).`)
  }

  return {
    provider: 'SSLCommerz',
    sessionkey: data.sessionkey ?? null,
    gatewayUrl: data.gatewayUrl,
    tranId: data.tranId,
    amount: data.amount || String(req.amount),
    currency: data.currency || 'BDT',
    merchantInvoiceNumber: data.merchantInvoiceNumber || req.customId || req.appointmentId,
    mode: data.mode === 'live' ? 'live' : 'sandbox',
  }
}

export async function createBkashPaymentSession(
  req: BkashCreateSessionRequest
): Promise<BkashCreateSessionResult> {
  const res = await fetch(`${getBkashApiBaseUrl()}/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      appointmentId: req.appointmentId,
      customId: req.customId,
      amount: req.amount,
      payerReference: req.payerReference,
      callbackOrigin: req.callbackOrigin || window.location.origin,
      source: 'web',
    }),
  })

  const data = (await res.json().catch(() => ({}))) as Partial<BkashCreateSessionResult> & {
    error?: string
  }

  if (!res.ok || !data.bkashURL || !data.paymentID) {
    throw new Error(data.error || `Failed to initialize bKash checkout (HTTP ${res.status}).`)
  }

  return {
    paymentID: data.paymentID,
    bkashURL: data.bkashURL,
    amount: data.amount || String(req.amount),
    currency: data.currency || 'BDT',
    merchantInvoiceNumber: data.merchantInvoiceNumber || req.customId || req.appointmentId,
    mode: data.mode === 'live' ? 'live' : 'sandbox',
  }
}

export async function executeBkashPaymentSession(params: {
  paymentID: string
  appointmentId?: string
}): Promise<BkashExecuteResult> {
  const res = await fetch(`${getBkashApiBaseUrl()}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(params),
  })

  const data = (await res.json().catch(() => ({}))) as Partial<BkashExecuteResult> & {
    error?: string
  }

  if (!res.ok || !data.success || !data.trxID) {
    throw new Error(data.error || `bKash payment execution failed (HTTP ${res.status}).`)
  }

  return {
    success: true,
    status: 'PAID',
    paymentID: data.paymentID || params.paymentID,
    trxID: data.trxID,
    amount: data.amount,
    currency: data.currency || 'BDT',
    merchantInvoiceNumber: data.merchantInvoiceNumber ?? null,
    settled: Boolean(data.settled),
    settlementNotice: data.settlementNotice ?? null,
  }
}

/**
 * Honest payment gateway interface:
 * - Never pretends a real bKash/Nagad/card charge succeeded when no gateway is configured.
 * - Slots are reserved first with payment_status = 'PENDING', then marked 'PAID' only after
 *   server-side SSLCommerz validation or bKash execution confirms the transaction.
 */
export async function initiatePayment(
  req: PaymentInitiationRequest
): Promise<PaymentInitiationResult> {
  if (req.method === 'bKash' || req.method === 'Nagad' || req.method === 'Visa/Mastercard') {
    return {
      gatewayConfigured: isPaymentGatewayConfigured,
      status: 'PENDING',
      transactionReference: null,
      notice:
        `Your slot has been reserved with payment status PENDING until online checkout confirms your ${req.method} transaction.`,
    }
  }

  if (!isPaymentGatewayConfigured || !configuredGateway) {
    return {
      gatewayConfigured: false,
      status: 'PENDING',
      transactionReference: null,
      notice:
        `No live ${req.method} payment gateway is configured yet. ` +
        `Your slot has been reserved in Supabase with payment status PENDING until a payment gateway webhook confirms settlement.`,
    }
  }

  const response = await fetch(`${configuredGateway.replace(/\/$/, '')}/initiate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  })

  if (!response.ok) {
    throw new Error(`Payment gateway returned HTTP ${response.status}`)
  }

  const payload = (await response.json()) as {
    status?: 'PAID' | 'PENDING'
    transaction_reference?: string | null
    message?: string
  }

  return {
    gatewayConfigured: true,
    status: payload.status === 'PAID' && payload.transaction_reference ? 'PAID' : 'PENDING',
    transactionReference: payload.transaction_reference ?? null,
    notice: payload.message ?? 'Payment session initialized with configured payment gateway.',
  }
}

import type { Payment, PaymentsConfig } from '../types'
import { api } from './client'

export const paymentsApi = {
  config: () => api<PaymentsConfig>('/payments/config'),

  promote: (listingId: number) => api<{ checkout_url: string }>(`/listings/${listingId}/promote`, { method: 'POST' }),

  confirm: (sessionId: string) => api<Payment>('/payments/confirm', { method: 'POST', body: { session_id: sessionId } }),

  mine: () => api<Payment[]>('/payments'),
}

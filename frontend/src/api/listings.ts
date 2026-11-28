import type { ListingCard, ListingDetail, ListingPayload, ListingStatus, Page } from '../types'
import { api } from './client'

export const LISTING_FILTER_KEYS = [
  'q',
  'brand',
  'model',
  'city',
  'price_min',
  'price_max',
  'year_min',
  'year_max',
  'mileage_max',
  'fuel_type',
  'transmission',
  'body_type',
] as const

export type ListingFilterKey = (typeof LISTING_FILTER_KEYS)[number]

export type ListingQuery = Partial<Record<ListingFilterKey | 'sort' | 'page' | 'per_page' | 'promoted', string>>

const pendingDetails = new Map<string, Promise<ListingDetail>>()

function getListing(id: number | string) {
  const key = String(id)
  let request = pendingDetails.get(key)
  if (!request) {
    request = api<ListingDetail>(`/listings/${key}`).finally(() => pendingDetails.delete(key))
    pendingDetails.set(key, request)
  }
  return request
}

export const listingsApi = {
  search: (query: ListingQuery) => api<Page<ListingCard>>('/listings', { query }),

  get: getListing,

  mine: () => api<ListingCard[]>('/listings/mine'),

  create: (payload: ListingPayload) => api<ListingDetail>('/listings', { method: 'POST', body: payload }),

  update: (id: number, payload: Partial<ListingPayload> & { status?: ListingStatus }) =>
    api<ListingDetail>(`/listings/${id}`, { method: 'PATCH', body: payload }),

  publish: (id: number) => api<ListingDetail>(`/listings/${id}/publish`, { method: 'POST' }),

  remove: (id: number) => api<void>(`/listings/${id}`, { method: 'DELETE' }),
}

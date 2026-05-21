import type { RawTopologyResponse } from '../types/topology'

const API_URL = '/api'

export async function fetchTopology(): Promise<RawTopologyResponse> {
  const response = await fetch(API_URL, {
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error(`Ошибка API: ${response.status} ${response.statusText}`)
  }

  return (await response.json()) as RawTopologyResponse
}

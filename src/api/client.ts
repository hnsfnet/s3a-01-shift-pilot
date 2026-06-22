interface ApiResponse<T> {
  data: T
  error?: string
}

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

const BASE_PREFIX = '/api'

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const fullUrl = `${BASE_PREFIX}${url}`

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  const mergedOptions: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  }

  const response = await fetch(fullUrl, mergedOptions)

  let body: ApiResponse<T> | null = null
  try {
    body = await response.json()
  } catch {
    body = null
  }

  if (!response.ok) {
    const errorMessage = body?.error ?? `HTTP Error: ${response.status}`
    throw new ApiError(errorMessage, response.status)
  }

  if (body === null || body.data === undefined) {
    throw new ApiError('Invalid response format', response.status)
  }

  return body.data
}

export const apiClient = {
  get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
    const queryString = params
      ? '?' + new URLSearchParams(
          Object.fromEntries(
            Object.entries(params)
              .filter(([, v]) => v !== undefined && v !== null)
              .map(([k, v]) => [k, String(v)])
          )
        ).toString()
      : ''
    return request<T>(`${url}${queryString}`, { method: 'GET' })
  },

  post<T>(url: string, body?: unknown): Promise<T> {
    return request<T>(url, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  },

  put<T>(url: string, body?: unknown): Promise<T> {
    return request<T>(url, {
      method: 'PUT',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  },

  delete<T>(url: string): Promise<T> {
    return request<T>(url, { method: 'DELETE' })
  },
}

export { ApiError }
export type { ApiResponse }

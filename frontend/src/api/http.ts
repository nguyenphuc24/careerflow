/** Một lỗi theo field trong schema `Error` của contract. */
export type FieldError = { field: string; code: string; message: string }

const unexpectedMessage = 'Có lỗi xảy ra. Hãy thử lại.'

/** Mọi lỗi khi gọi API. `code` lấy từ contract, hoặc do client đặt: `network_error`, `unexpected_response`, `account_changed`. */
export class ApiError extends Error {
  /** 0 khi không nhận được phản hồi. */
  readonly status: number
  readonly code: string
  readonly fields: FieldError[]

  constructor(status: number, code: string, message: string, fields: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

/** Câu tiếng Việt để hiện cho người dùng. */
export function errorMessage(error: unknown) {
  return error instanceof ApiError ? error.message : unexpectedMessage
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

/** Gửi một request, không tự refresh. Request cần đăng nhập thì dùng `api` trong `client.ts`. */
export async function send<T>(
  path: string,
  { method, body, signal, token }: RequestOptions & { token?: string } = {},
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  let text: string
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    text = await response.text()
  } catch (error) {
    // Nơi gọi chủ động huỷ thì không phải lỗi mạng.
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'network_error', 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.')
  }

  if (response.status === 204) return undefined as T
  const data = parseJson(text)
  if (response.ok && data !== undefined) return data as T

  const error = (data as { error?: Partial<ApiError> } | null | undefined)?.error
  if (typeof error?.code === 'string' && typeof error.message === 'string') {
    throw new ApiError(response.status, error.code, error.message, error.fields ?? [])
  }
  // Phản hồi không theo contract, ví dụ trang lỗi của proxy.
  throw new ApiError(response.status, 'unexpected_response', unexpectedMessage)
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

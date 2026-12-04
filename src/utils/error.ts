import { AxiosError } from 'axios'

export interface ErrorLogPayload {
    name: string
    message: string
    status?: number
    method?: string
    url?: string
}

/**
 * 提取可安全打印的错误信息。
 *
 * 不返回 Axios 的 config.data / config.headers，避免密码、token 等凭据进入控制台或 Sentry breadcrumb。
 *
 * @param error 捕获到的错误
 */
export function getErrorLogPayload(error: unknown): ErrorLogPayload {
    if (error instanceof AxiosError) {
        return {
            name: 'AxiosError',
            message: error.message,
            status: error.response?.status,
            method: error.config?.method,
            url: error.config?.url?.split('?')[0],
        }
    }
    if (error instanceof Error) {
        return { name: error.name, message: error.message }
    }
    return { name: 'UnknownError', message: String(error) }
}

/**
 * 统一的错误日志入口，禁止直接打印原始 error 对象
 */
export function logError(error: unknown) {
    console.error('[error]', getErrorLogPayload(error))
}

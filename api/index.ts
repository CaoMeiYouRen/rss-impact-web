export const config = {
    runtime: 'edge',
}

const API_BASE_URL = process.env.API_BASE_URL

const ALLOWED_METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']

/**
 * 仅转发业务需要的请求头。
 *
 * 不透传 Host、X-Forwarded-*、Forwarded、X-Real-IP 等由客户端可控的头，
 * 避免上游把它们当成真实来源 IP（影响限流、审计与 IP 白名单）。
 */
const FORWARDED_HEADERS = [
    'accept',
    'accept-language',
    'authorization',
    'content-type',
    'cookie',
    'origin',
    'referer',
    'user-agent',
    'x-requested-with',
]

const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]']

function parseBaseUrl(value?: string): URL | null {
    if (!value) {
        return null
    }
    try {
        const url = new URL(value)
        // 生产环境只允许 https，避免把携带 Cookie 的请求降级为明文
        if (url.protocol === 'https:') {
            return url
        }
        if (url.protocol === 'http:' && LOCAL_HOSTNAMES.includes(url.hostname)) {
            return url
        }
        return null
    } catch {
        return null
    }
}

function pickHeaders(headers: Headers): Headers {
    const picked = new Headers()
    for (const name of FORWARDED_HEADERS) {
        const value = headers.get(name)
        if (value) {
            picked.set(name, value)
        }
    }
    return picked
}

export default (request: Request): Response | Promise<Response> => {
    const baseUrl = parseBaseUrl(API_BASE_URL)
    if (!baseUrl) {
        // 不回显配置内容，避免泄露上游地址或其中的凭据
        return new Response('API proxy is not configured', { status: 500 })
    }
    if (!ALLOWED_METHODS.includes(request.method)) {
        return new Response('Method Not Allowed', { status: 405 })
    }
    const incomingUrl = new URL(request.url)
    if (incomingUrl.pathname !== '/api' && !incomingUrl.pathname.startsWith('/api/')) {
        return new Response('Not Found', { status: 404 })
    }
    const targetUrl = new URL(incomingUrl.pathname + incomingUrl.search, baseUrl)
     
    const init: RequestInit = {
        method: request.method,
        headers: pickHeaders(request.headers),
        body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
        // 不跟随服务端重定向，避免上游把代理变成访问内网地址的跳板
        redirect: 'manual',
        cache: 'no-store',
    }
    return fetch(new Request(targetUrl, init))
}

import 'normalize.css'
import { createApp } from 'vue'
import axios from 'axios'
import zhLocale from '@smallwei/avue/lib/locale/browser/zh'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as Sentry from '@sentry/vue'
import App from './App.vue'
import { __PROD__, VITE_API_BASE_URL, VITE_BAIDU_STATISTICS, VITE_DOMAIN, VITE_SENTRY_DSN, VITE_TIMEOUT, VITE_WITH_CREDENTIALS } from './config/env'
import { isHostAllowed } from './utils/helper'
import router from '@/router'
import store from '@/store'
import {
    ElementPlus,
    ElementPlusIconsVue,
} from '@/plugins/element-plus'
import Avue from '@/plugins/avue'
import '@/permission'
import components from '@/components'
import '@/plugins/xlsx'
import '@/plugins/shepherd'

const app = createApp(App)
    .use(router)
    .use(store)
    .use(ElementPlus, {
        locale: zhCn,
    })
    .use(Avue, {
        axios: axios.create({
            baseURL: VITE_API_BASE_URL,
            timeout: VITE_TIMEOUT,
            withCredentials: VITE_WITH_CREDENTIALS,
        }),
        locale: zhLocale,
    })

const isAllowedHost = isHostAllowed(location.hostname, VITE_DOMAIN)

// 百度统计：仅在配置了统计 ID 且域名在白名单内时加载
if (VITE_BAIDU_STATISTICS && isAllowedHost) {
    const globalWindow = window as Window & { _hmt?: unknown[] }
    globalWindow._hmt = globalWindow._hmt || []
    const hm = document.createElement('script')
    hm.src = `https://hm.baidu.com/hm.js?${VITE_BAIDU_STATISTICS}`
    document.head.appendChild(hm)
}

if (__PROD__ && VITE_SENTRY_DSN && isAllowedHost) {
    Sentry.init({
        app,
        dsn: VITE_SENTRY_DSN,
        integrations: [
            Sentry.browserTracingIntegration({ router }),

            Sentry.replayIntegration({}),
        ],
        tracesSampleRate: 0.1,
        tracePropagationTargets: ['localhost', '127.0.0.1', /\/api/],
        replaysSessionSampleRate: 0.1,
        replaysOnErrorSampleRate: 1.0,
    })
}

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
    app.component(key, component)
}

for (const [key, component] of Object.entries(components)) {
    app.component(key, component)
}

app.mount('#app')


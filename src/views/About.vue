<template>
    <div class="about-container">
        <div class="about-content">
            <h1 class="about-title">
                关于 RSS Impact
            </h1>
            <p class="about-description">
                RSS + Hook = RSS Impact<br>
                一个支持 Hook 的 RSS 订阅工具。
            </p>
            <p class="about-description" />

            <h2 class="about-subtitle">
                作者
            </h2>
            <p class="about-description">
                <b>CaoMeiYouRen</b><br>
                博客: <a
                    href="https://blog.cmyr.ltd"
                    target="_blank"
                    rel="noopener noreferrer"
                >https://blog.cmyr.ltd</a><br>
                GitHub: <a
                    href="https://github.com/CaoMeiYouRen"
                    target="_blank"
                    rel="noopener noreferrer"
                >@CaoMeiYouRen</a>
            </p>

            <h2 class="about-subtitle">
                项目链接
            </h2>
            <p class="about-description">
                GitHub:<br>
                前端部分：<a
                    href="https://github.com/CaoMeiYouRen/rss-impact-web"
                    target="_blank"
                    rel="noopener noreferrer"
                >rss-impact-web</a><br>
                后端部分：<a
                    href="https://github.com/CaoMeiYouRen/rss-impact-server"
                    target="_blank"
                    rel="noopener noreferrer"
                >rss-impact-server</a>
                <br>
                Demo: <a
                    href="https://rss-demo.cmyr.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                >Demo 站</a>
            </p>

            <h2 class="about-subtitle">
                前端构建信息
            </h2>
            <p class="about-description">
                构建哈希：<a :href="frontendCommitUrl" :title="frontendCommit">{{ frontendCommit }}</a><br>
                构建时间：{{ frontendGitDate }}
            </p>
            <h2 class="about-subtitle">
                后端构建信息
            </h2>
            <p class="about-description">
                版本号：{{ backendVersion }}<br>
                构建哈希：<a :href="backendCommitUrl" :title="backendCommit">{{ backendCommit }}</a><br>
                构建时间：{{ backendGitDate }}
            </p>
        </div>
    </div>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { onMounted, ref } from 'vue'
import { VITE_GIT_HASH, VITE_GIT_DATE } from '@/config/env'
import { timeFormat } from '@/utils/time'
import { api } from '@/api'
import { logError } from '@/utils/error'

const frontendCommit = VITE_GIT_HASH
const frontendCommitUrl = `https://github.com/CaoMeiYouRen/rss-impact-web/commit/${frontendCommit}`
const frontendGitDate = dayjs(VITE_GIT_DATE).isValid() ? timeFormat(VITE_GIT_DATE, 'YYYY-MM-DD HH:mm:ss') : 'unknown'

const backendCommit = ref('')
const backendCommitUrl = ref('')
const backendGitDate = ref('unknown')
const backendVersion = ref('unknown')

onMounted(async () => {
    try {
        const res = await api.api.appGetHello() as any
        backendCommit.value = res.gitHash
        backendCommitUrl.value = res.commitUrl
        backendGitDate.value = timeFormat(res.gitDate, 'YYYY-MM-DD HH:mm:ss')
        backendVersion.value = res.version
    } catch (error) {
        logError(error)
    }
})

</script>

<style lang="scss" scoped>
.about-container {
    display: flex;
    justify-content: center;
    align-items: start;
    width: 100%;
    height: 100vh;

    // background: linear-gradient(135deg, #83a4d4, #b6fbff);
    // 设置背景颜色为浅灰色
    // background-color: rgba(245, 245, 245, 0.9);
    color: #333;
    font-family: 'Helvetica Neue', Arial, sans-serif;

    .about-content {
        background: rgb(255 255 255 / 0.9);
        padding: 40px;
        border-radius: 10px;
        box-shadow: 0 10px 20px rgb(0 0 0 / 0.1);
        text-align: center;
        max-width: 600px;
        width: 100%;

        .about-title {
            font-size: 1.8em;
            margin-bottom: 20px;
            color: #409eff;
        }

        .about-subtitle {
            font-size: 1.5rem;
            margin-top: 30px;
            margin-bottom: 15px;
            color: #409eff;
        }

        .about-description {
            font-size: 1.2rem;
            margin-bottom: 20px;
            color: #666;

            a {
                color: #409eff;
                text-decoration: none;
                transition: color 0.3s ease;

                &:hover {
                    color: #66b1ff;
                }
            }
        }
    }
}
</style>

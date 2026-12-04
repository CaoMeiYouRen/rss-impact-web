<template>
    <div>
        <router-view />
    </div>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue'
import { useAppStore } from './store/modules/app'
import { api } from '@/api'
import { logError } from '@/utils/error'

const state = useAppStore()

onMounted(async () => {
    try {
        const meta = await api.api.authMeta()
        state.setAuthMeta(meta)
    } catch (error) {
        logError(error)
    }
})

</script>

<style lang="scss">
#app {

}
</style>

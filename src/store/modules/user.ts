import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { LoginDto, User } from '@/api/api'
import { api } from '@/api'
import * as storage from '@/utils/storage'

export const useUserStore = defineStore('user', () => {
    // 兼容旧版本：清理历史上可能已写入 localStorage 的 accessToken/password 等字段
    const initialUser = storage.toStoredUser(storage.getUser())
    if (initialUser) {
        storage.setUser(initialUser)
    }
    const user = ref<storage.StoredUser | null>(initialUser)
    const isLoadRoutes = ref(false)
    const isLogin = computed(() => Boolean(user.value))

    const setIsLoadRoutes = (value: boolean) => {
        isLoadRoutes.value = value
    }

    const login = async (data: LoginDto) => {
        const response = await api.api.authLogin(data)
        return response
    }

    const logout = async () => {
        // 移除本地的cookie
        user.value = null
        storage.removeUser()
        setIsLoadRoutes(false)
        // remove('connect.sid') // 无法移除 http only
        await api.api.authLogout()
    }

    const setUser = (newUser: User) => {
        // 仅保存展示所需字段，避免 accessToken/password 等敏感信息进入 localStorage
        const storedUser = storage.toStoredUser(newUser)
        user.value = storedUser
        storage.setUser(storedUser as storage.StoredUser)
    }

    const getUserInfo = async () => {
        const newUser = await api.api.userMe()
        if (newUser) {
            setUser(newUser)
        }
    }

    return {
        user,
        isLogin,
        isLoadRoutes,
        login,
        logout,
        setUser,
        setIsLoadRoutes,
        getUserInfo,
    }
})

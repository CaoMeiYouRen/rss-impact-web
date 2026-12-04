import { useLocalStorage, type Serializer } from '@vueuse/core'
import { User } from '@/api/api'

export function useMyLocalStorage<T = any>(key: string, initialValue?: T, serializer?: Serializer<T>) {
    const state = useLocalStorage<T>(key, initialValue as T, serializer ? { serializer } : undefined)
    const setState = (value: T) => {
        state.value = value
    }
    const getState = () => state.value
    const removeState = () => {
        state.value = null
    }
    return {
        state,
        setState,
        getState,
        removeState,
    }
}

// App
const sidebarStatusKey = 'sidebar_status'
const {
    state: sidebarStatusStorage,
    setState: setSidebarStatus,
    getState: getSidebarStatus,
    removeState: removeSidebarStatus,
} = useMyLocalStorage(sidebarStatusKey, '')
export {
    sidebarStatusStorage,
    setSidebarStatus,
    getSidebarStatus,
    removeSidebarStatus,
}

// User
/** 仅用于本地展示/路由判断的用户字段，不包含 accessToken、password 等敏感信息 */
export type StoredUser = Pick<User, 'id' | 'username' | 'email' | 'emailVerified' | 'disablePasswordLogin' | 'avatar' | 'roles'>

const STORED_USER_FIELDS: (keyof StoredUser)[] = ['id', 'username', 'email', 'emailVerified', 'disablePasswordLogin', 'avatar', 'roles']

/**
 * 从接口返回的用户对象中提取可安全落盘的字段
 *
 * @param user 接口返回的用户对象（可能包含 accessToken、password）
 */
export function toStoredUser(user?: Partial<User> | null): StoredUser | null {
    if (!user) {
        return null
    }
    const stored: Partial<StoredUser> = {}
    for (const key of STORED_USER_FIELDS) {
        if (user[key] !== undefined) {
            (stored as Record<string, unknown>)[key] = user[key]
        }
    }
    return stored as StoredUser
}

const userKey = 'rss_impact_user'

// VueUse 在 initialValue 为 null 时默认使用 String() 序列化（会写成 "[object Object]"），
// 这里显式使用 JSON，并兼容旧版本残留值：解析失败但存在值时返回空对象，作为“可能存在会话”的标记。
const userSerializer: Serializer<StoredUser | null> = {
    read: (value: string) => {
        try {
            const parsed = JSON.parse(value)
            return parsed && typeof parsed === 'object' ? parsed as StoredUser : null
        } catch {
            return value ? ({} as StoredUser) : null
        }
    },
    write: (value: StoredUser | null) => JSON.stringify(value ?? null),
}

const {
    state: userStorage,
    setState: setUser,
    getState: getUser,
    removeState: removeUser,
} = useMyLocalStorage<StoredUser | null>(userKey, null, userSerializer)
export {
    userStorage,
    setUser,
    getUser,
    removeUser,
}

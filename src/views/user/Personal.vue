<template>
    <div>
        <el-row :gutter="20">
            <el-col
                :sm="24"
                :md="12"
                :lg="8"
            >
                <CrudForm
                    v-model="userForm"
                    method="POST"
                    url="/user/me"
                    :pre-submit="pickUserFields"
                    @success="onSuccess"
                    @fail="onFail"
                />
            </el-col>
            <el-col
                v-if="!disablePasswordLogin"
                :sm="24"
                :md="12"
                :lg="8"
            >
                <CrudForm
                    v-model="passwordForm"
                    method="POST"
                    url="/user/resetPassword"
                    :pre-submit="pickPasswordFields"
                    @success="onResetPasswordSuccess"
                    @fail="onFail"
                />
            </el-col>
        </el-row>
    </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { ResetPasswordDto, UpdateMe } from '@/api/api'
import { api } from '@/api'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import { logError } from '@/utils/error'

const router = useRouter()
const state = useAppStore()
const userStore = useUserStore()
// 是否禁用密码登录，如果禁用了，则隐藏修改密码表单
const disablePasswordLogin = computed(() => Boolean(state.authMeta.disablePasswordLogin || userStore.user?.disablePasswordLogin))

const userForm = ref<UpdateMe>({})
const passwordForm = ref<ResetPasswordDto>({} as ResetPasswordDto)

// 接口只接受白名单字段，避免把 userMe() 返回的 roles/accessToken 等字段回传
const pickUserFields = (data: UpdateMe): UpdateMe => {
    const { id, username, email } = data
    return { id, username, email }
}

const pickPasswordFields = (data: ResetPasswordDto): ResetPasswordDto => {
    const { oldPassword, newPassword } = data
    return { oldPassword, newPassword }
}

const onSuccess = () => {
    ElMessage.success('修改成功！')
}

const onFail = () => {
    ElMessage.error('修改失败！')
}

const onResetPasswordSuccess = () => {
    ElMessage.success('修改成功！即将跳转到登录页面重新登录')
    setTimeout(async () => {
        await router.push({
            path: '/login',
        })
    }, 3000)
}

onMounted(async () => {
    try {
        const { id, username, email } = await api.api.userMe()
        userForm.value = { id, username, email }
    } catch (error) {
        logError(error)
    }
})

</script>

<style lang="scss" scoped>
</style>

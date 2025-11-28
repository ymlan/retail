<template>
  <q-page class="q-pa-md ">

    <q-toolbar class="bg-grey-3 text-grey-9 q-mb-sm" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>密碼變更</q-toolbar-title>
    </q-toolbar>

    <q-card class="q-pa-lg" style="width: 400px; max-width: 90vw;margin:auto;">
      <q-card-section>
        <div class="text-h6 text-center">變更密碼</div>
      </q-card-section>

      <q-card-section>
        <q-form @submit="handleChangePassword" class="q-gutter-md">
          <q-input
            v-model="oldPassword"
            type="password"
            label="舊密碼"
            outlined
            required
          />
          <q-input
            v-model="newPassword"
            type="password"
            label="新密碼"
            outlined
            required
          />
          <q-input
            v-model="confirmPassword"
            type="password"
            label="確認新密碼"
            outlined
            required
          />

          <div class="q-mt-md text-center">
            <q-btn
              type="submit"
              color="primary"
              label="變更密碼"
              :loading="loading"
            />
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import {
  getAuth,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword
} from 'firebase/auth'

const $q = useQuasar()
const auth = getAuth()

const oldPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const loading = ref(false)

const handleChangePassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    $q.dialog({
      title: '錯誤',
      message: '新密碼與確認密碼不相符'
    })
    return
  }

  const user = auth.currentUser
  if (!user || !user.email) {
    $q.dialog({
      title: '錯誤',
      message: '使用者尚未登入'
    })
    return
  }

  loading.value = true
  try {
    // 1️⃣ 驗證舊密碼
    const credential = EmailAuthProvider.credential(user.email, oldPassword.value)
    await reauthenticateWithCredential(user, credential)

    // 2️⃣ 更新新密碼
    await updatePassword(user, newPassword.value)

    $q.dialog({
      title: '成功',
      message: '密碼已成功變更'
    })
    oldPassword.value = ''
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (error) {
    console.error('Change password error:', error)
    $q.dialog({
      title: '錯誤',
      message: error.message || '變更密碼時發生錯誤'
    })
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.q-card {
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  border-radius: 16px;
}
</style>

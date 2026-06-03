<template>
  <q-page padding class="bg-green-3 window-height window-width row justify-center q-pt-md">
    <div class="column">
      <div class="row q-pb-md">
        <q-space />
        <q-img
          :src="appIconUrl"
          style="height:80px;width:80px;border-radius:50%"
        />
        <q-space />
      </div>

      <div class="row">
        <q-card bordered class="shadow-1" style="width:360px;">
          <q-card-section>
            <q-form class="q-gutter-sm">
              <q-input
                v-model="userid"
                square
                filled
                label="用戶ID"
                style="font-size:1.8em"
              />
              <q-input
                v-model="password"
                square
                filled
                type="password"
                label="用戶密碼"
                style="font-size:1.8em"
              />
              <q-input
                v-model="store"
                square
                filled
                label="店鋪代碼"
                style="font-size:1.8em"
              />
            </q-form>
          </q-card-section>

          <q-card-actions class="q-px-md">
            <q-btn
              unelevated
              color="primary"
              size="lg"
              class="full-width"
              label="Login"
              @click="login"
            />
          </q-card-actions>

          <q-card-section class="text-center">
            <div>build 151</div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar, LocalStorage, SessionStorage } from 'quasar'
import { useRouter } from 'vue-router'
import { getAuth, signInWithCustomToken } from 'firebase/auth'
import axios from 'axios'
import { useConfigStore } from 'src/stores/config'
import { ConfigService } from 'src/services/config'
import { APP_CONFIG } from 'src/config/app.config'

// Quasar 與 Vue Router
const $q = useQuasar()
const router = useRouter()
const configStore = useConfigStore()

// 應用設定
const appIconUrl = APP_CONFIG.APP_ICON_URL

// 狀態變數
const userid = ref('')
const password = ref('')
const store = ref('')

// 登入事件
const login = async () => {
  const url = APP_CONFIG.LOGIN_FUNCTION_URL

  try {
    const resp = await axios({
      method: 'post',
      url,
      data: {
        id: userid.value,
        pwd: password.value,
        device: 'WEB',
        store: store.value
      }
    })

    if (resp.data['back'] === 1) {
      const auth = getAuth()
      await signInWithCustomToken(auth, resp.data.JWT)
      configStore.setStore(store.value)
      configStore.setUser(userid.value)

      const loaded = await ConfigService.loadStoreInfo(store.value)
      if (loaded) {
        configStore.startItemsSync()

        const portrait = window.matchMedia('(orientation: portrait)').matches
        if (window.NATIVE) window.NATIVE.btStart()

        if (portrait) {
          router.push('/config/stockaudit')
        } else {
          router.push('/pos')
        }
      }
    } else {
      $q.notify({ type: 'negative', message: '帳號或密碼錯誤', position: 'top' })
    }
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: '連線錯誤' })
  }
}

// 頁面載入時事件
onMounted(() => {
  console.log('Login page mounted')
  // 可在此初始化，例如清空登入欄位
  userid.value = ''
  password.value = ''
  store.value = ''
})
</script>

<style scoped>
/* 可加上自訂樣式 */
</style>

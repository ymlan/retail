<template>
  <q-page padding class="bg-green-3 window-height window-width row justify-center q-pt-md">
    <div class="column">
      <div class="row q-pb-md">
        <q-space />
        <q-img
          src="https://ipaddler.web.app/icon114.png"
          style="height:80px;width:80px;border-radius:50%"
        />
        <q-space />
      </div>

      <div class="row">
        <q-card bordered class="shadow-1" style="width:360px;">
          <q-card-section>
            <q-form class="q-gutter-sm">
              <q-input
                square
                filled
                v-model="userid"
                label="用戶ID"
                style="font-size:1.8em"
              />
              <q-input
                square
                filled
                v-model="password"
                type="password"
                label="用戶密碼"
                style="font-size:1.8em"
              />
              <q-input
                square
                filled
                v-model="store"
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
            <div>build 147</div>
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
import { doc, getDoc } from 'firebase/firestore'
import axios from 'axios'
// import spool from "src/utils/spool";
// import loadTktbox from 'src/utils/loadtktbox';
// import watchTktbox from 'src/utils/watchtktbox';

// Quasar 與 Vue Router
const $q = useQuasar()
const router = useRouter()

// 狀態變數
const userid = ref('')
const password = ref('')
const store = ref('')

// 登入事件
const login = () => {
  const url = 'https://us-central1-ipaddler.cloudfunctions.net/login2'

 axios({
    method: 'post',
    url,
    data: {
      id: userid.value,
      pwd: password.value,
      device: 'WEB',
      store: store.value
    }
  })
    .then((resp) => {
      if (resp.data['back'] === 1) {
        const auth = getAuth()
        signInWithCustomToken(auth, resp.data.JWT)
        .then(()=> {
          window.store = store.value;
          window.user = userid.value;

          const accRef = doc(window.firestore, `accounts/B${window.store}`);
          getDoc(accRef).then(async (doc) => {
            const data = doc.data();
            //console.log(data);

            window.fanyu = data.fanyu;
            window.card = data.card;
            window.prtcfg = JSON.parse(localStorage.getItem("prtcfg"));
            window.storename = data.storename;
            localStorage.setItem('userid',userid.value);
            localStorage.setItem('store', store.value);
            const portrait = window.matchMedia("(orientation: portrait)").matches;
            console.log("calling btStart");
            if(window.NATIVE)window.NATIVE.btStart();
            if(portrait){
              router.push("/config/stockaudit");
            } else {
              router.push("/pos");
            }
            //router.push('/pos')
                // load tktbox
          })
        // 成功後可導向主頁

        })


      } else {
        $q.notify({ type: 'negative', message: '帳號或密碼錯誤', position: "top" })
      }
    })
    .catch((err) => {
      console.error(err)
      $q.notify({ type: 'negative', message: '連線錯誤' })
    })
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

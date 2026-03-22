<template>
  <q-page class="q-pa-md column">
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;" >
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" v-if="!isPortrait"/>
      <q-toolbar-title>庫存盤點</q-toolbar-title>
    </q-toolbar>

    <!-- UPC 條碼掃描輸入欄 -->
    <q-input
      v-model="upc"
      label="請掃描產品 UPC"
      outlined
      ref="upcInput"
      type="number"
      @keyup.enter="fetchProduct"
    />

    <!-- 顯示產品資訊 -->
    <div class="q-mt-md">
      <div class="text-h5"><strong>品名：</strong>{{ product.item || '---' }}</div>
      <div class="text-h5"><strong>進貨價：</strong>{{ product.cost || '---' }}</div>
      <div class="text-h5"><strong>價格：</strong>{{ product.price || '---' }}</div>
      <div class="text-h5"><strong>盤差：</strong>{{ product.audited - product.inventory || '---' }}</div>
    </div>

    <!-- 庫存量輸入 -->
    <q-input
      v-model.number="product.inventory"
      label="帳上庫存量"
      outlined
      type="number"
      class="q-mt-md text-h5"
      ref="invField"
    />
    <q-input
      v-model.number="product.audited"
      label="盤點庫存量"
      outlined
      type="number"
      class="q-mt-md text-h5"
      ref="auditField"
    />

    <!-- 儲存按鈕 -->
    <div class="row" style="height:80px">
        <q-btn
          label="儲存"
          style="font-size:2em"
          color="primary"
          class="q-mt-lg col-9"
          @click="saveProduct"
        />
        <q-btn
          label="手動查詢"
          style="font-size:1.7em"
          color="positive"
          class="q-mt-lg col-3"
          @click="fetchProduct"
        />
    </div>
    <div v-if="isPortrait">
      <q-btn
          label="退貨作業"
          style="font-size:1.7em"
          color="positive"
          class="q-mt-lg col-3"
          @click="$router.push('/config/return')"
        />
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { doc, setDoc, getDoc } from "firebase/firestore"
//import { db } from "src/boot/firebase"
import { useQuasar } from 'quasar'

const $q = useQuasar()

// UPC 掃描輸入
const upc = ref('')
const upcInput = ref(null)  // 取得 q-input 元件 ref
const invField = ref(null)
var isPortrait = ref(false);
// 產品資料
const product = ref({
  item: '',
  price: 0,
  cost:0,
  inventory: 0,
  audited: 0,
  difference: 0
})

// 聚焦 UPC 欄位
function focusUPC () {
  nextTick(() => {
    upcInput.value?.focus()
  })
}

// 頁面載入時先 focus
onMounted(() => {
  focusUPC()
  const portrait = window.matchMedia("(orientation: portrait)").matches;
  isPortrait.value = portrait;
})

// 從 Firestore 調產品資料
async function fetchProduct () {
  if (!upc.value) return
  try {
    const docRef = doc(window.firestore, `stocks/${window.store}/items/${upc.value}`)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {

      product.value = docSnap.data()

      invField.value?.focus()
    } else {
      product.value = {
      item: '',
      price: 0,
      cost:0,
      inventory: 0,
      difference: 0,
      audited: 0
    }

      $q.notify({
        type: 'negative',
        message: '查無商品'
      })
    }
  } catch (err) {
    console.error("讀取產品失敗:", err)
  }
}

// 儲存產品資料
async function saveProduct () {
  if (!upc.value || product.value.item == '') {
    $q.notify({
      type: 'negative',
      message: '無法存檔'
    })
    return;
  }
  try {
    product.value.difference = product.value.audited - product.value.inventory;
    await setDoc(doc(window.firestore, `stocks/${window.store}/audit/${upc.value}`), product.value, { merge: true })
    $q.notify({
      type: 'positive',
      message: '存檔成功'
    })
    upc.value = ''       // 存檔後清掉 UPC
    product.value = {
      item: '',
      price: 0,
      cost:0,
      inventory: 0,
      difference: 0,
      audited: 0
    }

    focusUPC()           // 再次 focus 在 UPC 欄位
  } catch (err) {
    console.error("儲存產品失敗:", err)
    $q.notify({
      type: 'negative',
      message: '存檔失敗'
    })
  }
}
</script>

<template>
  <q-page class="q-pa-md column">

    <!-- 功能按鈕列 -->
    <div class="row q-gutter-sm q-mb-md">
      <q-btn label="結帳" color="primary" />
      <q-btn label="查詢" color="secondary" />
      <q-btn label="退貨" color="negative" />
    </div>

    <!-- 條碼輸入框 -->
    <q-input
      v-model="barcode"
      ref="barcodeInput"
      label="請掃描或輸入 UPC"
      outlined
      dense
      @keyup.enter="fetchProduct"
    />

    <!-- 商品清單 -->
    <q-list bordered class="q-mt-md">
      <q-item v-for="(item, index) in products" :key="index">
        <q-item-section>
          <q-item-label>{{ item.name }}</q-item-label>
          <q-item-label caption>UPC: {{ item.upc }}</q-item-label>
        </q-item-section>
        <q-item-section side>
          <q-item-label>{{ item.price }} 元</q-item-label>
        </q-item-section>
      </q-item>
    </q-list>

  </q-page>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { getFirestore, doc, getDoc } from 'firebase/firestore'

// Firestore 初始化 (假設已在 boot/firebase.js 做 initializeApp)
const db = getFirestore()

const $q = useQuasar()
const barcode = ref('')
const products = ref([])

async function fetchProduct () {
  if (!barcode.value) return

  try {
    const docRef = doc(db, 'products', barcode.value) // 直接用 UPC 當 docId
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      const data = docSnap.data()
      products.value.push({
        upc: barcode.value,
        name: data.name,
        price: data.price
      })
    } else {
      $q.notify({ type: 'negative', message: '找不到商品' })
    }
  } catch (error) {
    console.error('查詢錯誤:', error)
    $q.notify({ type: 'negative', message: '查詢失敗' })
  }

  // 清空並回到焦點
  barcode.value = ''
  nextTick(() => {
    if ($refs.barcodeInput) {
      $refs.barcodeInput.focus()
    }
  })
}

onMounted(() => {
  nextTick(() => {
    if ($refs.barcodeInput) {
      $refs.barcodeInput.focus()
    }
  })
})
</script>

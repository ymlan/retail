<template>
  <q-page class="q-pa-md column">
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;" >
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" v-if="!isPortrait"/>
      <q-toolbar-title>退貨作業</q-toolbar-title>
    </q-toolbar>

    <q-input
      v-model="upc"
      label="請掃描產品 UPC"
      outlined
      ref="upcInput"
      type="number"
      class="q-mt-sm"
      @keyup.enter="fetchProduct"
    />

    <div class="q-mt-md">
      <div class="text-h5"><strong>品名：</strong>{{ product.item || '---' }}</div>
      <div class="text-h5">
        <strong>供應商：</strong>{{ product.supplier || '---' }}
        <q-btn
          class="q-ml-md"
          label="其他供應商"
          color="teal-7"
          @click="showSupplier"
          :disable="!upc"
        ></q-btn>
      </div>
      <div class="text-h5"><strong>目前庫存：</strong>{{ product.inventory || '0' }}</div>
      <div class="text-h5"><strong>進貨成本：</strong>{{ product.cost || '0' }}</div>
    </div>

    <q-input
      v-model.number="returnQty"
      label="退貨數量"
      outlined
      type="number"
      class="q-mt-md text-h5"
      ref="invField"
    />

    <div class="row q-col-gutter-sm" style="min-height:80px">
        <q-btn
          label="儲存退貨資料"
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
    <div v-if="isPortrait" class="q-mt-md">
      <q-btn
          label="庫存盤點"
          style="font-size:1.7em"
          color="positive"
          class="full-width"
          @click="$router.push('/config/stockaudit')"
        />
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, nextTick } from 'vue'
import { doc, setDoc, getDoc, collection, getDocs } from "firebase/firestore"
import { useQuasar } from 'quasar'

const $q = useQuasar()

// UPC 掃描輸入
const upc = ref('')
const upcInput = ref(null)
const invField = ref(null)
const returnQty = ref(0)
const isPortrait = ref(false)

// 產品資料初始化
const product = ref({
  item: '',
  supplier: '',
  inventory: '',
  cost: 0,
  price: 0,
  difference: 0,
  audited: 0
})

// 紀錄手動選定的供應商 (持久化直到頁面刷新)
const selectedSupplier = ref(null)

/**
 * 查詢其他供應商 (從 suppliers/${storeid}/${upc} 集合中彈窗選取)
 */
async function showSupplier() {
  if (!upc.value) return

  $q.loading.show({ message: '讀取供應商清單中...' })

  try {
    const suppliersRef = collection(window.firestore, `suppliers/${window.store}/${upc.value}`)
    const querySnapshot = await getDocs(suppliersRef)

    $q.loading.hide()

    if (querySnapshot.empty) {
      $q.notify({ type: 'warning', message: '此商品無其他供應商紀錄' })
      return
    }

    const supplierList = []
    querySnapshot.forEach((docSnap) => {
      if (supplierList.length < 4) {
        const data = docSnap.data()
        supplierList.push({
          supplier_id: docSnap.id,
          cost: data.cost || 0,
          upc: data.upc || upc.value
        })
      }
    })

    $q.dialog({
      title: '切換供應商',
      message: '請選擇退貨來源供應商：',
      options: {
        type: 'radio',
        model: '',
        items: supplierList.map((s, index) => ({
          label: `廠商: ${s.supplier_id} | 成本: ${s.cost}`,
          value: index,
          color: 'teal'
        }))
      },
      cancel: { color: 'grey', flat: true },
      persistent: true
    }).onOk(selectedIndex => {
      const selected = supplierList[selectedIndex]

      // 記憶選定的供應商 ID，成本則隨商品變動
      selectedSupplier.value = {
        id: selected.supplier_id,
        cost: selected.cost // 當下選中的商品成本
      }

      product.value.supplier = selected.supplier_id
      product.value.cost = selected.cost

      $q.notify({
        type: 'positive',
        message: `已選定: ${selected.supplier_id}，後續掃描將自動沿用。`,
        timeout: 1500
      })
    })

  } catch (err) {
    $q.loading.hide()
    console.error("讀取供應商失敗:", err)
    $q.notify({ type: 'negative', message: '讀取失敗' })
  }
}

/**
 * 從 Firestore 抓取產品資料，並處理供應商沿用邏輯
 */
async function fetchProduct() {
  if (!upc.value) return

  try {
    const docRef = doc(window.firestore, `stocks/${window.store}/items/${upc.value}`)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      let data = docSnap.data()

      // 若先前已選定特定供應商，則嘗試覆蓋預設資料
      if (selectedSupplier.value) {
        data.supplier = selectedSupplier.value.id

        // 重新去該供應商路徑下抓取「新 UPC」對應的 cost
        const specSupplierRef = doc(window.firestore, `suppliers/${window.store}/${upc.value}/${selectedSupplier.value.id}`)
        const specSnap = await getDoc(specSupplierRef)

        if (specSnap.exists()) {
          data.cost = specSnap.data().cost || 0
        } else {
          // 如果該供應商沒有此 UPC 的資料，成本歸零並提示
          data.cost = 0
          $q.notify({
            type: 'warning',
            message: `此供應商無此商品成本資訊`,
            caption: `供應商: ${selectedSupplier.value.id}`,
            position: 'top'
          })
        }
      }

      product.value = data
      invField.value?.focus()
    } else {
      resetProduct()
      $q.notify({ type: 'negative', message: '查無商品' })
    }
  } catch (err) {
    console.error("讀取產品失敗:", err)
  }
}

/**
 * 儲存退貨資料
 */
async function saveProduct () {
  if (!upc.value) return
  if (returnQty.value <= 0) {
    $q.notify({ type: 'warning', message: '請輸入退貨數量' })
    return
  }

  try {
    const saveData = {
      ...product.value,
      upc: upc.value,
      returnQty: returnQty.value,
      timestamp: new Date()
    }

    await setDoc(doc(window.firestore, `stocks/${window.store}/return/${upc.value}`), saveData, { merge: true })

    $q.notify({ type: 'positive', message: '退貨資料存檔成功', icon: 'check' })

    upc.value = ''
    resetProduct()
    focusUPC()
  } catch (err) {
    console.error("儲存失敗:", err)
    $q.notify({ type: 'negative', message: '存檔失敗' })
  }
}

/**
 * 重設畫面，但保留選定的供應商 ID
 */
function resetProduct() {
  product.value = {
    item: '',
    price: 0,
    cost: 0,
    inventory: 0,
    difference: 0,
    audited: 0,
    supplier: selectedSupplier.value ? selectedSupplier.value.id : ''
  }
  returnQty.value = 0
}

function focusUPC () {
  nextTick(() => {
    upcInput.value?.focus()
  })
}

onMounted(() => {
  returnQty.value = 0
  focusUPC()
  isPortrait.value = window.matchMedia("(orientation: portrait)").matches
})
</script>

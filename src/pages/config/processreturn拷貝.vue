<template>
  <q-page class="q-pa-md column items-stretch">
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>退貨過帳</q-toolbar-title>
    </q-toolbar>
    <!-- 頁面標題與按鈕 -->
    <div class="row justify-between items-center q-mb-md">
      <div class="text-h6">退貨過帳（過帳後，帳面庫存會調整）</div>
      <div class="row q-gutter-sm">
        <q-btn color="primary" label="載入退貨資料" @click="loadData" :loading="loading" />
        <q-btn color="positive" label="退貨過帳" @click="postReturn" :disable="items.length === 0" />
      </div>
    </div>

    <!-- 盤點資料表 -->
    <q-table
      title="退貨資料"
      :rows="items"
      :columns="columns"
      row-key="upc"
      flat
      bordered
      dense
      :loading="loading"
      loading-label="載入中..."
      :pagination="{ rowsPerPage: 25 }"
    >
      <template v-slot:body-cell-audited="props">
        <q-td :props="props" class="text-center">

            {{ props.row.audited}}

        </q-td>
      </template>
    </q-table>

  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { getDocs, collection, updateDoc, doc, deleteDoc, getDoc } from 'firebase/firestore'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const items = ref([])
const loading = ref(false)

// 表格欄位定義
const columns = [
  { name: 'upc', label: 'UPC', field: 'upc', align: 'left' },
  { name: 'item', label: '品項', field: 'item', align: 'left' },
  { name: 'inventory', label: '現在庫存量', field: 'inventory', align: 'right' },
  { name: 'returnQty', label: '退貨量', field: 'returnQty', align: 'center' },
  //{ name: 'difference', label: '差異量', field: 'difference', align: 'right' },

]

// 載入資料
const loadData = async () => {
  loading.value = true
  items.value = []

  try {
    const querySnapshot = await getDocs(collection(window.firestore, `stocks/${window.store}/return`))
    items.value = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: '載入資料失敗' })
  } finally {
    loading.value = false
  }
}

// 盤點過帳
const postReturn = async () => {
  try {
    for (const item of items.value) {
      const docRef = doc(window.firestore, `stocks/${window.store}/items/${item.id}`)
      const stockItem = (await getDoc(docRef)).data();
      console.log(stockItem);
      stockItem.inventory -= item.returnQty;
      stockItem.stock -= item.returnQty;
      await updateDoc(docRef, stockItem);
    }

        // 刪除 audited collection 所有文件
    const returnCol = collection(window.firestore, `stocks/${window.store}/return`)
    const querySnapshot = await getDocs(returnCol)
    const deletePromises = querySnapshot.docs.map(d => deleteDoc(doc(returnCol, d.id)))
    await Promise.all(deletePromises)
    loadData();
    $q.notify({ type: 'positive', message: '退貨過帳完成！' })
    //await loadData() // 更新畫面
  } catch (err) {
    console.error(err)
    $q.notify({ type: 'negative', message: '退貨過帳失敗' })
  }
}
</script>

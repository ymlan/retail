<template>
  <q-page class="q-pa-md">

    <q-toolbar class="bg-grey-3 text-grey-9 q-mb-sm" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>退貨過帳</q-toolbar-title>
    </q-toolbar>

    <div class="row justify-between items-center q-mb-md">
      <div class="text-h6">退貨處理</div>
      <div>
        <q-btn
          color="primary"
          icon="cloud_download"
          label="載入資料"
          @click="loadData"
          class="q-mr-sm"
        />
        <q-btn
          color="secondary"
          icon="download"
          label="下載 Excel"
          class="q-mr-sm"
          @click="downloadExcel"
        />

        <q-btn
          color="positive"
          icon="local_shipping"
          label="退貨過帳"
          @click="postReturn"
        />
      </div>
    </div>

    <q-table
      title="退貨清單"
      :rows="items"
      :columns="columns"
      row-key="upc"
      flat
      bordered
      :pagination="{ rowsPerPage: 20 }"
      :rows-per-page-options="[20]"
    >
      <template v-slot:body-cell-action="props">
        <q-td align="center">
          <q-btn
            color="negative"
            icon="delete"
            dense
            flat
            round
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>
  </q-page>
</template>

<script setup>
import { ref } from "vue";
import { useQuasar } from "quasar";
import * as XLSX from "xlsx";
//import { db } from "boot/firebase";
import { collection, getDocs, deleteDoc, doc,getDoc,updateDoc } from "firebase/firestore";

const $q = useQuasar();
const items = ref([]);

const columns = [
  { name: "supplier", label: "供應商", field: "supplier", align: "right" },
  { name: "upc", label: "SKU / UPC", field: "upc", align: "left" },
  { name: "item", label: "品名", field: "item", align: "left" },
  { name: "cost", label: "成本價", field: "cost", align: "left" },
  { name: "returnQty", label: "退貨數量", field: "returnQty", align: "right" },
 // { name: "price", label: "單價", field: "price", align: "right" },
  //{ name: "reason", label: "退貨原因", field: "reason", align: "left" },
  { name: "action", label: "操作", field: "action", align: "center" },
];

// 盤點過帳
const postReturn = async () => {
  downloadExcel();
  try {
    for (const item of items.value) {
      const docRef = doc(window.firestore, `stocks/${window.store}/items/${item.upc}`)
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
// ✅ 載入 Firestore 退貨資料
const loadData = async () => {
  try {
    $q.loading.show({ message: "載入中..." });
    const querySnapshot = await getDocs(collection(window.firestore,`stocks/${window.store}/return`));
    const list = [];
    querySnapshot.forEach((docSnap) => {
      list.push({ sku: docSnap.id, ...docSnap.data() });
    });
    items.value = list;
    $q.notify({ color: "positive", message: "載入完成", position: "top" });
  } catch (err) {
    console.error(err);
    $q.notify({ color: "negative", message: "載入失敗", position: "top" });
  } finally {
    $q.loading.hide();
  }
};

// ✅ 下載 Excel 檔
const downloadExcel = () => {
  if (!items.value.length) {
    $q.notify({ color: "warning", message: "目前沒有退貨資料可匯出", position: "top" });
    return;
  }

  const ws = XLSX.utils.json_to_sheet(items.value);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "退貨清單");

  const today = new Date();
  const yyyymmdd = today.toISOString().slice(0, 10).replace(/-/g, "");
  const filename = `退貨_${yyyymmdd}.xlsx`;

  XLSX.writeFile(wb, filename);
};

// ✅ 刪除單筆退貨資料（Firestore + 前端）
const confirmDelete = (row) => {
  $q.dialog({
    title: "確認刪除",
    message: `確定要刪除 SKU：${row.sku} 的退貨資料嗎？`,
    cancel: true,
    persistent: true,
  }).onOk(async () => {
    try {
      await deleteDoc(doc(window.firestore, `stocks/${window.store}/return`, row.sku));
      items.value = items.value.filter((item) => item.sku !== row.sku);
      $q.notify({ color: "positive", message: "刪除成功", position: "top" });
    } catch (err) {
      console.error(err);
      $q.notify({ color: "negative", message: "刪除失敗", position: "top" });
    }
  });
};
</script>

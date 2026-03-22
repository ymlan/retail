<template>
  <q-page padding>
    <!-- content -->
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>營收報告</q-toolbar-title>
    </q-toolbar>

     <datebar @datepicked="doQuery"/>

     <q-btn
        class="q-ml-auto"
        color="primary"
        label="下載 Excel"
        @click="downloadExcel"
      />
     <q-table
      :rows="rows"
      :columns="columns"
      row-key="date"
      flat
      bordered
    />


  </q-page>
</template>

<script setup>
import datebar from "src/components/datebar.vue";
import getonedayticket from "src/utils/getonedayticket";
import getOneDayRevenue from "src/utils/getonedayrevenue";

import * as XLSX from "xlsx";
import { ref } from "vue";
//

const columns = [

  { name: "date", label: "日期", field: "date", align: "left" },
  { name: "tktcnt", label: "發票數", field: "tktcnt", align: "left" },
  { name: "revenue", label: "營收", field: "revenue", align: "right", format: (v) => v?.toLocaleString() ?? "" },
  { name: "cash", label: "現金", field: "cash", align: "right", format: (v) => v?.toLocaleString() ?? "" },
  { name: "card", label: "刷卡", field: "card", align: "right", format: (v) => v?.toLocaleString() ?? "" },
  { name: "yoyo", label: "悠遊卡", field: "yoyo", align: "right", format: (v) => v?.toLocaleString() ?? "" },
  { name: "discount", label: "折扣", field: "discount", align: "right", format: (v) => v?.toLocaleString() ?? "" }
];

const rows = ref([
  // <-- 你會用 summarizeOrders() 多次 push 進來
  // { date: "2025-12-05", revenue: 3000, cash: 1000, card: 2000, discount: -100 },
]);

function oneDayRevenue (tickets) {
  return tickets.reduce((r,t) => r + t.saleAmt, 0)
}

async function doQuery(e) {
  rows.value = [];
   const {startD,endD}  = e;

   for(var i=startD; i <= endD; i++){
    //console.log(oneDayRevenue(await getonedayticket(i)));
    let onedaytkt = await getonedayticket(i);
   // console.log(onedaytkt);
    let onedayrevenue = await getOneDayRevenue(onedaytkt)
    console.log(onedayrevenue);
    if(onedayrevenue.revenue != 0)
       rows.value.push(onedayrevenue);
   }

}



// ----------------------------------------------------------
// Excel Export
// ----------------------------------------------------------
function downloadExcel() {
  if (rows.value.length === 0) {
    alert("沒有資料可匯出");
    return;
  }

  // 轉換為 worksheet
  const worksheet = XLSX.utils.json_to_sheet(rows.value);

  // 建立工作簿
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "營收");

  // 檔名：營收-YYYY-MM-DD.xlsx
  const firstDate = rows.value[0].date;
  const filename = `營收-${firstDate}.xlsx`;

  XLSX.writeFile(workbook, filename);
}
</script>

<style scoped>
</style>

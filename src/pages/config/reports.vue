<template>
  <q-page padding>
    <!-- content -->
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>營收報告</q-toolbar-title>
    </q-toolbar>

     <datebar @datepicked="doQuery"/>


  </q-page>
</template>

<script setup>
import datebar from "src/components/datebar.vue";
import getonedayticket from "src/utils/getonedayticket";
//


function oneDayRevenue (tickets) {
  return tickets.reduce((r,t) => r + t.saleAmt, 0)
}

async function doQuery(e) {
   const {startD,endD}  = e;
   console.log("startD",startD);
   console.log("endD",endD);
   for(var i=startD; i <= endD; i++){
    console.log(oneDayRevenue(await getonedayticket(i)));
   }

}
</script>

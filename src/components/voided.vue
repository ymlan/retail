<template>
  <table style="min-width:50vw;border:2px solid darkgray">
  <thead >發票作廢(退帳)資料</thead>
  <tbody>
    <tr><th>退帳日期</th><th>發票日期</th><th>發票號碼</th><th>退帳金額</th></tr>
    <tr v-for="(row,idx) in invData" :key="idx">
      <th>{{row.invDate}}</th>
      <th>{{row.voidDate}}</th>
      <th>{{row.invNo}}</th>
      <th>{{row.invAmt}}</th>
    </tr>
</tbody>
</table>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { TicketService } from 'src/services/db'
import { useConfigStore } from 'src/stores/config'
import date from "src/utils/date"

const configStore = useConfigStore()
const invData = ref([])

function formatDate(dateString: string) {
  if (dateString.length !== 8 || isNaN(dateString)) {
    throw new Error("Invalid date string. Must be 8 numeric characters.");
  }
  const year = dateString.slice(0, 4);
  const month = dateString.slice(4, 6);
  const day = dateString.slice(6, 8);
  return `${year}-${month}-${day}`;
}

onMounted(async () => {
  const dn = date.getDN();
  const tickets = await TicketService.queryByDate(dn);
  tickets.forEach((data) => {
    if (data.reversed) {
      invData.value.push({
        voidDate: date.d2Date(data.d),
        invDate: formatDate(data.invoice.invDate),
        invNo: data.invoice.invNo,
        invAmt: data.invamount
      });
    }
  });
})
</script>


<template>
  <div>
    <datebar @datepicked="doQuery"/>
    <q-table
      style="height:600px;"
      :rows="invData"
      :columns="columns"
      row-key="seq"
      flat
      dense
      hide-bottom
      virtual-scroll
      v-model:pagination="pagination"
      :rows-per-page-options="[0]"
    >

      <template v-slot:body-cell-invamount="props">
        <q-td :props="props" align="right">
          {{ props.row.invamount }}<span v-if="props.row.status==-1" class="text-red">(已作廢)</span>
        </q-td>
      </template>

      <template v-slot:body-cell-actions="props">
        <q-td align="center">
          <q-btn
            dense
            color="primary"
            @click="reprint(props.row.seq)"
            label="補印"
          />
        </q-td>
      </template>

    </q-table>
  </div>

  <q-dialog v-model="counting">
    <q-card class="row flex flex-center items-center justify-center"
      style="border-radius:16px;height: 320px; width: 480px;">
      <q-spinner
        color="primary"
        size="3.5em"
      />
      <div class="text-h5 q-pl-md">資料處理中 ...</div>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { collection, query, where, getDocs } from "firebase/firestore"
import date from "src/utils/date"
import datebar from "src/components/datebar.vue"
import reprint from "src/utils/reprint"

const columns = [
  {
    name: "invdate",
    label: "發票日期",
    field: row => row.invoice.invDate,
    align: "left"
  },
  {
    name: "invno",
    label: "發票號碼",
    field: row => row.invoice.invNo,
    align: "left"
  },
  { name: "invamount", label: "發票金額", field: "invamount", align: "left" },
  { name: "actions", label: "", align: "center" },
]

const invData = ref([])
const counting = ref(false)
const pagination = ref({
  rowsPerPage: 0
})

const _getOne = async (dn) => {
  const q = query(collection(window.firestore, `tickets/${window.store}/D${dn}`))
  const querySnapshot = await getDocs(q)
  querySnapshot.forEach((doc) => {
    const data = doc.data()
    if(!data.reversed) {
      invData.value.push(data)
    }
  })
}

const doQuery = async (e) => {
  counting.value = true
  invData.value = []
  
  for(let i = e.startD; i <= e.endD; i++) {
    if((i % 1000) == 416) i += 617 // 跨年，應該加 618, 但還要 i++ 所以加 617, 這裡跳 元月一日
    await _getOne(i)
  }
  
  counting.value = false
}

const reprint = (seq) => {
  const found = invData.value.findIndex(t => t.seq == seq)
  console.log("found: " + found)
  console.log(invData.value[found])
  if(found !== -1) {
    reprint(invData.value[found])
  }
}

defineExpose({
  doQuery
})
</script>
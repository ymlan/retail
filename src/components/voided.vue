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

<script>
import { collection, query, where, getDocs } from "firebase/firestore";
import date from "src/utils/date";

function formatDate(dateString) {
  if (dateString.length !== 8 || isNaN(dateString)) {
    throw new Error("Invalid date string. Must be 8 numeric characters.");
  }
  const year = dateString.slice(0, 4);
  const month = dateString.slice(4, 6);
  const day = dateString.slice(6, 8);
  return `${year}-${month}-${day}`;
}

export default {
  // name: 'ComponentName',
  setup () {
    return {}
  },
  data: () => {
    return {
      invData: []
    }
  },
  methods: {

  },

  mounted: async function() {
     let dn = date.getDN();
     let q = query(collection(window.firestore,`tickets/${window.store}/D${dn}`));
     const querySnapshot = await getDocs(q);
     querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots
      let data = doc.data();
      if(data.reversed)
          this.invData.push({
            voidDate: date.d2Date(data.d),
            invDate: formatDate(data.invoice.invDate),
            invNo: data.invoice.invNo,
            invAmt: data.invamount
          });
      // console.log(doc.id, " => ", doc.data());
     });
     //console.log(this.invData);
  }
}
</script>


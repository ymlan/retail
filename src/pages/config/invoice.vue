<template>
 <q-page padding class="q-pa-md">
  <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>發票資料</q-toolbar-title>
    </q-toolbar>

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
        <q-td align="center">
          <q-btn
            dense
            color="negative"
            @click="作廢(props.row.seq)"
            label="作廢"
          />
        </q-td>
      </template>

    </q-table>
  </div>

  <q-dialog
  v-model="counting">
  <q-card class="row flex flex-center items-center justify-center"
    style="border-radius:16px;height: 320px; width: 480px;">

    <q-spinner
        color="primary"
        size="3.5em"
      />
    <div class="text-h5 q-pl-md">資料處理中 ...</div>

    </q-card>
</q-dialog>

<q-dialog v-model="prompt" persistent position="top">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">授權密碼/發票隨機碼</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <q-input dense v-model="random4" autofocus @keyup.enter="prompt = false" />
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn flat label="取消" v-close-popup />
          <q-btn flat label="作廢發票" v-close-popup @click="doVoid"/>
        </q-card-actions>
      </q-card>
    </q-dialog>


</q-page>
</template>

<script>
import { collection, query,  getDocs,getDoc, doc } from "firebase/firestore";
import datebar from "src/components/datebar.vue";
import reprint from "src/utils/reprint";
import { useQuasar } from "quasar";
import voidFanyu from "src/utils/voidfanyu";

const columns = [
        // { name: "invdate", label: "發票日期", field: "invoice.invDate", align: "left" },
        // { name: "invno", label: "發票號碼", field: "invoice.invNo", align: "left" },
        {
          name: "invdate",
          label: "發票日期",
          field: row => row.invoice.invDate , // 使用函數提取嵌套資料
          align: "left"
        },
        {
          name: "invno",
          label: "發票號碼",
          field: row => row.invoice.invNo, // 使用函數提取嵌套資料
          align: "left"
        },
        { name: "invamount", label: "發票金額", field: "invamount", align: "left" },
        { name: "actions", label: "", align: "center" },
      ]

export default {
  // name: 'ComponentName',
  components: {datebar},
  setup () {
    return {}
  },
  data: () => {
    return {
      invData: [],
      counting: false,
      prompt: false ,
      random4: "",
      columns:columns,
      theTkt: null,
      $q: null,
      pagination: {
        rowsPerPage: 0 // 0 表示顯示所有資料
      }
    }
  },
  methods: {

    作廢(seq) {
      let found = this.invData.findIndex(t => t.seq == seq);
      this.theTkt = this.invData[found];
      this.prompt = true;
    },
    async doVoid() {
      //console.log("doVoid is called");
      let invoice = this.theTkt.invoice;

      // if("carrier" in this.theTkt || "taxid" in this.theTkt) {

      // } else {
        if( this.random4 != invoice?.randomNumber){ // 同時處理發票通跟汎宇
          //alert("授權失敗，請確認有收回發票");
          //window.locals.emitter.emit("ALERT",{"message":"授權失敗，請確認有收回發票"});
          this.$q.dialog({
            title: "授權失敗",
            message: "請確認有收回發票，請檢查發票上的授權碼"
          })
          return;
        }
      //}

      // 統編，載具授權
      const d = this.theTkt.d; //this._getD(this.startD);
      //let ticket;
      const tRef = doc(window.firestore, `tickets/${window.store}/D${d}/TX${this.theTkt.txid}`);
      const ticket = (await getDoc(tRef)).data();
      console.log("doVoid, get ticket", ticket);
      if(ticket.pgid) {
        switch (ticket.pgid) {
          case "machine":
            if(window.NATIVE){
              window.NATIVE.setReceiptNo(ticket.pgid.receiptno);
              //console.log("void.vue 374 : after setReceiptNo");
              window.NATIVE.setApproveNo(ticket.pgid.approval);
              const result = JSON.parse(window.NATIVE.tapcard(ticket.pgid.saleamt,2));
              //console.log("void.vue 376 :",result);
              if(result.resp == '0000'){
                voidFanyu(ticket,this.doQuery,this.$q);
              } else {

                this.$q.dialog({
                  title: "退款失敗",
                  message: "請重新操作"
                });
              }
            }  else {
              this.$q.dialog({
                  title: "無法操作",
                  message: "本功能只有在有刷卡機的時候有作用"
                });
            }
            break;

          default: break;
        }
      } else {
        voidFanyu(ticket,this.doQuery,this.$q);
      }
      // getDoc(tRef).then(async (doc) => {
      //     ticket = doc.data();
      //     // console.log("void pgid:346 ",ticket.pgid || "this is cash pay");
      //     // console.log("void pgtype:347",ticket);
      //     if(ticket.pgid) {
      //       // 先去退款，再作廢發票
      //       if(ticket.pgtype == 'N3CPAY') {
      //         // N3C 的退款
      //         console.log("I am calling N3C refund")
      //         this.voiding = ticket;
      //         N3C.refund(ticket);
      //         //window.NATIVE.N3CRefund(ticket); // 資料內容待查
      //       }  else if(ticket.pgtype == "LINEPAY") {
      //         // LINE PAY 的退款
      //         //console.log("I am calling LINEPAY refund")
      //         this.voiding = ticket;
      //         await linepay.refund(ticket,this.$q);
      //       }
      //       else if(ticket.pgtype == "TSBPAY") {
      //         // 台新支付的退款
      //         //console.log("I am calling TSBPAY refund")
      //         this.voiding = ticket;
      //         taishin.refund(ticket);
      //       }
      //        else if(ticket.pgtype == 'raymond') {
      //         // 其他的退款 , 雷門還沒弄
      //         //if(window.raymond){
      //         console.log("I am calling raymond refund")
      //            await RaymondRefund(ticket,this.$q  );
      //         //}

      //       } else if(ticket.pgtype == 'machine') {
      //         // 必須設定 approveCode
      //         //兩步驟，不可少
      //         //console.log("void.vue 372 : befroe setReceiptNo");
      //         //window.locals.emitter.emit("ALERT",{message:"交易授權碼授權碼： "+ ticket.pgid.approval});

      //         window.NATIVE.setReceiptNo(ticket.pgid.receiptno);
      //         //console.log("void.vue 374 : after setReceiptNo");
      //         window.NATIVE.setApproveNo(ticket.pgid.approval);
      //         const result = JSON.parse(window.NATIVE.tapcard(ticket.pgid.saleamt,2));
      //         //console.log("void.vue 376 :",result);
      //         if(result.resp == '0000'){
      //           voidFanyu(ticket,this.doQuery,this.$q);
      //         } else {

      //           this.$q.dialog({
      //             title: "退款失敗",
      //             message: "請重新操作"
      //           });

      //         }

      //       }

      //       this.doQuery();
      //     } else {
      //       console.log("before voidFanyu",ticket);

      //       //voidInvoicego(ticket);
      //       voidFanyu(ticket,this.doQuery);


      //     }

      // })
    },
    reprint(seq){
      //console.log("補印發票號碼: " + seq);
      let found = this.invData.findIndex(t => t.seq == seq);
      // console.log("found: " + found);
      // console.log(this.invData[found]);
      if(found != -1){
        reprint(this.invData[found],this.$q);
      }
      //this.$emit('reprint',seq);
    },
    async _getOne(dn){
      let q = query(collection(window.firestore,`tickets/${window.store}/D${dn}`));
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach((doc) => {
        // doc.data() is never undefined for query doc snapshots

        let data = doc.data();

        //console.log("invoice 121: ", data);
        if(!data.reversed && "invoice" in data && data.status != -1) {
          this.invData.push(data);
        }

        // console.log(doc.id, " => ", doc.data());
      });
    },
    async doQuery(e) {

      this.counting = true;
      this.invData = [];
      for(var i = e.startD; i <= e.endD; i++){
        if((i % 1000) == 416) i+=617; // 跨年， 應該加 618, 但還要 i++ 所以加 617, 這裡跳 元月一日
        console.log("d: " , i);
        await this._getOne(i);
      }
      this.counting = false;

    }
  },

  mounted: async function() {
    this.$q = useQuasar();
  }
}
</script>

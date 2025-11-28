<template>
  <div class="column">
    <div class="text-h6 text-center text-primary"> 退貨作業:請輸入交易序號</div>
    <div class="row justify-center items-center">

          <q-input v-model="txid"

          style="background: transparent; border: none; box-shadow: none; font-size:1.4em"
          class="no-underline q-pa-lg"
          @keyup.enter = "doSearch"
          autofocus
          outlined
          placeholder="輸入交易序號"
          clearable >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <!-- Button -->
      <q-btn label="搜尋" color="primary" class="q-ma-sm" @click="doSearch"/>
   </div>
   <div>
   <div class="text-h6 row justify-center items-center" v-if="theTkt != null">

    <table  style="min-width:360px">
      <caption>銷貨明細</caption>
      <tbody>
        <tr v-for="(item,idx) in theTkt.orderContent" :key="idx">
          <td>{{ item.item }}</td>
          <td style="text-align:right">{{ Math.abs(item.price) }}</td>
        </tr>
        <tr>
          <td>發票號碼：</td> <td>{{ theTkt.invoice.invNo }}</td>
        </tr>
       </tbody>
      </table>
   </div>
</div>
  <div class="text-h6 row justify-center items-center q-pa-lg">
        <q-btn label="確定進行退貨處理"
        style="font-size:1.4em;border-radius: 6px;"
        color="negative" @click="doVoid"></q-btn>
  </div>
</div> <!-- end column-->

<q-dialog v-model="randomOn" persistent position="top">
      <q-card style="border-radius:20px;width:61.8vh;height:38.2vh">
        <div class="q-card-container">
          <div>
            <q-avatar icon="storefront" color="primary" text-color="white" size="6em" />
            <span class="q-ml-lg  text-h4 text-bold" >請輸入退款密碼</span>
          </div>
          <div class="q-mt-lg">
            <q-input v-model="random4"
                style="background: transparent; border: none; box-shadow: none; font-size:2.0em"
                class="no-underline q-pa-lg"
                type="password" maxlength="4"
              autofocus />
          </div>
              <div class="centerrow q-mt-xs">
                <q-btn label="確定" color = "positive" @click="validateRefund" size="lg"></q-btn>&nbsp;&nbsp;

                <q-btn label="取消" color = "negative" @click="random4='';randomOn=false" size="lg"></q-btn>
              </div>
      </div>
      </q-card>
    </q-dialog>
</template>

<script>
import date from "src/utils/date";
import fetchtkt from "src/utils/fetchtkt";
import voidInvoice from "src/utils/voidinvoice";
import reverseTicket from "src/utils/reversetkt";
import intellarefund from "src/utils/intellarefund";

export default {
  // name: 'ComponentName',
  setup () {
    return {}
  },
  data: () => {
    return {
      txid: '',
      theTkt : null,
      random4 : '',
      randomOn: false
    }
  },
  methods: {
    validateRefund() {
      this.randomOn = false;
      if(this.theTkt.invoice.randomNumber == this.random4.trim()){
        voidInvoice(this.theTkt,reverseTicket);
      } else {
        window.locals.emitter.emit("ALERT",{message:"退款密碼不對 ！ 無法退款"});

      }

    },
    async doSearch() {
      //console.log(date.getDN(this.txid));
      const tkt = await fetchtkt(date.getDN(this.txid),this.txid);
      //console.log(tkt);
      if(tkt == null) {
        //alert('查無此單，請重新輸入');
        window.locals.emitter.emit("ALERT",{message:"查無此單，請重新輸入"});
        return;
      }
      if(tkt.status == -1) {
        //alert('此單已經作廢，不必重新操作');
        window.locals.emitter.emit("ALERT",{message:"此單已經作廢，不必重新操作"});
        return;
      }
      this.theTkt = tkt;
    },

    doVoid() {
      if(this.theTkt == null){
        //alert("請查明交易明細後才作廢交易");
        window.locals.emitter.emit("ALERT",{message:"請查明交易明細後才作廢交易"});
        return;
      }
     // alert(JSON.stringify(this.theTkt));
     // console.log("theTkt",this.theTkt);
      //intellarefund(this.theTkt);
      this.randomOn = true;
    }
  }
}
</script>


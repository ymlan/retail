<template>
  <q-page class="q-pa-md overflow-hidden">

    <!-- 主容器：水平排列 -->
    <div class="row no-wrap q-gutter-md full-height" style="padding-bottom: 12px;">

      <!-- 左邊區塊 (20%) 頂天立地 -->
      <div
        class="col-2 bg-grey-2 rounded-borders shadow-2 column"
        :style="baseHeight"
      >
        <!-- 測試小區塊，上下有空隙 -->
        <div
          class="bg-primary text-white rounded-borders shadow-3 full-width"
          style="margin-top: 12px; margin-bottom: 12px;"
        >
          <div class="q-pa-md text-h6 text-center" @click="nocode('飾品','X001')">
            飾品
          </div>

          <div class="q-pa-md text-h6 text-center bg-secondary" @click="nocode('電材','X002')">
            電材
          </div>

          <div class="q-pa-md text-h6 text-center" @click="nocode('化工用品','X003')">
            化工用品
          </div>

          <div class="q-pa-md text-h6 text-center bg-secondary" @click="nocode('文具用品','X004')">
            文具用品
          </div>

          <div class="q-pa-md text-h6 text-center" @click="nocode('生活廚房','X005')">
            生活廚房
          </div>

          <div class="q-pa-md text-h6 text-center bg-secondary" @click="nocode('五金用品','X006')">
            五金用品
          </div>

          <div class="q-pa-md text-h6 text-center " @click="nocode('清潔用品','X007')">
            清潔用品
          </div>

          <div class="q-pa-md text-h6 text-center bg-secondary" @click="nocode('其他商品','XXXX')">
            其他無條碼商品
          </div>

        </div>
      </div>

      <!-- 中間區塊 (30%) --> <!-- 暫時放退貨資料 -->
      <div
        class="col-3 bg-grey-1 rounded-borders shadow-2"
        style="border: 1px solid #ccc;"
      >
        <!-- 中間 (30%) -->
        <div style="height: 98%; overflow-y: auto;" v-if="mode == -1">
          <q-list>
            <q-item
              v-for="(el, index) in returnItems"
              :key="index"
              clickable
              @click="onReturnItemClick(el)"
            >
              <q-item-section>
                {{ el.item }}
              </q-item-section>
            </q-item>
          </q-list>
        </div>
        <!-- 中間到此結束-->
      </div>

      <!-- 右邊區塊 (50%) -->
    <!-- 右邊 50% 區塊 -->
 <!-- 右邊 50% 區塊 -->
 <div class="col-6 q-pa-sm" :style="baseHeight">
      <!-- 用 flex column 分上下 -->
      <div class="column full-height">

        <!-- 上方色塊 61.8% 購物車區-->
        <div class="bg-teal-4 flex flex-center text-white"
             style="height: 50%;">
         <div class="full-width" style="height:90%;">
          <cartview @pricechange="pricechange" @qtychange="qtychange" @focus="focusBarcode"/>
         </div>
         <div class="full-width row" style="height:15%">
          <!-- <q-btn label="結帳" class="full-width" color="primary"></q-btn> -->
         <div class="col-6 text-h6"><span v-if="taxid">統編：{{ taxid }}</span><span v-if="carrier">載具：{{ carrier }}</span></div>
         <div class="col-6 text-right text-h6 text-bold" @click="input=store.total">合計: <span class="text-h4 text-negative text-bold">{{ store.total }} &nbsp;</span> </div>
        </div>

        </div>

        <!-- 下方色塊 38.2% 功能區 -->
        <div class="bg-green-4  text-white column"
             style="height: 50%;">

          <div style="height:100%">
              <div style="height:88%;">
                <div class="row" style="height:100%">

                  <div class="col-6 bg-green-6" >
                    <!-- <div style="height:20%;background-color: black;" >左邊的數字鍵</div> -->
                    <div class="row flex flex-center full text-white bg-black rounded-borders"  style="height:20%">
                        <div class="text-center text-h5 flex flex-center" style="height:45px">{{ input }}</div>
                    </div>

                    <div class="row" style="height:20%">
                      <div class="col-4"><q-btn label="1" class="full-width mybutton" @click="appendInput(1)"></q-btn></div>
                      <div class="col-4"><q-btn label="2" class="full-width mybutton" @click="appendInput(2)"></q-btn></div>
                      <div class="col-4"><q-btn label="3" class="full-width mybutton" @click="appendInput(3)"></q-btn></div>
                    </div>


                    <div class="row" style="height:20%">
                      <div class="col-4"><q-btn label="4" class="full-width mybutton" @click="appendInput(4)"></q-btn></div>
                      <div class="col-4"><q-btn label="5" class="full-width mybutton" @click="appendInput(5)"></q-btn></div>
                      <div class="col-4"><q-btn label="6" class="full-width mybutton" @click="appendInput(6)"></q-btn></div>
                    </div>


                    <div class="row" style="height:20%">
                      <div class="col-4"><q-btn label="7" class="full-width mybutton" @click="appendInput(7)"></q-btn></div>
                      <div class="col-4"><q-btn label="8" class="full-width mybutton" @click="appendInput(8)"></q-btn></div>
                      <div class="col-4"><q-btn label="9" class="full-width mybutton" @click="appendInput(9)"></q-btn></div>
                    </div>


                    <div class="row" style="height:20%">
                      <div class="col-4"><q-btn label="C" class="full-width mybutton"  @click="clearInput"></q-btn></div>
                      <div class="col-4"><q-btn label="0" class="full-width mybutton"  @click="appendInput(0)"></q-btn></div>
                      <div class="col-4"><q-btn icon="backspace" class="full-width mybutton"  @click="deleteInput"></q-btn></div>
                    </div>

                  </div>

                  <div class="col-6 q-pa-sm">
                    <div class="row">
                      <div class="col-6"><q-btn class="full-width mybutton" label="現金" @click="cashPay" color="warning"></q-btn></div>
                      <div class="col-6"><q-btn class="full-width mybutton" label="刷卡" @click="刷卡" color="positive"></q-btn></div>
                      <div class="col-6"><q-btn class="full-width mybutton" label="悠遊卡" @click="yoyoPay"  style="background-color:#818cf8"></q-btn></div>
                      <div class="col-6"><q-btn class="full-width mybutton" label="刷卡補登" @click="刷卡補登" style="background-color:#6abf8d"></q-btn></div>
                      <div class="col-6"><q-btn class="full-width mybutton" label="Line Pay"></q-btn></div>
                      <div class="col-6"><q-btn class="full-width mybutton" label="載具" @click="carrierPop = true" color="primary"></q-btn></div>
                      <div class="col-6"><q-btn class="full-width mybutton" label="統編" @click="setTaxid" style="background-color:#84cc16"></q-btn></div>
                      <div class="col-6"><q-btn class="full-width mybutton" label="全單折" @click="ticketDiscount" style="background-color: #fb7185;"></q-btn></div>

                    </div>
                  </div>

                </div>
              </div>
              <div class="row">
                  <div class="col-6" >
                    <q-input
                      v-model="barcode"
                      ref="barcodeInput"
                      @keyup.enter="fetchProduct"
                      label="請掃描商品條碼"
                      dense
                    />
                  </div>
                  <div class="col-4"><q-btn label="查詢" class="full-width" color="primary" @click="lookup"></q-btn></div>
                  <div class="col-2"><q-btn label="清空" class="full-width" color="negative" @click="reset"></q-btn></div>
                </div>
          </div>

        </div>

      </div>
    </div>

<!-- 旁邊功能小按鈕 -->
      <div class="column">

          <div>
            <q-btn label="系統" color="teal-6" round size="lg"  @click="$router.push('/config')"></q-btn>
          </div>

          <div class="q-mt-sm">
            <q-btn label="錢1" color="teal-6" round size="lg"  @click="cashDrawer(1)"></q-btn>
          </div>

          <div class="q-mt-sm">
            <q-btn label="退貨" :color="mode > 0 ? 'teal-6' : 'negative'" round size="lg"  @click="toggleReturn"></q-btn>
          </div>
      </div>
    </div>

  <!-- 讀載具 -->
  <q-dialog v-model="carrierPop" persistent position="top">
    <q-card>
      <q-card-section>
        <div class="text-h6">請掃碼載具條碼或是手動輸入！ </div>
      </q-card-section>
      <q-card-section>
        <q-input v-model="carrier" label="載具條碼" autofocus @keyup.enter = "setCarrier()" style="font-size:2em"/>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn label="取消" color="negative" @click="carrierPop = false" />
        <q-btn label="確定" color="positive" @click="setCarrier()" />
      </q-card-actions>
    </q-card>
  </q-dialog>

   <!-- 掃退貨條碼 -->
   <q-dialog v-model="returnPOP" persistent position="top">
    <q-card>
      <q-card-section>
        <div class="text-h6">請掃碼交易序號或是手動輸入！ </div>
      </q-card-section>
      <q-card-section>
        <q-input v-model="txid" label="交易序號" autofocus @keyup.enter = "pickTicket" style="font-size:2em"/>
      </q-card-section>
      <q-card-actions align="right">
        <q-btn label="取消" color="negative" @click="returnPOP = false;txid='' " />
        <q-btn label="無單退" color="dark" @click="openReturn" />
        <q-btn label="確定" color="positive" @click="pickTicket" />
      </q-card-actions>
    </q-card>
  </q-dialog>

  </q-page>
</template>

<script setup>
import { ref,onMounted,onUnmounted } from 'vue'
import {saleStore} from 'src/stores/sales';
import {storeToRefs} from 'pinia';
import cartview from 'src/components/cartview.vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { firestore } from 'src/boot/firebase'
import { doc, getDoc} from 'firebase/firestore'
import vatidcheck from 'src/utils/vatidcheck'
import { fasHouseChimneyUser } from '@quasar/extras/fontawesome-v6';
import maketicket from 'src/utils/maketicket';
import txfinish from 'src/utils/txfinish'
import emitter from 'src/utils/eventbus';
import makeid from 'src/utils/makeid';
import eInv3 from 'src/utils/einv3';
import uint8ArrayToBase64 from 'src/utils/uint8ArrayToBase64';
import fetchtkt from 'src/utils/fetchtkt'
import date from 'src/utils/date'
import returnHandler from 'src/utils/returnHandler';
import printer from 'src/utils/printer';

const store = saleStore();
const {cart,mode} = storeToRefs(store);

const baseHeight = ref('');

const barcode = ref('')
const barcodeInput = ref(null)
const input = ref('')

const carrier = ref(null)
const taxid = ref(null) // 注意不要跟 txid 搞混了
const txid = ref('')
const $router = useRouter();
const $q = useQuasar()
const carrierPop = ref(false)
const returnPOP = ref(false)
const returnItems = ref([])
var tkt = null;
var processing = false;

function openReturn() {
  returnPOP.value = false;
  mode.value = -1;
}

function toggleReturn() {
  if(mode.value == 1) {
    //mode.value = -1;
    returnPOP.value = true;
  } else {
    mode.value = 1;
    //returnItems.value = [];
    //reset();
  }
}

// 計算退貨金額
function onReturnItemClick(el) {
  let rtPrice = returnHandler.getReturnPrice(el);
  console.log("onReturnItemClick", el);
  console.log("rtPrice", rtPrice);
  store.addItem({
    upc: el.sku,
    item: el.item,
    price: rtPrice,
    qty: el.qty,
    cost: 0
  },el.qty)
}

// 找舊的單子，來做退貨
async function pickTicket() {
   tkt = await fetchtkt(date.getDN(txid.value),txid.value);
      //console.log(tkt);
  if(tkt == null) {
    $q.dialog({
      title: "獲取失敗",
      message: "無法找到這張訂單"
    })
    txid.value =''
    mode.value = -1;
    returnPOP.value = false
    return;
  }

  txid.value = ''
  returnPOP.value = false
  mode.value = -1 // 退貨模式，銷售模式則 mode = 1
  console.log(tkt);
  returnItems.value = tkt.orderContent.filter(item => item.category !== 'payment' && item.category !== 'discount');
  returnHandler.getBasePrice(tkt);
  // layout
}

function cashDrawer(mode) {
  // let job = {
  //     printer: "ticket",
  //     ip: window.prtcfg?.ticketip || '0,0,0,0', //window.prtcfg.ticketport*1 == 99999 ? window.btused : window.prtcfg.ticketip,
  //     port:window.prtcfg?.ticketport * 1 || 0,
  //     dataUrl: html
  //   }
    const buffer = [];
    const ip =  window.prtcfg?.ticketip || '0,0,0,0';
    const port = window.prtcfg?.ticketport * 1 || 0;

    buffer.push(0x1B, 0x40);
    if(mode == 1) {
      buffer.push(0x1B, 0x70, 0x00, 0x19, 0xFA);
    } else {
      buffer.push(0x1B, 0x70, 0x01, 0x19, 0xFA);
    }
    if(window.NATIVE)
        window.NATIVE.doPrint(uint8ArrayToBase64(buffer),ip,port);

    //reset();
}

function nocode(what,upc) {
  store.addItem({
    upc: upc + makeid(),
    item: what,
    price: 1,
    qty: 1,
    cost: 0,
  })
  setTimeout(focusBarcode,400);
}

function qtychange(e) {
  if(input.value == '' || input.value * 1 == 0) return;
  store.qtychange(e.iid,input.value * 1);
  input.value = ''
  setTimeout(focusBarcode,400);
}

function pricechange(e) {
  if(input.value == '') return;

  store.pricechange(e.iid,input.value * 1);
  input.value = ''
  setTimeout(focusBarcode,400);
}
function fetchProduct () {
  if (!barcode.value) return

  const prdRef = doc(firestore,`stocks/${window.store}/items/${barcode.value}`);
  getDoc(prdRef).then(doc => {
    if(!doc.exists()){
      $q.notify({ type: 'negative', message: '查無此商品' })
    } else {
      store.addItem(doc.data(),input.value ? input.value * 1 : 1);
      input.value = ''
      focusBarcode()
    }
  })

  barcode.value = ''
  focusBarcode()
}

function setCarrier() {
  const isValid = /^\/[0-9A-Z.+\-]{7}$/.test(carrier.value || '');
  if (isValid) {
    taxid.value = null
    carrierPop.value = false
    input.value = ''

  } else {
    $q.dialog({
      title: '載具格式錯誤',
      message: '載具必須為 8 碼，第一碼必須為「/」，其餘字元限數字、大寫英文字母及 + - .'
    })
    carrier.value = ''
  }
  setTimeout(focusBarcode,400);
}

function setTaxid() {
  if(vatidcheck(input.value)){
    carrier.value = null
    taxid.value = input.value
    input.value  = ''
  } else {
    $q.notify({ type: 'negative', message: '統編輸入錯誤，請檢查 ！' })
  }
  focusBarcode()
}

function lookup() {
  if(input.value) {
    barcode.value = input.value;
    input.value = ''
    fetchProduct();
  } else if(barcode.value.trim() != '') {
    fetchProduct();
  }
  setTimeout(focusBarcode,400);
}

function appendInput(n) {
  input.value += n
}

function deleteInput() {
  input.value = input.value.slice(0, -1)
}

function clearInput() {
  input.value = ''
  setTimeout(focusBarcode,400);
}


function focusBarcode () {
  setTimeout(() => {
    barcodeInput.value?.focus()
  }, 100)
}

// 偵測鍵盤事件，若焦點跑掉自動拉回
function globalKeyListener () {
  if (document.activeElement.tagName !== 'INPUT') {
    focusBarcode()
  }
}

// payobj is the payment object
async function settle(payobj = null) {
 //
 if(processing) return;

 processing = true;
 //console.log("settle 1", cart.value);
 if(payobj) store.addItem(payobj);
//console.log("settle 2", cart.value);
 // 把 payobj 塞到 store 裡面，檢查 是否找零
 if(store.total <= 0 && store.saleAmt > 0){
  cashDrawer(1);
  let tkt = await maketicket()
  if(taxid.value) tkt.taxid = taxid.value;
  if(carrier.value) tkt.carrier = carrier.value;
  //console.log("after maketkt: ",tkt);  // 檢查一下
  //if(store.total <= 0)
    tkt.change = Math.abs(store.total);
    // P021 = N3C , P022= Taishin
    if(payobj.upc == 'P02') tkt.pgtype = 'machine';
    //payobj.price -= store.total;
   // 補一下統編，載具
   // eInv3(tkt)
   if(tkt.change > 0){
     $q.dialog({
      title:"找零",
      message: `<span style="font-size:1.8em">找零金額：${tkt.change}</span>`,
      html: true
     }).onOk(() => {
      //reset();
      setTimeout(focusBarcode,400);
     })
   }
// 有發票要改到 eInv3
  window.ticket = {...tkt};
  //txfinish(tkt);
  console.log("calling eInv3")
  eInv3({...tkt});
  setTimeout(focusBarcode,400);
 } else if (store.total <= 0 && store.saleAmt <= 0) { // 退貨情境
    cashDrawer(1);
    let tkt = await maketicket();
    window.ticket = {...tkt};
    printer.printTicket({...tkt});
    txfinish({...tkt});
 }

}
function ticketDiscount() {
  if(input.value == '') return;
  const percent = input.value/100;
  const curTotal = store.total;
  const discounted = Math.floor(curTotal * percent + 0.5) * -1;
  const discObj = {
    upc: "disc1",
    sku: "disc1",
    category: "discount",
    price: discounted,
    qty: 1,
    cost: discounted,
    item: `全單折扣: ${percent * 100}%`,
    percent: percent
  }
  store.addItem(discObj);
  input.value = ''
}

function 刷卡() {
  const payobj = {
    upc: 'P02',
    category: 'payment',
    price: store.saleAmt * -1,
    item: '刷卡',
    qty: 1,
    cost: store.saleAmt * -1
  }
  // 對實體機刷卡
  console.log("呼叫實體刷卡")
  const resp = window.NATIVE.tapcard(store.saleAmt,1);
  const payResult = JSON.parse(resp);
  if(payResult.resp == '0000') {

    settle(payobj);

  } else {
    $q.dialog({
      title: "刷卡失敗",
      message: "刷卡失敗，請重新操作"
    })
  }

}

function yoyoPay() {
  let amount = Number(input.value);
  if(amount == 0 || processing) return;
  const payobj = {
    upc: 'P03',
    category: 'payment',
    price: amount * -1,
    item: '悠遊卡',
    qty: 1,
    cost: amount * -1
  }

  input.value = ''
  settle(payobj);
}

function 刷卡補登() {
  let amount = Number(input.value);
  if(amount == 0 || processing) return;
  const payobj = {
    upc: 'P02',
    category: 'payment',
    price: amount * -1,
    item: '刷卡',
    qty: 1,
    cost: amount * -1
  }

  input.value = ''
  settle(payobj);
}

function cashPay() {
  let amount = Number(input.value);
  if(amount == 0 || processing) return;
  const payobj = {
    upc: 'P01',
    category: 'payment',
    price: amount * -1,
    item: '現金支付',
    qty: 1,
    cost: amount * -1
  }

  input.value = ''
  settle(payobj);
}

function 退貨退款 ()  {

}

function reset() {
  // txfinish 用的 callback
  store.clearCart(); // = [];
  input.value = ''
  carrier.value = ''
  taxid.value = ''
  mode.value = 1;
  returnItems.value = [];
  returnHandler.basePrice = 0;
  returnHandler.tktdiscount = 0;
  setTimeout(() => { processing = false},800)

  focusBarcode();
}

onMounted(() => {
  const h = window.innerHeight - 80;
  baseHeight.value = `height:${h}px;`
  //store.addItem({item:"測試",qty:1,price:100,sku:"123",cost:100,category:"general"})
  focusBarcode();

  // 監聽 emitter ,結帳後就清空一切重來
  emitter.on('TXFINISH',e => {
    reset();
  })

})

onUnmounted(() => {
  emitter.off('TXFINISH');
})
</script>

<style>
body, .q-page {
  overflow: hidden;
}

.number-pad-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: stretch;
}

.mybutton {
  font-size: 1.5em;
  font-weight: bold
}
</style>

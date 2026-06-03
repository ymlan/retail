<template>
  <q-page class="q-pa-md overflow-hidden">

    <!-- 主容器：水平排列 -->
    <div class="row no-wrap q-gutter-md full-height pos-container">

      <!-- 左邊區塊 (20%) 側邊欄 -->
      <div
        class="col-2 rounded-borders column q-pa-sm pos-sidebar"
        :style="baseHeight"
      >
        <CategorySidebar :categories="categories" @select="nocode" />
      </div>

      <!-- 中間區塊 (30%) - 退貨或中轉區 -->
      <div
        class="col-3 rounded-borders shadow-1 bg-white overflow-hidden"
        style="border: 1px solid #e0e0e0; border-radius: 12px;"
      >
        <ReturnPanel v-if="mode == -1" :items="returnItems" @item-click="onReturnItemClick" />
      </div>

      <!-- 右邊區塊 (50%+) - 核心功能區 -->
      <div class="col q-pa-none column no-wrap" :style="baseHeight">
        
        <!-- 上方：購物車視窗 (50%) -->
        <div class="pos-card-shadow bg-white q-mb-md" style="flex: 1; overflow: hidden; border: 1px solid #e0e0e0;">
          <CartView style="height: 100%;" @pricechange="pricechange" @qtychange="qtychange" @focus="focusBarcode"/>
        </div>

        <!-- 下方：操作控制區 (50%) -->
        <div class="rounded-borders q-pa-sm bg-grey-2" style="height: 480px; border-radius: 12px;">
          
          <!-- 金額合計與狀態列 (整合統編/載具) -->
          <div class="row items-center q-mb-sm q-px-sm" style="min-height: 60px;">
            <div class="col">
               <div v-if="taxid || carrier" class="row items-center bg-white rounded-borders shadow-1 q-px-md" style="height: 46px; border: 1px solid var(--pos-header-bg); width: fit-content;">
                  <div v-if="taxid" class="text-h6 text-bold text-blue-10">統編：{{ taxid }}</div>
                  <div v-if="carrier" class="text-h6 text-bold text-blue-10">載具：{{ carrier }}</div>
                  <q-btn flat round color="negative" icon="cancel" size="sm" class="q-ml-md" @click="taxid=null;carrier=null" />
              </div>
            </div>
            <div class="col-auto row items-center">
              <div class="text-h4 text-total q-mr-md">合計：</div>
              <div class="text-h3 text-total text-right" @click="input=store.total">
                {{ store.total }}
              </div>
            </div>
          </div>

          <!-- 核心功能按鈕區 -->
          <div class="row no-wrap q-gutter-md" style="flex: 1;">
            
            <!-- 數字鍵盤與條碼區 (左 50%) -->
            <div class="col-5 column q-gutter-y-sm">
              <Numpad :display="input" @append="appendInput" @clear="clearInput" @delete="deleteInput" />
            </div>

            <!-- 支付功能區 (右 50%) -->
            <div class="col column q-gutter-y-sm">
              <div v-if="checkoutStore.processing" class="flex flex-center bg-grey-3 rounded-borders" style="flex:1;">
                <q-spinner size="2rem" color="primary" />
                <span class="q-ml-sm text-grey-7">交易處理中...</span>
              </div>
              <PaymentPanel
                v-else
                :disabled="checkoutStore.processing"
                @cash="cashPay"
                @card="cardPay"
                @yoyo="yoyoPay"
                @card-manual="cardPayManual"
                @line-pay="() => {}"
                @carrier="carrierPop = true"
                @tax-id="setTaxid"
                @discount="ticketDiscount"
              />
            </div>

          </div>

          <!-- 底部功能按鈕 (查詢/清空) -->
          <div class="row q-gutter-md q-mt-md">
            <div class="col-6">
               <q-input
                ref="barcodeInput"
                v-model="barcode"
                placeholder="請掃描商品條碼"
                filled
                bg-color="white"
                class="text-h6 pos-card-shadow"
                dense
                @keyup.enter="fetchProduct"
              />
            </div>
            <div class="col"><q-btn label="查詢" class="full-width pos-button action-button-query shadow-2" size="lg" @click="lookup" /></div>
            <div class="col"><q-btn label="清空" class="full-width pos-button action-button-clear shadow-2" size="lg" @click="reset" /></div>
          </div>

        </div>

      </div>

      <!-- 右側快捷操作 (系統按鈕) -->
      <div class="column q-gutter-y-md">
          <q-btn label="系統" color="blue-9" round size="lg" class="shadow-5 text-bold text-white" style="font-size: 1.1rem;" @click="$router.push('/config')" />
          <q-btn label="錢1" color="green-9" round size="lg" class="shadow-5 text-bold text-white" style="font-size: 1.1rem;" @click="cashDrawer(1)" />
          <q-btn label="退貨" :color="mode > 0 ? 'teal-9' : 'negative'" round size="lg" class="shadow-5 text-bold text-white" style="font-size: 1.1rem;" @click="toggleReturn" />
          <q-btn label="清空" color="red-9" round size="lg" class="shadow-5 text-bold text-white" style="font-size: 1.1rem;" @click="reset" />
      </div>
    </div>

  <!-- 讀載具 -->
  <q-dialog v-model="carrierPop" persistent position="top" @show="focusDialogInput" @hide="focusBarcode">
    <q-card style="min-width: 400px; border-radius: 12px;">
      <q-card-section class="bg-primary text-white">
        <div class="text-h6">請掃碼載具條碼或手動輸入</div>
      </q-card-section>
      <q-card-section>
        <q-input ref="dialogInput" v-model="carrier" label="載具條碼" autofocus class="text-h4" @keyup.enter = "setCarrier()" />
      </q-card-section>
      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat label="取消" color="grey-7" @click="carrierPop = false" />
        <q-btn label="確定" color="positive" class="pos-button" style="width: 100px; background-color: var(--pos-carrier-bg) !important;" @click="setCarrier()" />
      </q-card-actions>
    </q-card>
  </q-dialog>

   <!-- 掃退貨條碼 -->
   <q-dialog v-model="returnPOP" persistent position="top" @show="focusDialogInput" @hide="focusBarcode">
    <q-card style="min-width: 400px; border-radius: 12px;">
      <q-card-section class="bg-negative text-white">
        <div class="text-h6">請掃碼交易序號或手動輸入</div>
      </q-card-section>
      <q-card-section>
        <q-input ref="dialogInput" v-model="txid" label="交易序號" autofocus class="text-h4" @keyup.enter = "pickTicket" />
      </q-card-section>
      <q-card-actions align="right" class="q-pa-md">
        <q-btn flat label="取消" color="grey-7" @click="returnPOP = false;txid='' " />
        <q-btn label="無單退" color="dark" class="pos-button" @click="openReturn" />
        <q-btn label="確定" color="positive" class="pos-button" style="width: 100px" @click="pickTicket" />
      </q-card-actions>
    </q-card>
  </q-dialog>

  </q-page>
</template>

<script setup>
import { ref,onMounted,onUnmounted } from 'vue'
import {saleStore} from 'src/stores/sales';
import {storeToRefs} from 'pinia';
import CartView from 'src/components/CartView.vue';
import CategorySidebar from 'src/components/pos/CategorySidebar.vue';
import Numpad from 'src/components/pos/Numpad.vue';
import PaymentPanel from 'src/components/pos/PaymentPanel.vue';
import ReturnPanel from 'src/components/pos/ReturnPanel.vue';
import { useRouter } from 'vue-router';
import { useQuasar } from 'quasar';
import { useConfigStore } from 'src/stores/config';
import { ItemService } from 'src/services/db';
import { useCheckoutStore } from 'src/stores/checkout';
import vatidcheck from 'src/utils/vatidcheck'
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
import log, { logger } from "src/utils/log";

const store = saleStore();
const configStore = useConfigStore();
const checkoutStore = useCheckoutStore();
const {cart,mode} = storeToRefs(store);

const baseHeight = ref('');
const categories = [
  { label: '飾品', upc: 'X001' },
  { label: '電材', upc: 'X002' },
  { label: '化工用品', upc: 'X003' },
  { label: '文具用品', upc: 'X004' },
  { label: '生活廚房', upc: 'X005' },
  { label: '五金用品', upc: 'X006' },
  { label: '清潔用品', upc: 'X007' }
];

const barcode = ref('')
const barcodeInput = ref(null)
const dialogInput = ref(null)
const input = ref('')
const isFetching = ref(false)

const carrier = ref(null)
const taxid = ref(null) // 注意不要跟 txid 搞混了
const txid = ref('')
const $router = useRouter();
const $q = useQuasar()
const carrierPop = ref(false)
const returnPOP = ref(false)
const returnItems = ref([])
var tkt = null;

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
  //     ip: configStore.prtcfg?.ticketip || '0,0,0,0', //window.prtcfg.ticketport*1 == 99999 ? window.btused : window.prtcfg.ticketip,
  //     port:configStore.prtcfg?.ticketport * 1 || 0,
  //     dataUrl: html
  //   }
    const buffer = [];
    const ip =  configStore.prtcfg?.ticketip || '0,0,0,0';
    const port = configStore.prtcfg?.ticketport * 1 || 0;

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
async function fetchProduct() {
  if (!barcode.value || isFetching.value) return
  isFetching.value = true
  try {
    const docSnap = await ItemService.get(barcode.value)
    if (!docSnap) {
      $q.notify({ type: 'negative', message: '查無此商品' })
    } else {
      store.addItem(docSnap, input.value ? input.value * 1 : 1)
      input.value = ''
    }
  } finally {
    isFetching.value = false
    barcode.value = ''
    focusBarcode()
  }
}

function setCarrier() {
  const isValid = /^\/[0-9A-Z.+-]{7}$/.test(carrier.value || '');
  if (isValid) {
    taxid.value = null
    carrierPop.value = false
    input.value = ''

  } else {
    $q.dialog({
      title: '載具格式錯誤',
      message: '載具必須為 8 碼，第一碼必須為「/」，其餘字元限數字、大寫英文字母及 + - .'
    })
    logger.warn("載具格式錯誤", { carrier: carrier.value });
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

function focusDialogInput() {
  setTimeout(() => {
    dialogInput.value?.focus()
  }, 100)
}

// 偵測點擊，若點在空白處自動拉回焦點到條碼
function onGlobalClick(e) {
  if (carrierPop.value || returnPOP.value) return;
  
  const target = e.target;
  // 檢查是否點擊在輸入框以外的地方
  if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
    focusBarcode();
  }
}

// 偵測鍵盤事件，若焦點跑掉自動拉回
function globalKeyListener () {
  if (document.activeElement.tagName !== 'INPUT' && !carrierPop.value && !returnPOP.value) {
    focusBarcode()
  }
}

// payobj is the payment object
async function settle(payobj = null) {
  await checkoutStore.settle({ payobj, taxid: taxid.value, carrier: carrier.value, q: $q });
  setTimeout(focusBarcode, 400);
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

function cardPay() {
  checkoutStore.cardPay({ taxid: taxid.value, carrier: carrier.value, q: $q });
}

function yoyoPay() {
  checkoutStore.yoyoPay({ amount: Number(input.value), taxid: taxid.value, carrier: carrier.value, q: $q });
  input.value = ''
}

function cardPayManual() {
  checkoutStore.cardPayManual({ amount: Number(input.value), taxid: taxid.value, carrier: carrier.value, q: $q });
  input.value = ''
}

function cashPay() {
  checkoutStore.cashPay({ amount: Number(input.value), taxid: taxid.value, carrier: carrier.value, q: $q });
  input.value = ''
}

function refund ()  {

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

  // 稍微延遲一點，確保所有對話框都關閉後再抓焦點
  setTimeout(focusBarcode, 500);
}

onMounted(() => {
  const h = window.innerHeight - 80;
  baseHeight.value = `height:${h}px;`
  
  // 啟動背景同步
  configStore.startItemsSync();
  
  focusBarcode();
  
  window.addEventListener('click', onGlobalClick);
  window.addEventListener('keydown', globalKeyListener);

  // 監聽 emitter ,結帳後就清空一切重來
  emitter.on('TXFINISH',e => {
    reset();
  })

})

onUnmounted(() => {
  window.removeEventListener('click', onGlobalClick);
  window.removeEventListener('keydown', globalKeyListener);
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

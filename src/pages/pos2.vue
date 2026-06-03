<template>
  <q-page class="handheld-pos column no-wrap">
    <!-- ========== Status Bar ========== -->
    <div class="status-bar row items-center no-wrap q-px-md q-py-xs">
      <div class="mode-badge rounded-borders text-bold text-white text-center q-px-sm q-py-xs"
        :class="mode === -1 ? 'bg-negative' : 'bg-primary'">
        {{ mode === -1 ? '退貨' : '銷售' }}
      </div>
      <div class="col text-right">
        <span class="total-label text-grey-7">合計</span>
        <span class="total-amount text-negative text-bold">${{ store.total }}</span>
      </div>
      <div v-if="taxid || carrier" class="badge-group row items-center no-wrap q-ml-sm">
        <q-badge v-if="taxid" color="blue-10" class="q-px-xs q-py-xs">統{{ taxid }}</q-badge>
        <q-badge v-if="carrier" color="blue-10" class="q-px-xs q-py-xs">載{{ carrier }}</q-badge>
        <q-btn flat round dense color="negative" icon="close" size="xs" @click="taxid=null;carrier=null" />
      </div>
    </div>

    <!-- ========== Cart Area ========== -->
    <div class="cart-area">
      <CartView ref="cartViewRef" @pricechange="pricechange" @qtychange="qtychange" @focus="focusBarcode" />
    </div>

    <!-- ========== Barcode Input ========== -->
    <div class="barcode-row row no-wrap items-center q-gutter-x-sm q-px-md q-py-xs">
      <q-input
        ref="barcodeInput"
        v-model="barcode"
        placeholder="掃描條碼"
        outlined dense
        class="col barcode-input"
        bg-color="white"
        @keyup.enter="fetchProduct"
      />
      <q-btn label="查詢" unelevated color="primary" class="action-btn" @click="lookup" />
    </div>

    <!-- ========== Numpad ========== -->
    <div class="numpad-area q-px-md q-py-xs">
      <Numpad :display="input" @append="appendInput" @clear="clearInput" @delete="deleteInput" />
    </div>

    <!-- ========== Payment & Action Grid (3x3) ========== -->
    <div class="action-grid q-px-md q-py-xs">
      <q-btn label="現金" class="pay-btn pay-cash" unelevated no-caps @click="cashPay" />
      <q-btn label="刷卡" class="pay-btn pay-card" unelevated no-caps @click="cardPay" />
      <q-btn label="悠遊卡" class="pay-btn pay-yoyo" unelevated no-caps @click="yoyoPay" />
      <q-btn label="補登" class="pay-btn pay-manual" unelevated no-caps @click="cardPayManual" />
      <q-btn label="載具" class="pay-btn pay-carrier" unelevated no-caps @click="carrierPop = true" />
      <q-btn label="統編" class="pay-btn pay-taxid" unelevated no-caps @click="setTaxid" />
      <q-btn label="折扣" class="pay-btn pay-discount" unelevated no-caps @click="ticketDiscount" />
      <q-btn label="清空" class="pay-btn pay-clear" unelevated no-caps @click="reset" />
      <q-btn label="退貨" class="pay-btn" unelevated no-caps
        :color="mode > 0 ? 'teal-9' : 'negative'" @click="toggleReturn" />
    </div>

    <!-- ========== Bottom Utility ========== -->
    <div class="utility-row row items-center justify-around q-py-sm">
      <q-btn flat round icon="settings" color="grey-8" size="sm" @click="$router.push('/config')" />
      <q-btn flat round icon="payments" color="green-8" size="sm" @click="cashDrawer(1)" />
    </div>

    <!-- ========== Carrier Dialog ========== -->
    <q-dialog v-model="carrierPop" persistent position="top" @show="focusDialogInput" @hide="focusBarcode">
      <q-card style="min-width: 320px; border-radius: 12px;">
        <q-card-section class="bg-primary text-white">
          <div class="text-h6">請掃碼載具條碼或手動輸入</div>
        </q-card-section>
        <q-card-section>
          <q-input ref="dialogInput" v-model="carrier" label="載具條碼" autofocus class="text-h5"
            @keyup.enter="setCarrier()" />
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="取消" color="grey-7" @click="carrierPop = false" />
          <q-btn label="確定" color="positive" class="pos-button"
            style="width: 100px; background-color: var(--pos-carrier-bg) !important;"
            @click="setCarrier()" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <!-- ========== Return Dialog ========== -->
    <q-dialog v-model="returnPOP" persistent position="top" @show="focusDialogInput" @hide="focusBarcode">
      <q-card style="min-width: 320px; border-radius: 12px;">
        <q-card-section class="bg-negative text-white">
          <div class="text-h6">請掃碼交易序號或手動輸入</div>
        </q-card-section>
        <q-card-section>
          <q-input ref="dialogInput" v-model="txid" label="交易序號" autofocus class="text-h5"
            @keyup.enter="pickTicket" />
        </q-card-section>
        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat label="取消" color="grey-7" @click="returnPOP = false; txid = ''" />
          <q-btn label="無單退" color="dark" class="pos-button" @click="openReturn" />
          <q-btn label="確定" color="positive" class="pos-button" style="width: 100px"
            @click="pickTicket" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { saleStore } from 'src/stores/sales';
import { storeToRefs } from 'pinia';
import CartView from 'src/components/CartView.vue';
import Numpad from 'src/components/pos/Numpad.vue';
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
const { cart, mode } = storeToRefs(store);

const barcode = ref('')
const barcodeInput = ref(null)
const dialogInput = ref(null)
const input = ref('')
const isFetching = ref(false)
const cartViewRef = ref(null)

const carrier = ref(null)
const taxid = ref(null)
const txid = ref('')
const $router = useRouter();
const $q = useQuasar()
const carrierPop = ref(false)
const returnPOP = ref(false)
const returnItems = ref([])
var tkt = null

function openReturn() {
  returnPOP.value = false;
  mode.value = -1;
}

function toggleReturn() {
  if (mode.value == 1) {
    returnPOP.value = true;
  } else {
    mode.value = 1;
  }
}

function onReturnItemClick(el) {
  const rtPrice = returnHandler.getReturnPrice(el);
  store.addItem({
    upc: el.sku,
    item: el.item,
    price: rtPrice,
    qty: el.qty,
    cost: 0
  }, el.qty)
}

async function pickTicket() {
  tkt = await fetchtkt(date.getDN(txid.value), txid.value);
  if (tkt == null) {
    $q.dialog({
      title: "獲取失敗",
      message: "無法找到這張訂單"
    })
    txid.value = ''
    mode.value = -1;
    returnPOP.value = false
    return;
  }

  txid.value = ''
  returnPOP.value = false
  mode.value = -1
  returnItems.value = tkt.orderContent.filter(item => item.category !== 'payment' && item.category !== 'discount');
  returnHandler.getBasePrice(tkt);
}

function cashDrawer(mode) {
  const buffer = [];
  const ip = configStore.prtcfg?.ticketip || '0,0,0,0';
  const port = configStore.prtcfg?.ticketport * 1 || 0;

  buffer.push(0x1B, 0x40);
  if (mode == 1) {
    buffer.push(0x1B, 0x70, 0x00, 0x19, 0xFA);
  } else {
    buffer.push(0x1B, 0x70, 0x01, 0x19, 0xFA);
  }
  if (window.NATIVE)
    window.NATIVE.doPrint(uint8ArrayToBase64(buffer), ip, port);
}

function qtychange(e) {
  if (input.value == '' || input.value * 1 == 0) return;
  store.qtychange(e.iid, input.value * 1);
  input.value = ''
  setTimeout(focusBarcode, 400);
}

function pricechange(e) {
  if (input.value == '') return;
  store.pricechange(e.iid, input.value * 1);
  input.value = ''
  setTimeout(focusBarcode, 400);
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
  setTimeout(focusBarcode, 400);
}

function setTaxid() {
  if (vatidcheck(input.value)) {
    carrier.value = null
    taxid.value = input.value
    input.value = ''
  } else {
    $q.notify({ type: 'negative', message: '統編輸入錯誤，請檢查！' })
  }
  focusBarcode()
}

function lookup() {
  if (input.value) {
    barcode.value = input.value;
    input.value = ''
    fetchProduct();
  } else if (barcode.value.trim() != '') {
    fetchProduct();
  }
  setTimeout(focusBarcode, 400);
}

function appendInput(n) {
  input.value += n
}

function deleteInput() {
  input.value = input.value.slice(0, -1)
}

function clearInput() {
  input.value = ''
  setTimeout(focusBarcode, 400);
}

function focusBarcode() {
  setTimeout(() => {
    barcodeInput.value?.focus()
  }, 100)
}

function focusDialogInput() {
  setTimeout(() => {
    dialogInput.value?.focus()
  }, 100)
}

function onGlobalClick(e) {
  if (carrierPop.value || returnPOP.value) return;
  const target = e.target;
  if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
    focusBarcode();
  }
}

function globalKeyListener() {
  if (document.activeElement.tagName !== 'INPUT' && !carrierPop.value && !returnPOP.value) {
    focusBarcode()
  }
}

async function settle(payobj = null) {
  await checkoutStore.settle({ payobj, taxid: taxid.value, carrier: carrier.value, q: $q });
  setTimeout(focusBarcode, 400);
}

function ticketDiscount() {
  if (input.value == '') return;
  const percent = input.value / 100;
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

function reset() {
  store.clearCart();
  input.value = ''
  carrier.value = ''
  taxid.value = ''
  mode.value = 1;
  returnItems.value = [];
  returnHandler.basePrice = 0;
  returnHandler.tktdiscount = 0;
  setTimeout(focusBarcode, 500);
}

onMounted(() => {
  configStore.startItemsSync();
  focusBarcode();
  window.addEventListener('click', onGlobalClick);
  window.addEventListener('keydown', globalKeyListener);

  emitter.on('TXFINISH', e => {
    reset();
  })
})

onUnmounted(() => {
  window.removeEventListener('click', onGlobalClick);
  window.removeEventListener('keydown', globalKeyListener);
  emitter.off('TXFINISH');
})
</script>

<style scoped>
.handheld-pos {
  height: calc(100vh - 50px);
  overflow: hidden;
  background: #f5f5f5;
}

/* ── Status Bar ── */
.status-bar {
  min-height: 44px;
  background: white;
  border-bottom: 1px solid #e0e0e0;
}
.mode-badge {
  font-size: 0.8rem;
  line-height: 1.4;
  min-width: 44px;
}
.total-label {
  font-size: 0.85rem;
  margin-right: 4px;
}
.total-amount {
  font-size: 1.5rem;
}
.badge-group {
  gap: 2px;
}
.badge-group .q-badge {
  font-size: 0.65rem;
}

/* ── Cart Area ── */
.cart-area {
  flex: 1;
  min-height: 80px;
  overflow: hidden;
  background: white;
  margin: 4px 8px;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

/* ── Barcode Row ── */
.barcode-row {
  min-height: 44px;
}
.barcode-input :deep(.q-field__control) {
  height: 38px;
}
.barcode-input :deep(.q-field__native) {
  font-size: 1rem;
}
.action-btn {
  height: 38px;
  min-width: 56px;
  font-size: 0.9rem;
  border-radius: 6px;
}

/* ── Numpad ── */
.numpad-area {
  min-height: 170px;
}
.numpad-area :deep(.q-btn) {
  font-size: 1.2rem !important;
  border-radius: 6px;
  min-height: 36px;
}

/* ── Payment & Action Grid ── */
.action-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 5px;
  padding-top: 2px;
  padding-bottom: 2px;
}
.pay-btn {
  height: 44px;
  border-radius: 8px;
  font-size: 0.95rem !important;
  font-weight: 700 !important;
  color: white !important;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.15);
}
.pay-cash { background: linear-gradient(135deg, #ffb74d, #ffa726) !important; }
.pay-card { background: linear-gradient(135deg, #81c784, #66bb6a) !important; }
.pay-yoyo { background: linear-gradient(135deg, #7986cb, #5c6bc0) !important; }
.pay-manual { background: linear-gradient(135deg, #4db6ac, #26a69a) !important; }
.pay-carrier { background: linear-gradient(135deg, #42a5f5, #1e88e5) !important; }
.pay-taxid { background: linear-gradient(135deg, #d4e157, #c0ca33) !important; color: #333 !important; text-shadow: none !important; }
.pay-discount { background: linear-gradient(135deg, #ef5350, #e53935) !important; }
.pay-clear { background: linear-gradient(135deg, #78909c, #546e7a) !important; }

/* ── Utility Row ── */
.utility-row {
  min-height: 36px;
  background: white;
  border-top: 1px solid #e0e0e0;
}
</style>

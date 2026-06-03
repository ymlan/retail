<template>
  <q-page padding>
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/pos')" />
      <q-toolbar-title>系統設定</q-toolbar-title>
    </q-toolbar>

    <div class="settings-grid">
      <q-btn
        v-for="item in settings"
        :key="item.label"
        :icon="item.icon"
        :label="item.label"
        class="setting-btn"
        flat
        rounded
        color="primary"
        @click="goTo(item.route)"
      />
    </div>
  </q-page>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { onMounted, ref } from 'vue'
import { saleStore } from 'src/stores/sales';
import { useConfigStore } from 'src/stores/config';

const sale = saleStore();
const configStore = useConfigStore();
const router = useRouter()
const $q = useQuasar();

const settings = [
  { label: '營收報表', icon: 'bar_chart', route: '/config/reports' },
  { label: '發票明細', icon: 'list_alt', route: '/config/invoice' },
  { label: '作廢記錄', icon: 'delete_sweep', route: '/config/voided' },
  { label: '密碼變更', icon: 'lock', route: '/config/changepassword' },
  { label: '進貨登錄', icon: 'local_shipping', route: '/config/receiving' },
  { label: '庫存盤點', icon: 'assignment', route: '/config/stockaudit' },
  { label: '退貨作業', icon: 'local_shipping', route: '/config/return' },
  { label: '盤點過帳', icon: 'assignment', route: '/config/processaudit' },
  { label: '退貨過帳', icon: 'local_shipping', route: '/config/processreturn' },
  { label: '打印設定', icon: 'print', route: '/config/prtcfg' },
  { label: '新品登錄', icon: 'rocket_launch', route: '/config/newproduct' },
  { label: '列印標籤', icon: 'sell', route: '/config/printlabel' },
  { label: '單品銷售', icon: 'local_shipping', route: '/config/itemsold' },
  { label: '單品變價', icon: 'price_change', route: '/config/priceadj' },
  { label: '清除快取', icon: 'cleaning_services', route: '/config/wipe' }
]

function goTo(route) {
  if (route === '/config/wipe') {
    $q.dialog({
      title: '確認清除快取',
      message: '這將會刪除此裝置上所有的本地快取數據並重新啟動，您需要重新登入。確定嗎？',
      cancel: true,
      persistent: true
    }).onOk(() => {
      configStore.wipeLocalData();
    });
  } else if (route === '/config/reset') {
    $q.dialog({
        title: '確認重置',
        message: '你確定要註銷全部未結帳的訂單？',
        cancel: true,
        persistent: true
      })
      .onOk(() => {
        $q.notify({ type: 'positive', message: '訂單已重置 ！' })
      })
  } else {
    router.push(route)
  }
}

onMounted(() => {
  console.log('Config page mounted')
})
</script>

<style scoped>
.settings-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 80px;
  gap: 18px;
  padding: 12px 0;
  max-width: 500px;
  margin: 0 auto;
  overflow-y: auto;
  height: 70vh;
}
.setting-btn {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-size: 1.2em;
  font-weight: 500;
  height: 100%;
  width: 100%;
  white-space: pre-line;
}
.setting-btn .q-btn__content {
  flex-direction: column;
}
</style>

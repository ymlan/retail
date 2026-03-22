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
        @click="goTo(item.route)"
        flat
        rounded
        color="primary"
      />
    </div>
  </q-page>
</template>

<script setup>
//import loadMenu from 'src/utils/loadMenu'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { onMounted, onUnmounted, ref } from 'vue'
import {saleStore} from 'src/stores/sales';
//import { jsx } from 'vue/jsx-runtime';

const sale = saleStore();
const router = useRouter()
const $q = useQuasar();
const back = ref('/pos'); // Default back route

const settings = [

  //{ label: '下載菜單', icon: 'cloud_download', route: '/config/menu-download' },

  { label: '營收報表', icon: 'bar_chart', route: '/config/reports' },
  { label: '下單明細', icon: 'list_alt', route: '/config/invoice' },
  { label: '作廢記錄', icon: 'delete_sweep', route: '/config/voided' },
  //{ label: '支付管理', icon: 'payment', route: '/config/payment' },
  //{ label: '藍牙列表', icon: 'bluetooth', route: '/config/btlist' },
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
  { label: '單品變價', icon: 'price_change', route: '/config/priceadj' }
  // { label: '接單開關', icon: 'toggle_on', route: '/config/onoff' },

]

function goTo(route) {
  if(route === '/config/menu-download') {
    // Special handling for menu download
    loadMenu().then(() => {
      // After loading menu, navigate to the menu download page
      $q.notify({
        type: 'positive',
        message: '菜單已成功下載！',
        position: 'top'
      });

    }).catch(error => {
      console.error('Failed to load menu:', error)
      // Optionally show an error message to the user
    });

  } else if(route === '/config/reset') {
    $q.dialog({
        title: '確認重置',
        message: '你確定要註銷全部為結帳的訂單？',
        cancel: true,      // 顯示 Cancel 按鈕
        persistent: true   // 點背景不會關閉
      })
      .onOk(() => {
        console.log('使用者按了 OK')
        // 這裡放 OK 的邏輯
        // myStore.setTktbox([]);
        // myStore.saveTktbox();
        $q.notify({ type: 'positive', message: '訂單已重置 ！' })
      })
  } else {
      // For other routes, just navigate
    router.push(route)
  }

}

onMounted(() => {
  // Load menu data when the component is mounted
  back.value = window.back;

})

// onUnmounted(() => {
//   // Clean up if necessary
//   emitter.off('menuUpdated') // Remove the event listener if it was added
// })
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

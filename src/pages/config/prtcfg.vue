<template>

  <q-page padding class="q-pa-md">

    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>打印設定</q-toolbar-title>
    </q-toolbar>

    <q-form @submit.prevent="onSave" class="q-gutter-md q-mt-md" style="max-width: 800px">

      <!-- 廚打 IP 和 Port -->
      <div class="row q-col-gutter-md q-mb-xs">
        <q-input filled v-model="form.kitchenip" label="明細印表機IP：" class="col-8" />
        <q-input filled v-model="form.kitchenport" label="Port：" type="number" class="col-4" />
      </div>

      <!-- USB & 藍牙提示文字 -->
      <div class="q-mb-md q-mb-xs">
        <div>{{ usbprinterNote }} {{ btprinterNote }}</div>
      </div>

      <!-- 小票 IP 和 Port -->
      <div class="row q-col-gutter-md q-mb-xs">
        <q-input filled v-model="form.ticketip" label="發票印表機IP：" class="col-7" />
        <q-input filled v-model="form.ticketport" label="Port：" type="number" class="col-5" />
      </div>

      <!-- 貼紙 IP 和 Port -->


      <!-- 小票列印選項 -->

      <!-- 廚單列印選項 -->


      <!-- 廚單列印份數 -->

      <!-- 其他選項 -->


      <!-- 儲存按鈕 -->
      <div class="q-mt-md ">
        <q-btn label="儲存" color="primary" type="submit" />
      </div>
    </q-form>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

const form = ref({
  kitchenip: '',
  kitchenport: '',
  ticketip: '',
  ticketport: '',
  labelip: '',
  labelport: '',
  PT0: 1,
  PT1: 0,
  PK0: 0,
  PK1: 0,
  kcopy: 1,
  LABEL: 0,
  cutmode: '0'
})

// 模擬 window._l[...] 的語系對應
const usbprinterNote = '使用本地 USB 印表機請輸入 VID:PID / Port: 0。'
const btprinterNote = '藍牙印表機請輸入 0.0.0.0 / Port: 99999。'

onMounted(() => {
  const saved = localStorage.getItem('prtcfg')
  if (saved) {
    Object.assign(form.value, JSON.parse(saved))
  }
})

function onSave() {
  localStorage.setItem('prtcfg', JSON.stringify(form.value))
  window.prtcfg = form.value;
  $q.notify({ message: '已儲存', type: 'positive',position: 'top' })
}
</script>

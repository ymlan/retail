<template>
  <q-page class="q-pa-md">
    <!-- 上方日期选择栏 -->
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>發票作廢</q-toolbar-title>
    </q-toolbar>
    <div class="row q-mb-md">
      <div class="col-12">
        <datebar @datepicked="handleDatePicked" />
      </div>
    </div>

    <!-- 下方发票列表 -->
    <div class="row">
      <div class="col-12">
        <invoice-list ref="invoiceListRef" />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import Datebar from 'src/components/datebar.vue'
import InvoiceList from 'src/components/invoice.vue'

// 获取发票列表组件的引用
const invoiceListRef = ref(null)

// 处理日期选择事件
const handleDatePicked = (dateRange) => {
  // 直接调用发票列表组件的查询方法
  if (invoiceListRef.value && invoiceListRef.value.doQuery) {
    invoiceListRef.value.doQuery(dateRange)
  }
}
</script>

<style scoped>
/* 可以根据需要添加样式 */
</style>
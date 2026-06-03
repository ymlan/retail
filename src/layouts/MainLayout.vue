<template>
  <q-layout view="lHh Lpr lFf">
    <q-header style="background-color: var(--pos-header-bg); color: white">
      <q-toolbar>
        <q-toolbar-title class="text-bold">
          {{storename}}
        </q-toolbar-title>
        <div class="text-h5 text-bold"> {{ time }}</div>
      </q-toolbar>
    </q-header>


    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>

import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useConfigStore } from 'src/stores/config'

const configStore = useConfigStore()
const time = ref('')
const storename = computed(() => configStore.storename || configStore.store || "超級小青蛙零售版")

// 格式化 HH:MM
function updateTime () {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  time.value = `${hh}:${mm}`
}

let timer = null

onMounted(() => {
  updateTime()
  timer = setInterval(updateTime, 1000 * 30) // 每 30 秒更新一次就夠
})

onBeforeUnmount(() => {
  clearInterval(timer)
})
</script>

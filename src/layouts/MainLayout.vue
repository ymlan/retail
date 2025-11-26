<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>

        <q-toolbar-title>
          超級小青蛙零售版
        </q-toolbar-title>
<!-- 版本改成時鐘 -->
        <div class="text-h5"> {{ time }}</div>
      </q-toolbar>
    </q-header>


    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>

import { ref, onMounted, onBeforeUnmount } from 'vue'

const time = ref('')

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

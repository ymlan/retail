<template>
  <q-dialog v-model="show">
    <q-card style="min-width: 320px; max-width: 90vw">
      <q-card-section class="bg-primary text-white">
        <div class="text-h6">授權密碼</div>
      </q-card-section>

      <q-card-section>
        <q-input
          v-model="password"
          label="授權密碼"
          type="password"
          filled
          dense
        />
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="取消" color="negative" @click="onCancel" />
        <q-btn flat label="授權" color="primary" @click="onAuthorize" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useQuasar } from 'quasar'

const props = defineProps({
  modelValue: Boolean,      // 控制顯示
  random4: String,          // 四碼驗證碼
  txid: [String, Number],     // 可選 ID
  carrier: Boolean,         // 是否為 carrier 模式
})

const emit = defineEmits(['update:modelValue', 'authorized'])

const show = ref(props.modelValue)
const password = ref('')
const $q = useQuasar();

// sync v-model
watch(() => props.modelValue, val => { show.value = val })
watch(show, val => { emit('update:modelValue', val) })

function onCancel() {
  show.value = false
}

function onAuthorize() {
  let pwd = password.value.trim()

  if (!pwd) {
    $q.notify({ type: 'negative', message: '請輸入授權密碼' })
    return
  }
  if(pwd == props.random4) {
    // 密碼正確
    show.value = false
    emit('authorized', {txid: props.id})
  } else {
    // 密碼錯誤
    $q.notify({ type: 'negative', message: '授權密碼錯誤' })
  }
}
</script>

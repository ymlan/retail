<template>
  <div class="q-pa-md q-gutter-md flex row items-center">
    <!-- Start Date Picker -->
    <q-input v-model="startDate" label="起始日期" outlined dense>
      <template v-slot:append>
        <q-icon name="event" @click="openStartDatePicker" />
      </template>
      <q-popup-proxy ref="startPicker">
        <q-date v-model="startDate" mask="YYYY-MM-DD" />
      </q-popup-proxy>
    </q-input>

    <!-- End Date Picker -->
    <q-input v-model="endDate" label="終止日起" outlined dense>
      <template v-slot:append>
        <q-icon name="event" @click="openEndDatePicker" />
      </template>
      <q-popup-proxy ref="endPicker">
        <q-date v-model="endDate" mask="YYYY-MM-DD" />
      </q-popup-proxy>
    </q-input>

    <!-- Submit Button -->
    <q-btn label="查詢" color="primary" @click="submitDates" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import date from "src/utils/date"

const startDate = ref('')
const endDate = ref('')
const startPicker = ref(null)
const endPicker = ref(null)

const emit = defineEmits(['datepicked'])

const openStartDatePicker = () => {
  startPicker.value.show()
}

const openEndDatePicker = () => {
  endPicker.value.show()
}

const submitDates = () => {
  if(startDate.value === '' || endDate.value === ''){
    alert("起迄日期都要選！ 這兩個日期可是同一天")
    return
  }

  const d1 = date.getDN((new Date(startDate.value)).getTime())
  const d2 = date.getDN((new Date(endDate.value).getTime()))
  if(d1 > d2) {
    alert("結束日期不能早於起始日期")
    return
  }

  emit("datepicked", { startD: d1, endD: d2 })
}

onMounted(() => {
  const d = new Date().toISOString().substr(0, 10)
  startDate.value = d
  endDate.value = d
})
</script>

<style scoped>
.q-input {
  flex: 1;
  margin-right: 10px;
}
.q-btn {
  width: 120px;
}
</style>
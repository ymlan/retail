<template>
  <q-page padding>
    <q-toolbar class="bg-grey-3 text-grey-9" style="height: 50px;">
      <q-btn flat round icon="arrow_back" @click="$router.push('/config')" />
      <q-toolbar-title>進貨登錄</q-toolbar-title>
    </q-toolbar>
    <div class="q-pa-md">
      <h4 class="q-mb-md">進貨登錄</h4>

      <!-- File Upload Section -->
      <q-card class="q-mb-md">
        <q-card-section>
          <div class="text-h6 q-mb-md">進貨單導入，按下載入檔案即可導入進貨單</div>

          <div class="row q-gutter-md items-center">
            <div class="col-auto">
              <q-file
                v-model="selectedFile"
                label="選一個進貨單 (.xlsx)"
                accept=".xlsx,.xls"
                outlined
                @update:model-value="onFileSelected"
                style="min-width: 250px"
              >
                <template v-slot:prepend>
                  <q-icon name="attach_file" />
                </template>
              </q-file>
            </div>

            <div class="col-auto">
              <q-btn
                color="primary"
                icon="upload"
                label="載入檔案"
                :disable="!selectedFile"
                @click="processExcelFile"
                :loading="isProcessing"
              />
            </div>
          </div>

          <div v-if="selectedFile" class="q-mt-sm text-caption text-grey-6">
            Selected: {{ selectedFile.name }}
          </div>
        </q-card-section>
      </q-card>

      <!-- Error Message -->
      <q-banner v-if="errorMessage" class="bg-negative text-white q-mb-md">
        <template v-slot:avatar>
          <q-icon name="error" />
        </template>
        {{ errorMessage }}
      </q-banner>

      <!-- Excel Content Display -->
      <q-card v-if="excelData.length > 0">
        <q-card-section>
          <div class="text-h6 q-mb-md">Excel Content</div>

          <div class="q-mb-md">
            <q-chip color="info" text-color="white" icon="info">
              {{ excelData.length }} rows loaded
            </q-chip>
            <q-chip v-if="headers.length > 0" color="secondary" text-color="white" icon="table_chart">
              {{ headers.length }} columns
            </q-chip>
          </div>

          <!-- Data Table -->
          <div class="table-container">
            <q-table
              :rows="excelData"
              :columns="tableColumns"
              row-key="index"
              :rows-per-page-options="[10, 25, 50, 100]"
              :pagination="{ rowsPerPage: 25 }"
              flat
              bordered
              class="excel-table"
            >
              <template v-slot:body-cell="props">
                <q-td :props="props">
                  <div class="cell-content">
                    {{ props.value }}
                  </div>
                </q-td>
              </template>
            </q-table>
          </div>
        </q-card-section>
      </q-card>

      <!-- Empty State -->
      <q-card v-else-if="!isProcessing && !errorMessage">
        <q-card-section class="text-center q-pa-xl">
          <q-icon name="table_chart" size="4rem" color="grey-5" class="q-mb-md" />
          <div class="text-h6 text-grey-6">No data loaded</div>
          <div class="text-caption text-grey-5">Upload an Excel file to view its content</div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import * as XLSX from 'xlsx'
import { useQuasar } from 'quasar'


import { doc, setDoc, collection,getDoc, updateDoc} from 'firebase/firestore'
import { firestore } from 'src/boot/firebase'


// Quasar composable
const $q = useQuasar()

// Reactive data
const selectedFile = ref(null)
const excelData = ref([])
const headers = ref([])
const isProcessing = ref(false)
const errorMessage = ref('')

// Computed properties
const tableColumns = computed(() => {
  if (headers.value.length === 0) return []

  return headers.value.map((header, index) => ({
    name: `col_${index}`,
    label: header || `Column ${index + 1}`,
    field: `col_${index}`,
    align: 'left',
    sortable: true
  }))
})

// Methods
const onFileSelected = (file) => {
  if (file) {
    // Reset previous data
    excelData.value = []
    headers.value = []
    errorMessage.value = ''

    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel' // .xls
    ]

    if (!validTypes.includes(file.type) && !file.name.match(/\.(xlsx|xls)$/i)) {
      errorMessage.value = 'Please select a valid Excel file (.xlsx or .xls)'
      selectedFile.value = null
      return
    }
  }
}

const updateInventory = async (docRef,obj) => {
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data()
    // 在這裡更新庫存量還有平均成本

    data.supplier = obj.supplier;
    const totalcost = data.inventory * data.cost + obj.inventory * obj.cost;
    data.cost = totalcost / (data.inventory + obj.inventory); // 更新平均成本
    data.inventory = data.inventory + obj.inventory; // 更新庫存量
    data.stock += obj.inventory; // 更新累進量
    //console.log("update 1");
    return updateDoc(docRef,data)
  } else {
    //console.log("set new 1");
    obj.stock = obj.inventory;
    const docRef = doc(window.firestore,`stocks/${window.store}/items/${obj.upc}`);
    return setDoc(docRef,obj);
  }
}

const processExcelFile = async () => {
  if (!selectedFile.value) {
    $q.notify({
      type: 'negative',
      message: '請選取一個檔案後，繼續操作 ！'
    })
    return
  }

  isProcessing.value = true
  errorMessage.value = ''

  try {
    const file = selectedFile.value
    const data = await readFileAsArrayBuffer(file)
    const workbook = XLSX.read(data, { type: 'array' })

    // Get the first worksheet
    const firstSheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[firstSheetName]

    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, {
      header: 1, // Use array format
      defval: '' // Default value for empty cells
    })

    if (jsonData.length === 0) {
      errorMessage.value = 'The Excel file appears to be empty'
      return
    }

    //console.log("測試資料：" + jsonData)
    // Extract headers (first row)
    headers.value = jsonData[0] || []

    // Extract data rows (skip header row)
    const dataRows = jsonData.slice(1)

    const colRef = collection(firestore,`stocks/${window.store}/items`)
    const writePromises = dataRows.map((row) => {
      const obj = {
        supplier: row[0],
        upc: row[1],
        item: row[2],
        stock: 0,
        sold:  0,
        inventory: row[5],
        cost: row[6],
        price: row[7]
      }

      if (!obj.upc) return null
      //console.log("receiving 229: ",obj);
      const docRef = doc(window.firestore,`stocks/${window.store}/items/${obj.upc}`)
     //return setDoc(docRef, obj, { merge: true })
     return updateInventory(docRef,obj);
    }).filter(Boolean)

    await Promise.all(writePromises)

    // Convert to table format
    excelData.value = dataRows.map((row, index) => {
      const rowData = { index: index + 1 }
      headers.value.forEach((header, colIndex) => {
        rowData[`col_${colIndex}`] = row[colIndex] || ''
      })
      return rowData
    })

    // $q.notify({
    //   type: 'positive',
    //   message: `Successfully loaded ${excelData.value.length} rows from Excel file`
    // })
  } catch (error) {
    console.error('Error processing Excel file:', error)
    errorMessage.value = `Error reading Excel file: ${error.message}`
    // $q.notify({
    //   type: 'negative',
    //   message: 'Failed to process Excel file'
    // })
  } finally {
    isProcessing.value = false
  }
}

const readFileAsArrayBuffer = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = (e) => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}
</script>

<style scoped>
.table-container {
  max-height: 600px;
  overflow: auto;
}

.excel-table {
  min-width: 100%;
}

.cell-content {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cell-content:hover {
  overflow: visible;
  white-space: normal;
  word-break: break-word;
}
</style>

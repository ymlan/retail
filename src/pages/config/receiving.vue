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
            <div class="col-12 col-md-3">
              <q-input
                v-model="supplierCode"
                label="Supplier"
                outlined
                dense
                placeholder="請輸入供應商代碼"
              />
            </div>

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

            <div class="col-auto">
              <q-btn
                color="positive"
                icon="inventory_2"
                label="更新庫存"
                :disable="excelData.length === 0 || isProcessing"
                @click="applyInventoryUpdates"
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
              row-key="__index"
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
const supplierCode = ref('')
// [{ key: 'upc', label: 'UPC' }, ...]
const headers = ref([])
const isProcessing = ref(false)
const errorMessage = ref('')
const parsedRows = ref([])

// Computed properties
const tableColumns = computed(() => {
  if (headers.value.length === 0) return []

  return headers.value.map((h, index) => ({
    name: h.key || `col_${index}`,
    label: h.label || `Column ${index + 1}`,
    field: h.key || `col_${index}`,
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

const updateInventory = async (docRef, obj) => {
  const docSnap = await getDoc(docRef)

  // row.stock 對應為此處的 obj.stock（本次進貨量）
  const incomingQty = obj.stock || 0

  if (docSnap.exists()) {
    const data = docSnap.data()

    const oldInventory = Number(data.inventory || 0)
    const oldCost = Number(data.cost || 0)

    // 平均成本計算：
    // newCost = (row.cost * row.stock + oldEffectiveInventory * old.cost) / (old.inventory + row.stock)
    // 若 old.inventory < 0，則在計算成本時視為 0，不使用負值
    const effectiveOldInventory = oldInventory > 0 ? oldInventory : 0
    const totalCost = obj.cost * incomingQty + effectiveOldInventory * oldCost
    const newInventory = oldInventory + incomingQty

    data.supplier = obj.supplier
    data.item = obj.item ?? data.item
    data.price = obj.price ?? data.price

    if (newInventory > 0) {
      data.cost = totalCost / newInventory
    }

    // 3. 新庫存 = old.inventory + row.stock
    data.inventory = newInventory

    // 1. 累積進貨量 stock += row.stock
    data.stock = (data.stock || 0) + incomingQty

    return updateDoc(docRef, data)
  } else {
    // 找不到舊資料，依照指定格式新增文件
    const newDoc = {
      supplier: obj.supplier,
      upc: obj.upc,
      item: obj.item,
      stock: incomingQty, // 累積進貨量 = 本次進貨量
      sold: 0,
      inventory: incomingQty, // 目前庫存 = 本次進貨量
      cost: obj.cost,
      price: obj.price
    }

    return setDoc(docRef, newDoc)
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

    // Convert to rows (array-of-arrays) so we can control header->key mapping.
    const aoa = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: ''
    })

    if (!aoa || aoa.length === 0) {
      errorMessage.value = 'The Excel file appears to be empty'
      return
    }

    const rawHeaderRow = (aoa[0] || []).map((v) => String(v ?? '').trim())
    if (rawHeaderRow.length === 0) {
      errorMessage.value = 'The Excel file header row is missing'
      return
    }

    const makeKey = (label, colIndex) => {
      const base = String(label ?? '').trim()
      const normalized = base
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^\w\u4e00-\u9fff]/g, '_')
        .replace(/^_+|_+$/g, '')
      return normalized || `col_${colIndex + 1}`
    }

    const seen = new Map()
    const headerMeta = rawHeaderRow.map((label, colIndex) => {
      const keyBase = makeKey(label, colIndex)
      const used = seen.get(keyBase) || 0
      seen.set(keyBase, used + 1)
      const key = used === 0 ? keyBase : `${keyBase}_${used + 1}`
      return { key, label: label || `Column ${colIndex + 1}` }
    })

    headers.value = headerMeta

    const dataRows = aoa.slice(1).filter((row) => Array.isArray(row) && row.some((c) => String(c ?? '').trim() !== ''))

    const dataObjects = dataRows.map((row) => {
      const obj = {}
      headerMeta.forEach((h, colIndex) => {
        obj[h.key] = row?.[colIndex] ?? ''
      })
      return obj
    })

    parsedRows.value = dataObjects
    excelData.value = dataObjects.map((obj, index) => ({ __index: index + 1, ...obj }))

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
    console.log(excelData.value)
  }
}

const applyInventoryUpdates = async () => {
  if (!supplierCode.value.trim()) {
    $q.notify({
      type: 'negative',
      message: '請輸入供應商代碼後再更新庫存。'
    })
    return
  }

  if (!excelData.value.length) {
    $q.notify({
      type: 'negative',
      message: '尚未載入任何進貨資料，請先載入 Excel 檔案。'
    })
    return
  }

  isProcessing.value = true
  try {
    const colRef = collection(firestore, `stocks/${window.store}/items`)
    void colRef

    const findKey = (candidates = []) => {
      const headerLabels = headers.value.map((h) => ({
        key: h.key,
        label: String(h.label || '').toLowerCase()
      }))
      const lcCandidates = candidates.map((c) => String(c).toLowerCase())
      for (const c of lcCandidates) {
        const hit = headerLabels.find((h) => h.label === c || h.key === c)
        if (hit) return hit.key
      }
      for (const c of lcCandidates) {
        const hit = headerLabels.find((h) => h.label.includes(c) || h.key.includes(c))
        if (hit) return hit.key
      }
      return null
    }

    const supplierKey = findKey(['supplier', '供應商', 'vendor'])
    const upcKey = findKey(['upc', 'barcode', '條碼', '條形碼'])
    const itemKey = findKey(['item', 'product', '品名', '商品'])
    const inventoryKey = findKey(['inventory', 'qty', 'quantity', '數量', '進貨量'])
    const costKey = findKey(['cost', '成本', '進價'])
    const priceKey = findKey(['price', '售價', '定價'])

    const num = (v) => {
      if (typeof v === 'number') return v
      const s = String(v ?? '').trim()
      if (!s) return 0
      const n = Number(s.replace(/,/g, ''))
      return Number.isFinite(n) ? n : 0
    }

    const writePromises = parsedRows.value
      .map((row) => {
        const supplier = supplierCode.value.trim() || (supplierKey ? row[supplierKey] : '')
        const upc = upcKey ? row[upcKey] : ''
        const item = itemKey ? row[itemKey] : ''
        const inventory = inventoryKey ? num(row['stock']) : 0
        const cost = costKey ? num(row[costKey]) : 0
        const price = priceKey ? num(row[priceKey]) : 0

        const obj = {
          supplier,
          upc,
          item,
          stock: row.stock,
          inventory,
          cost,
          price
        }

        if (!obj.upc) return null

        const docRef = doc(window.firestore, `stocks/${window.store}/items/${obj.upc}`)
        return updateInventory(docRef, obj)
      })
      .filter(Boolean)

    await Promise.all(writePromises)

    $q.notify({
      type: 'positive',
      message: '庫存已依 Excel 內容成功更新。'
    })
  } catch (error) {
    console.error('Error updating inventory:', error)
    $q.notify({
      type: 'negative',
      message: '更新庫存時發生錯誤，請稍後再試。'
    })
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

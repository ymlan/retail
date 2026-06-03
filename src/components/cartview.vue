<template>
  <div class="cartview-container column fit bg-white">
    <div v-if="cart.length === 0" class="column flex-center text-grey-4" style="height: 100%;">
      <q-icon name="shopping_cart" size="4rem" />
      <div class="text-h5 q-mt-sm">購物車為空</div>
      <div class="text-subtitle1">請掃描商品條碼開始交易</div>
    </div>
    <q-table
      v-else
      v-model:pagination="pagination"
      :rows="cart"
      :columns="columns"
      row-key="upc"
      flat
      dense
      hide-bottom
      virtual-scroll
      :rows-per-page-options="[0]"
      class="cart-table"
      header-class="bg-grey-2 text-grey-8 text-bold"
    >
      <template #header="props">
        <q-tr :props="props" class="bg-grey-1">
          <q-th
            v-for="col in props.cols"
            :key="col.name"
            :props="props"
            class="text-h6 text-bold"
            style="color: #666; height: 50px;"
          >
            {{ col.label }}
          </q-th>
        </q-tr>
      </template>

      <template #body="props">
        <q-tr :props="props" class="cart-row">
          <q-td
            key="item"
            :props="props"
            class="text-bold text-black"
            style="font-size: 1.4rem; white-space: normal;"
            @click="toggleMenu(props.row.iid)"
          >
            {{ props.row.item }}
            <div v-if="props.row.modifiers?.length > 0" class="text-subtitle2 text-red-10 text-bold">
              折扣: {{ props.row.modifiers[0].price }}
            </div>

            <q-menu v-model="showMenu[props.row.iid]" :no-parent-event="true">
              <div class="q-pa-md row q-col-gutter-sm" style="width: 320px;">
                <div v-for="d in [5,10,15,20,25,100,0]" :key="d" class="col-4">
                  <q-btn 
                    v-close-popup 
                    :label="d === 0 ? '還原' : (d === 100 ? '贈品' : (100-d) + '折')"
                    class="full-width pos-button"
                    style="background-color: var(--pos-button-primary);" 
                    @click="itemDiscount(d, props.row.iid)" 
                  />
                </div>
              </div>
            </q-menu>
          </q-td>

          <q-td key="qty" :props="props" class="text-bold text-black" style="font-size: 1.4rem;" @click="qtychange(props.row.iid)">
            {{ props.row.qty }}
          </q-td>

          <q-td key="price" :props="props" class="text-bold text-black" style="font-size: 1.4rem;" @click="pricechange(props.row.iid)">
            {{ props.row.price + (props.row.modifiers?.length > 0 ? props.row.modifiers[0].price : 0) }}
          </q-td>

          <q-td key="inventory" :props="props" class="text-bold text-grey-10" style="font-size: 1.2rem;">
            {{ props.row.inventory }}
          </q-td>

          <q-td key="delete" :props="props" class="text-right">
            <q-btn
              dense
              flat
              round
              color="negative"
              icon="cancel"
              @click="deleteItem(props.row.iid)"
            />
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { saleStore } from 'src/stores/sales'
import type { CartItem } from 'src/types/cart'

const emit = defineEmits(['pricechange', 'qtychange', 'focus'])
const store = saleStore()
const { cart } = storeToRefs(store)

const showMenu = ref<Record<string, boolean>>({})
const pagination = ref({ page: 1, rowsPerPage: 0, rowsNumber: 0 })

const columns = [
  { name: 'item', label: '品項', align: 'left', field: 'name', style: 'width: 45%' },
  { name: 'qty', label: '數量', align: 'right', field: 'qty', style: 'width: 10%' },
  { name: 'price', label: '價格', align: 'right', field: 'price', style: 'width: 20%' },
  { name: 'inventory', label: '庫存', align: 'right', field: 'inventory', style: 'width: 10%' },
  {
    name: 'delete',
    label: '',
    align: 'right',
    field: 'delete',
    style: 'width: 10%',
  }
]

function toggleMenu(iid: string) {
  const idx = cart.value.findIndex((item: CartItem) => item.iid === iid)
  if (idx !== -1 && cart.value[idx].category !== 'payment' && cart.value[idx].category !== 'discount') {
    showMenu.value[iid] = !showMenu.value[iid]
  }
}

function deleteItem(iid: string) {
  store.removeItem(iid)
  emit('focus', {})
}

function itemDiscount(percent: number, iid: string) {
  store.discount(percent, iid)
  emit('focus', {})
}

function pricechange(iid: string) {
  emit('pricechange', { iid })
}

function qtychange(iid: string) {
  emit('qtychange', { iid })
}
</script>

<style scoped>
.cartview-container {
  /* 填滿父層 */
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* 讓表格在固定高度內滾動，而非撐大 */
.cart-table {
  flex: 1;
  overflow-y: auto;
  height: 100%;
}
</style>

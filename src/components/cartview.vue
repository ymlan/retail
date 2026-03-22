<template>
  <div class="cartview-container column fit">
    <q-table
      :rows="cart"
      :columns="columns"
      row-key="upc"
      flat
      dense
      hide-bottom
      virtual-scroll
      v-model:pagination="pagination"
      :rows-per-page-options="[0]"
      class="cart-table"
    >
      <template v-slot:body="props">
        <q-tr>
          <q-td
            key="item"
            :props="props"
            style="font-size:1.2em;font-weight:bold;color:#f28f28;white-space: normal;"
            @click="store.toggleMenu(props.row.iid)"
          >
            {{ props.row.item }}
            <div style="font-size:0.7em;" v-if="props.row.modifiers?.length > 0">
              折扣: {{ props.row.modifiers[0].price }}
            </div>

            <q-menu v-model="showMenu[props.row.iid]" :no-parent-event="true">
              <div style="width:320px;height:320px">
                <div class="row">
                  <q-btn label="95折" size="lg" v-close-popup @click="itemDiscount(5, props.row.iid)" />
                  <q-btn label="9 折" size="lg" v-close-popup @click="itemDiscount(10, props.row.iid)" />
                  <q-btn label="85折" size="lg" v-close-popup @click="itemDiscount(15, props.row.iid)" />
                  <q-btn label="8 折" size="lg" v-close-popup @click="itemDiscount(20, props.row.iid)" />
                  <q-btn label="75折" size="lg" v-close-popup @click="itemDiscount(25, props.row.iid)" />
                  <q-btn label="贈品" size="lg" v-close-popup @click="itemDiscount(100, props.row.iid)" />
                  <q-btn label="還原" size="lg" v-close-popup @click="itemDiscount(0, props.row.iid)" />
                </div>
              </div>
            </q-menu>
          </q-td>

          <q-td key="qty" :props="props" style="font-size:1.2em;font-weight:bold;color:#f28f28" @click="qtychange(props.row.iid)">
            {{ props.row.qty }}
          </q-td>

          <q-td key="price" :props="props" style="font-size:1.2em;font-weight:bold;color:#f28f28" @click="pricechange(props.row.iid)">
            {{ props.row.price + (props.row.modifiers?.length > 0 ? props.row.modifiers[0].price : 0) }}
          </q-td>

          <q-td key="inventory" :props="props" style="font-size:1.2em;font-weight:bold;color:#f28f28">
            {{ props.row.inventory }}
          </q-td>

          <q-td key="delete" :props="props" class="text-right">
            <q-btn
              dense
              flat
              round
              color="negative"
              icon="close"
              @click="deleteItem(props.row.iid)"

            />
          </q-td>
        </q-tr>
      </template>
    </q-table>
  </div>
</template>

<script setup>
import {storeToRefs} from 'pinia';
import {ref} from 'vue';
import {saleStore} from 'src/stores/sales';

const emit = defineEmits(['pricechange','qtychange','focus'])
const store = saleStore();
const {cart,showMenu} = storeToRefs(store);

// 記得要 import store 相關的東西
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
      ];

//const showMenu = ref({}); // 操作 store 裡面的值也可以
      // 折扣的
      // 這段的操作要透過 store , 先暫時放著

  // function toggleMenu(iid) {
  //     let idx = this.cart.findIndex(item =>item.iid == iid);
  //     if(this.cart[idx].category != 'payment' && this.cart[idx].category != 'discount')
  //       this.showMenu[iid] = !this.showMenu[iid];

  // }

  function deleteItem(iid){
      store.removeItem(iid)
      emit("focus",{})
  }

  function itemDiscount(percent,iid) {
      store.discount(percent,iid);
      emit("focus",{});
  }
  function pricechange(iid) {
    emit("pricechange",{iid:iid})
  }

  function qtychange(iid) {
    emit("qtychange",{iid:iid});
  }


//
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

import { defineStore, acceptHMRUpdate } from 'pinia'
import makeid from 'src/utils/makeid';

export const saleStore = defineStore('saleStore', {
  state: () => ({
    cart: [],
    showMenu: {},
    mode:1 // mode = 1 售貨 mode = -1 退貨
  }),
  getters: {
    total: (state) => {
      return state.cart.reduce((sum, item) => {
        const itemTotal = item.price  + (item.modifiers?.reduce((mSum, mod) => mSum + mod.price , 0) || 0);
        return sum + itemTotal;
      }, 0);
    },
    saleAmt: (state) => {
      return state.cart.filter(o => o.category != 'payment' ).reduce((sum,item) => {
        return sum + item.price + (item.modifiers?.reduce((mSum, mod) => mSum + mod.price , 0) || 0)
      },0);
    }
  },
  actions: {

    qtychange(iid,qty) {
      const idx = this.cart.findIndex(o => o.iid == iid)
      const oldqty = this.cart[idx].qty;
      const unitprice = this.cart[idx].price / oldqty;
      this.cart[idx].qty = qty;
      this.cart[idx].price = qty * unitprice;
      if("modifiers" in this.cart[idx]) delete this.cart[idx].modifiers;
    },

    pricechange(iid,price) {
      const idx = this.cart.findIndex(o => o.iid == iid)
      this.cart[idx].price = price * this.cart[idx].qty;
      if("modifiers" in this.cart[idx]) delete this.cart[idx].modifiers;
    },
    addItem(item,theQty = 1) {
      //this.cart.push(item);
      // 有全單折扣時候，刪除舊的折扣
      //
      // const oldDisc = this.cart.findIndex(o => o.category == "discount");
      // if(oldDisc != -1) this.cart.splice(oldDisc,1);
      console.log(item)
      const iid = makeid();
      const idx = this.cart.findIndex(o => o.sku == item.upc);
      if(idx != -1 && !("modifiers" in this.cart[idx])) {
        this.cart[idx].qty += theQty * this.mode;
        this.cart[idx].price += item.price * this.mode;
      } else {
        this.showMenu[iid] = false;

        this.cart.unshift({item:`${item.item}`,qty:theQty * this.mode,price:item.price * theQty * this.mode,
          iid:iid,sku:item.upc,cost:item.cost,category:item.category || "general",supplier:item.supplier || 'Unknown',inventory: item.inventory || ''});
      }
    },
    removeItem(iid){
      const idx = this.cart.findIndex(itm => itm.iid == iid);
      if(idx != -1){
        this.cart.splice(idx,1);
      }
    },
discount(rate,iid) {

      const itemid = makeid(6);
      let idx = this.cart.findIndex(i => i.iid == iid);
      if(rate == 0){
        delete this.cart[idx].modifiers;
        return;
      }
      let amt = Math.floor(this.cart[idx].price * rate/100 + 0.5);
      let discObj = {
        category: "discount",
        sku: "disc1",
        price:amt * -1 ,
        qty: 1,
        item:"折扣",
        iid: itemid
      }
      this.cart[idx].modifiers = [discObj];
      // if(this.cart[idx+1] && this.cart[idx+1].category === 'discount'){
      //   alert("單品只能折扣一回");
      // } else {
      //   console.log(discObj);
      //   this.cart.splice(idx+1,0,discObj);
      // }

  },
    clearCart() {
      this.cart = [];
    },

    toggleMenu(iid) {
      let idx = this.cart.findIndex(item =>item.iid == iid);
      if(this.cart[idx].category != 'payment' && this.cart[idx].category != 'discount')
        this.showMenu[iid] = !this.showMenu[iid];
    }

  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(saleStore, import.meta.hot))
}

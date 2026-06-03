import { defineStore, acceptHMRUpdate } from 'pinia'
import makeid from 'src/utils/makeid'
import type { CartItem, DiscountModifier } from 'src/types/cart'

/** Pure function: create a discount modifier for a cart item */
export function createDiscountModifier(price: number, rate: number): DiscountModifier | null {
  if (rate === 0) return null
  const amt = Math.floor(price * rate / 100 + 0.5)
  return {
    category: 'discount',
    sku: 'disc1',
    price: amt * -1,
    qty: 1,
    item: '折扣',
    iid: makeid(6)
  }
}

export interface SaleState {
  cart: CartItem[]
  mode: number
  lastTicket: unknown | null
  transactionStatus: 'idle' | 'processing' | 'finished' | 'error'
}

export const saleStore = defineStore('saleStore', {
  state: (): SaleState => ({
    cart: [],
    mode: 1, // mode = 1 售貨 mode = -1 退貨
    lastTicket: null,
    transactionStatus: 'idle',
  }),
  getters: {
    total: (state) => {
      return state.cart.reduce((sum, item) => {
        const itemTotal = item.price + (item.modifiers?.reduce((mSum, mod) => mSum + mod.price, 0) || 0)
        return sum + itemTotal
      }, 0)
    },
    saleAmt: (state) => {
      return state.cart.filter((o) => o.category !== 'payment').reduce((sum, item) => {
        return sum + item.price + (item.modifiers?.reduce((mSum, mod) => mSum + mod.price, 0) || 0)
      }, 0)
    }
  },
  actions: {
    setLastTicket(ticket: unknown) {
      this.lastTicket = ticket
    },
    setTransactionStatus(status: 'idle' | 'processing' | 'finished' | 'error') {
      this.transactionStatus = status
    },

    qtychange(iid: string, qty: number) {
      const idx = this.cart.findIndex((o) => o.iid === iid)
      if (idx === -1) return
      const oldqty = this.cart[idx].qty
      const unitprice = this.cart[idx].price / oldqty
      this.cart[idx].qty = qty * this.mode
      this.cart[idx].price = qty * unitprice * this.mode
      delete this.cart[idx].modifiers
    },

    pricechange(iid: string, price: number) {
      const idx = this.cart.findIndex((o) => o.iid === iid)
      if (idx === -1) return
      this.cart[idx].price = price * this.cart[idx].qty
      delete this.cart[idx].modifiers
    },

    addItem(item: { upc: string; item: string; price: number; cost: number; category?: string; supplier?: string; inventory?: string | number }, theQty = 1) {
      const iid = makeid()
      const idx = this.cart.findIndex((o) => o.sku === item.upc)
      if (idx !== -1 && !('modifiers' in this.cart[idx])) {
        this.cart[idx].qty += theQty * this.mode
        this.cart[idx].price = item.price * this.cart[idx].qty
      } else {
        this.cart.unshift({
          item: item.item,
          qty: theQty * this.mode,
          price: item.price * theQty * this.mode,
          iid,
          sku: item.upc,
          cost: item.cost,
          category: item.category || 'general',
          supplier: item.supplier || 'Unknown',
          inventory: item.inventory ?? '',
        })
      }
    },

    /** Add multiple items at once */
    addItems(items: Array<{ upc: string; item: string; price: number; cost: number; category?: string; supplier?: string; inventory?: string | number }>) {
      for (const item of items) {
        this.addItem(item)
      }
    },

    removeItem(iid: string) {
      const idx = this.cart.findIndex((itm) => itm.iid === iid)
      if (idx !== -1) {
        this.cart.splice(idx, 1)
      }
    },

    discount(rate: number, iid: string) {
      const idx = this.cart.findIndex((i) => i.iid === iid)
      if (idx === -1) return
      const modifier = createDiscountModifier(this.cart[idx].price, rate)
      this.cart[idx].modifiers = modifier ? [modifier] : undefined
    },

    clearCart() {
      this.cart = []
    },
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(saleStore, import.meta.hot))
}

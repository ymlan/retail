import { defineStore } from 'pinia'
import { saleStore } from './sales'
import { SettlementService } from 'src/services/SettlementService'
import type { SettlementParams } from 'src/services/SettlementService'

export type CheckoutStep = 'idle' | 'settling' | 'completed' | 'error'

export interface CheckoutState {
  processing: boolean
  currentStep: CheckoutStep
  lastError: string | null
}

export const useCheckoutStore = defineStore('checkout', {
  state: (): CheckoutState => ({
    processing: false,
    currentStep: 'idle',
    lastError: null,
  }),

  actions: {
    async settle(params: SettlementParams) {
      if (this.processing) return
      this.processing = true
      this.currentStep = 'settling'
      this.lastError = null

      try {
        const result = await SettlementService.settle(params)
        if (result.success) {
          this.currentStep = 'completed'
        } else {
          this.currentStep = 'error'
          this.lastError = result.error || 'Unknown error'
        }
        return result
      } catch (error) {
        this.currentStep = 'error'
        this.lastError = String(error)
        console.error('Settlement error:', error)
      } finally {
        setTimeout(() => {
          this.processing = false
        }, 800)
      }
    },

    async cashPay({ amount, taxid, carrier, q }: {
      amount: number
      taxid?: string
      carrier?: string
      q?: SettlementParams['q']
    }) {
      if (amount === 0) return
      const payobj = SettlementService.createCashPayment(amount)
      await this.settle({ payobj, taxid, carrier, q })
    },

    async cardPay({ taxid, carrier, q }: {
      taxid?: string
      carrier?: string
      q?: SettlementParams['q']
    }) {
      const store = saleStore()
      const payobj = SettlementService.createCardPayment(store.saleAmt)

      console.log('呼叫實體刷卡')
      if ((window as any).NATIVE) {
        const resp = (window as any).NATIVE.tapcard(store.saleAmt, 1)
        const payResult = JSON.parse(resp)
        if (payResult.resp === '0000') {
          await this.settle({ payobj, taxid, carrier, q })
        } else {
          q?.notify?.({ type: 'negative', message: '刷卡失敗，請重新操作' })
        }
      } else {
        console.warn('NATIVE bridge not available')
      }
    },

    async cardPayManual({ amount, taxid, carrier, q }: {
      amount: number
      taxid?: string
      carrier?: string
      q?: SettlementParams['q']
    }) {
      if (amount === 0) return
      const payobj = SettlementService.createCardPayment(amount)
      await this.settle({ payobj, taxid, carrier, q })
    },

    async yoyoPay({ amount, taxid, carrier, q }: {
      amount: number
      taxid?: string
      carrier?: string
      q?: SettlementParams['q']
    }) {
      if (amount === 0) return
      const payobj = SettlementService.createYoYoPayment(amount)
      await this.settle({ payobj, taxid, carrier, q })
    },
  },
})

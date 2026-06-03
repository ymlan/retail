import seq from './seq'
import date from './date'
import { saleStore } from 'src/stores/sales';
import { storeToRefs } from 'pinia';

const store = saleStore();
const {cart} = storeToRefs(store);


export default async function maketicket() {

      const sequence = await seq()
      const txid = (new Date()).getTime()
      console.log("maketicket", cart.value);
      const ticket = {
          seq: sequence,
          orderContent : JSON.parse(JSON.stringify(cart.value)),
          txid: txid,
          saleAmt: store.saleAmt, // 這個要扣掉 payment， 這時候 payobj 已經塞進來
          d: date.getDN(),
          h: date.getHours(),
          //staff: window.user || "超級小青蛙",
          status: 0,
          ts1: txid,

        }


  return ticket;

}

import seq from './seq'
import date from './date'
import { saleStore } from 'src/stores/sales';
import { storeToRefs } from 'pinia';

const store = saleStore();
let {cart} = storeToRefs(store);


export default async function maketicket() {

      let sequence = await seq()
      let txid = (new Date()).getTime()
      console.log("maketicket", cart.value);
      let ticket = {
          seq: sequence,
          orderContent : [...cart.value],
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

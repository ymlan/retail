import axios from "axios"
import voidInvoicego from "./void-invoicego";
import reverseTicket from "./reverseticket";
import emitter from "src/utils/eventbus";
const headers = {
      'Content-Type': 'application/json'
}
let linepay = {
  async pay( amt,paycode, cb) {
    //try {

    const postobj = {
      channelId: window.linepay.channelid,
      channelSecret: window.linepay.channelsecret,
      isSandbox: false,
      orderId: tkt.txid,
      oneTimeKey: paycode,
      amount: amt, //tkt.saleAmt,
      currency: 'TWD',
      productName: '小青蛙發票機商品',
    };

    // console.log('linepay postobj:', JSON.stringify(postobj, null, 2));
    // console.log('linepay headers:', JSON.stringify(headers, null, 2));
    // 因為擋國外 IP， 只好放到底層 java
    const resp = window.NATIVE.proxypost('https://linepay.frogpos.app/pay', JSON.stringify(postobj), JSON.stringify(headers));
    const payresult = JSON.parse(resp);
    if(payresult.data.returnCode === "0000") {
                let tbs = {};
                tbs.price = amt * -1;
                //tbs.orderid = tkt.txid;
                //tbs.pgid = tkt.txid;
                tbs.qty = 1;
                //ticket.pgid = tbs.pgid;
                //window.paymethod = "SCAN";
                tbs.category = "payment";
                tbs.sku = 'P04';
                tbs.item = 'Line Pay';
                // tkt.orderContent.unshift(tbs);
                // tkt.pgtype = "LINEPAY";
                //window.ticket = ticket;
                cb(tbs);
    } else {
      console.error('linepay error:', payresult.data.returnMessage);
      window.locals.emitter.emit("ALERT",{message:"付款失敗："+ resp});
    }
  },

  async refund(tkt,$q,cb=null) {
      try {
      const postobj = {
        channelId: window.linepay.channelid,
        channelSecret: window.linepay.channelsecret,
        isSandbox: false,
        orderId:tkt.txid,
        amount: tkt.saleAmt
      }
      const resp = window.NATIVE.proxypost('https://linepay.frogpos.app/refund', JSON.stringify(postobj), JSON.stringify(headers));
      console.log("refund response:",resp);
      const result = JSON.parse(resp);
      if(result.data.returnCode === "0000") {
        //if(cb) cb(tkt)
        $q.notify({ type: 'positive', message: '退款成功',position: 'top'  })

        if("invoice" in tkt) {
      // 如果有電子發票，先作廢發票
         await voidInvoicego(tkt);
        } else {
          // 沒有電子發票，直接作廢交易
          await reverseTicket(tkt);
        }
        if(cb)cb();
      }
    } catch {
              //emitter.emit("ALERT",{message:"退款失敗："+ resp});
                $q.notify({ type: 'negative', message: '退款失敗',position: 'top'  })
    }
  }
} // end of line pay

export {linepay as default}

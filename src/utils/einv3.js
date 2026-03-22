 // this is the file for new Invoice service provider

import axios from "axios";
import printer from "src/utils/printer";
import txFinish from "src/utils/txfinish";
import eInv3Hash from "src/utils/einv3hash";
import log from "src/utils/log";
// import webusb from "src/utils/webusb";
// import html2png from "src/utils/html2png";
// import base64ToEscPos from "src/utils/img2pos"
// import resizeBase64ImageToWidth from "src/utils/resizejpg"
//export default function cropBase64JpegAsync(base64Jpeg, y1, y2) {
import cropBase64JpegAsync from "src/utils/cropjpg";
import emitter from './eventbus';

const url0 = 'https://webtest.einvoice.com.tw/einv/openInvoice';
const url02 = 'https://webtest.einvoice.com.tw/einv/getInvoiceB2CPDF';

const url1 = 'https://web.einvoice.com.tw/einv/openInvoice';
const url12 = 'https://web.einvoice.com.tw/einv//getInvoiceB2CPDF';
var $q= null;

const createDateTime = () => {
    const t = new Date();
    const y = t.getFullYear();
    var m = t.getMonth() + 1;
    if(m < 10) m = '0' + m;
    var d = t.getDate();
    if(d < 10) d = '0' + d;
    var h = t.getHours();
    if(h < 10) h = '0' + h;
    var mm = t.getMinutes();
    if(mm < 10) mm = '0' + mm;
    var s = t.getSeconds();
    if(s < 10) s = '0' + s;

    return `${y}${m}${d}${h}${mm}${s}` ;
}

// global variable

var invTicket;
var totalAmt;
//


async function getPDF(invoice) {
  // use config for invoice after testing
  // console.log("print invoice");
    const ts = createDateTime();

    var pdfObj = {
      "companyID": window.fanyu.taxid,
      "userID": window.fanyu.uid,
      "auth": btoa(window.fanyu.pwd),
      "createDateTime": ts,
      "signatureValue": eInv3Hash(window.fanyu.key,ts),
      "reqData": {
        "invNo": invoice.invNo,
        "invDate": invoice.invDate,
        "ranNo": invoice.randomNumber,
        "sellerID": window.fanyu.taxid,
        "rtnType": "JPG"
        }
    }
    const cut = (window.ticket.taxid) ? 0 : 1;
    const native = (window.NATIVE) ? 1 : 0;
    //console.log("einv3: 62",pdfObj);
    if(!window.NATIVE) {
      //
      axios.post('https://proxypost-7x43tb24ya-df.a.run.app/proxypost',{native:native,cut:cut,url: (window.fanyu.real) ? url12: url02,postobj:JSON.stringify(pdfObj)})
      .then(async resp => {
//console.log("118",resp.data.respData.b2c_PDF);
       const jpgStr = await cropBase64JpegAsync(resp.data.respData.b2c_PDF,cut);
       const invimg = `<img src="${jpgStr}" style="width:110%;margin-left:auto;margin-right:auto"></img>`;

       await printer.printInvoice2(invimg,invTicket.txid);
       txFinish(invTicket);
        }).catch (e => {
          console.log(e);
          console.log("Invoice PDF failed:" + e.message);
        })
          //
    } else {
      const headers = { "Content-type" :  "application/json"};
      const url = (window.fanyu.real) ? url12:url02 ;
      const postobj = JSON.stringify(pdfObj);
      const result = window.NATIVE.proxypost(url,postobj,JSON.stringify(headers));
      const resObj = JSON.parse(result);
      console.log("resObj pdf image",resObj);
      const jpgStr = await cropBase64JpegAsync(resObj.respData.b2c_PDF,cut );
      const invimg = `<img src="${jpgStr}" style="width:110%;margin-left:auto;margin-right:auto"></img>`;

      printer.printInvoice2(invimg,invTicket.txid);
      txFinish(invTicket);

    }


}

///////////////
function issueInvoice() {
// 準備 發票內容

var total = 0;
var seq = 1;

var payitem;

var invContent = [...invTicket.orderContent];
var invDetail = [];

let forinv = []; // 計入發票的

invContent.forEach(o => {

  //if((o.price > 0 && o.sku != "change") || o.category == 'discount' ){
  if(o.category != 'payment'){
    const realprice = o.price + (("modifiers" in o) ? o.modifiers[0].price : 0)
    const realunitprice = Number((realprice / o.qty).toFixed(4));
    invDetail.push({
                   // "description": "產品一",
            "quantity": o.qty || 1,
             "unit": "份",
             "unitprice": realunitprice, //o.price * 1 + (o.modifiers?[0].price || 0),
             "amount": realprice,
             "sequenceNumber": seq,
             "description": o.item || '一般商品'
            // "remark": ""
    });
    total += Math.floor(realunitprice * o.qty + 0.5);
    seq++;
  }

});


invTicket.invamount = total;
//

// 退貨後金額小於 0 不出發票
if(total <= 0){
  printer.printTicket(invTicket,invTicket.txid);
  txFinish(invTicket);
  return;
}

  const ts = createDateTime();

    var reqObj = {
        "companyID": window.fanyu.taxid,
        "userID": window.fanyu.uid,
        "auth": btoa(window.fanyu.pwd),
        "createDateTime": ts,
        "signatureValue": eInv3Hash(window.fanyu.key,ts),
        "reqData": {
            "orderID": ""+invTicket.txid , //"20190819A0008",
            "process_type": "C",
            "sellerID":  window.fanyu.taxid, // "90885678",
            "buyerID": invTicket.taxid ? invTicket.taxid : "00000000",
            "buyerName":  invTicket.taxid ? invTicket.taxid :"0000000000",
            "buyerAddress": "", // 沒有用到的也留着
            "mainRemark": "",
            "invoiceType": "07",
            "donateMark": "0",
            //載具
            "carrierType": invTicket.carrier ? "3J0002" : "",
            "carrierID1":  invTicket.carrier ? invTicket.carrier : "",
            "carrierID2":  invTicket.carrier ? invTicket.carrier : "",
            //有沒有印
            "printMark":  invTicket.carrier ? "N" : "Y",
            "npoban": "",
            "salesAmount":  invTicket.taxid ?  Math.floor(total/1.05 + 0.5) : total, // 銷售額
            "freetaxSalesamount": "0",
            "zerotaxSalesamount": "0",
            "taxType": "1",
            "taxrate": "0.05",
            "taxAmount": invTicket.taxid ? total - Math.floor(total/1.05 + 0.5): 0,  // 稅額
            "totalAmount": total, // 3068, // 發票金額
            "notifyEmail": "",
            "customsClearanceMark": "",
            "Details":  invDetail
         }
    }

   if(!window.NATIVE) {
//
console.log("issue invoice");
        // axios.post('https://ipc.frogpos.app/proxypost',{url:(window.fanyu.real) ? url1:url0,postobj:JSON.stringify(reqObj)})
        axios.post('https://proxypost-7x43tb24ya-df.a.run.app/proxypost',{url:(window.fanyu.real) ? url1:url0,postobj:JSON.stringify(reqObj)})
        //axios.post('https://proxypost2-475188947026.asia-east1.run.app',{url:(window.fanyu.real) ? url1:url0,postobj:JSON.stringify(reqObj)})

        .then(async resp => {

        console.log("step1",resp.data);
        if(resp.data.statusCode == '0'){
          window.ticket.invoice = resp.data.respData;
          invTicket.invoice = resp.data.respData;
          invTicket.invoice.source = "einv3";
          window.ticket = invTicket;
          if(!invTicket.carrier)
              getPDF(resp.data.respData);
          else {
            alert("發票開立成功,存入載具");
            await printer.printTicket(invTicket,invTicket.txid);
            txFinish(invTicket);
          }
        } else {
          alert("回傳訊息：" + resp.data.statusDesc);
        }

      }).catch (e => {
      console.log("Invoice issue failed:" + e.message);
      })

//
   } else {
      const headers = { "Content-type" :  "application/json"};
      const url = (window.fanyu.real) ? url1:url0 ;
      const postobj = JSON.stringify(reqObj)
      //console.log("eInv3, berfore proxypost",)
      const result = window.NATIVE.proxypost(url,postobj,JSON.stringify(headers));
      console.log("eInv3: result",result);
      const resObj = JSON.parse(result);
      console.log("eInv3:207,", resObj)
      if(resObj.statusCode == '0'){
        window.ticket.invoice = resObj.respData;
        invTicket.invoice = resObj.respData;
        invTicket.invoice.source = "einv3";
        window.ticket = invTicket;
        if(!invTicket.carrier)
          getPDF(resObj.respData);
        else {
          alert("發票開立成功,存入載具");
          (async () => { await printer.printTicket(invTicket,invTicket.txid);})()
          txFinish(invTicket);
        }

      } else {
        alert("回傳訊息：" + resObj.statusDesc);
        log({
          type: "einv3",
          message: "回傳訊息：" + resObj.statusDesc,
          ticket: invTicket
        });
        //emitter.emit('INVERROR',{msg:resObj.statusDesc});
        txFinish(invTicket);
      }

   }

}


///////////////
 export default function eInv3(ticket,q = null) {

  //
// 如果免用發票，就直接 txfinish
  //抓發票設定
  $q = q;
  if(!window.fanyu) {
    // window.locals.emitter.emit("FINISH");
    // alert("發票設定錯誤");
    $q.dialog({
      title: '發生錯誤',
      message: '發票設定錯誤'
    });

  } else {
    invTicket = ticket; // {...ticket};
    //console.log("einv3:197",ticket);
    issueInvoice();
  }

// cut here

 }

 // LanXing
 //This project uses AndroidX dependencies, but the 'android.useAndroidX' property is not enabled. Set this property to true in the gradle.properties file and retry.
//The following AndroidX dependencies are detected: androidx.annotation:annotation:1.0.0

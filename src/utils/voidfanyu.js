import eInv3Hash from "src/utils/einv3hash";
import axios from "axios";
import date from 'src/utils/date'
import reverseTicket from "./reversetkt";
//import { setDoc, doc, getDoc,updateDoc } from 'firebase/firestore';


// function updateStatus(tkt) {
//   const dn = tkt.d; //date.getDN(tkt.txid);
//   const tRef = doc(window.firestore,`tickets/${window.store}/D${dn}/TX${tkt.txid}`);
//   try {
//     return updateDoc(tRef,{status:-1});
//   } catch (e){
//     console.log("updateStatus:",e);
//   }

// }

export default function voidFanyu(theTkt,cb = null,$q=null) {

  const url0 = 'https://webtest.einvoice.com.tw/einv/cancelInvoice';
  const url1 = 'https://web.einvoice.com.tw/einv/cancelInvoice';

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

  const ts = createDateTime();

  var reqObj = {
    "companyID": window.fanyu.taxid,
    "userID": window.fanyu.uid,
    "auth": btoa(window.fanyu.pwd),
    "createDateTime": ts,
    "signatureValue": eInv3Hash(window.fanyu.key,ts),
    "reqData": {
        "orderID": theTkt.txid,
        "process_type": "C",
        "sellerID": window.fanyu.taxid,
        "buyerID": ("taxid" in theTkt) ? theTkt.taxid : '00000000',
        "invNo": theTkt.invoice.invNo,
        "invDate": theTkt.invoice.invDate,
        "cancelReason" : "POS客戶退貨重開發票"
      }
    }
    if(reqObj.reqData.taxid == null) reqObj.reqData.taxid = '00000000';
    console.log("calling void api for voidfanyu");
    axios.post('https://proxypost-7x43tb24ya-df.a.run.app/proxypost',{url: (window.fanyu.real) ? url1: url0,postobj:JSON.stringify(reqObj)})
      .then(async resp => {
      if(resp.data.statusCode == '0'){
        // 注銷成功
        //await updateStatus(theTkt);
        //window.locals.emitter.emit("ALERT",{message:"發票作廢成功 ！"});
        if($q) {
          $q.dialog({
            title: "",
            message: "發票作廢成功 ！"
          })
        }
        //alert("發票作廢成功 ！");
        // cb 應該是進行退款
        // reverseTkt, 要反向操作
        reverseTicket(theTkt);

       if(cb) cb(theTkt); // 退款處理
            setTimeout(cb(),1000);

      } else {
        console.log("voidinvoice:67",resp.data);
        if($q) {
          $q.dialog({
            title: "發票作廢失敗",
            message: "請重新操作"
          })
        }
        //window.locals.emitter.emit("ALERT",{message:"發票作廢失敗:" + resp.data.statusDesc});

      }
    }).catch(e => {
      console.log("void:203:" + e.message);
    });

  }

import eInv3Hash from "src/utils/einv3hash";
import axios from "axios";
import reverseTicket from "./reversetkt";
import { APP_CONFIG } from 'src/config/app.config'
import type { QVueGlobals } from 'quasar'
import type { Ticket } from 'src/types/ticket'

type VoidCallback = (ticket: Ticket) => void
type QuasarUi = Pick<QVueGlobals, 'dialog'>

export default function voidFanyu(theTkt: Ticket, cb: VoidCallback | null = null, $q: QuasarUi | null = null) {

  const url0 = APP_CONFIG.EINV_API_TEST_BASE + '/cancelInvoice';
  const url1 = APP_CONFIG.EINV_API_PROD_BASE + '/cancelInvoice';

  const createDateTime = () => {
      const t = new Date();
      const y = t.getFullYear();
      let m: string | number = t.getMonth() + 1;
      if(m < 10) m = '0' + m;
      let d: string | number = t.getDate();
      if(d < 10) d = '0' + d;
      let h: string | number = t.getHours();
      if(h < 10) h = '0' + h;
      let mm: string | number = t.getMinutes();
      if(mm < 10) mm = '0' + mm;
      let s: string | number = t.getSeconds();
      if(s < 10) s = '0' + s;

      return `${y}${m}${d}${h}${mm}${s}` ;

  }

  const ts = createDateTime();

  if (!window.fanyu) throw new Error('Missing e-invoice config')
  if (!theTkt.invoice) throw new Error('Missing invoice data')

  const reqObj = {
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
    console.log("calling void api for voidfanyu");
    axios.post(APP_CONFIG.EINV_OLD_PROXY_URL,{url: (window.fanyu.real) ? url1: url0,postobj:JSON.stringify(reqObj)})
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
        reverseTicket({...theTkt});

       if(cb) {
           setTimeout(() => cb({...theTkt}),1000);
       }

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

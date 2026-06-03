import axios from "axios";
import printer from "src/utils/printer";
import eInv3Hash from "src/utils/einv3hash";
import cropBase64JpegAsync from "src/utils/cropjpg";
import { APP_CONFIG } from 'src/config/app.config'

const url0 = APP_CONFIG.EINV_API_TEST_BASE + '/openInvoice';
const url02 = APP_CONFIG.EINV_API_TEST_BASE + '//getInvoiceB2CPDF';

const url1 = APP_CONFIG.EINV_API_PROD_BASE + '/openInvoice';
const url12 = APP_CONFIG.EINV_API_PROD_BASE + '//getInvoiceB2CPDF';

const createDateTime = () => {
    const t = new Date();
    const y = t.getFullYear();
    let m = t.getMonth() + 1;
    if(m < 10) m = '0' + m;
    let d = t.getDate();
    if(d < 10) d = '0' + d;
    let h = t.getHours();
    if(h < 10) h = '0' + h;
    let mm = t.getMinutes();
    if(mm < 10) mm = '0' + mm;
    let s = t.getSeconds();
    if(s < 10) s = '0' + s;

    return `${y}${m}${d}${h}${mm}${s}` ;
}

export default function reprint(ticket,$q = null) {

  if(ticket.status == -1) {
    alert("此筆交易已作廢，不可重印");
    return;
  }

  if("carrier" in ticket){
    printer.printTicket(ticket,ticket.txid);
    return;
  }

  // use config for invoice after testing
    const ts = createDateTime();

    const pdfObj = {
      "companyID": window.fanyu.taxid,
      "userID": window.fanyu.uid,
      "auth": btoa(window.fanyu.pwd),
      "createDateTime": ts,
      "signatureValue": eInv3Hash(window.fanyu.key,ts),
      "reqData": {
        "invNo": ticket.invoice.invNo,
        "invDate": ticket.invoice.invDate,
        "ranNo": ticket.invoice.randomNumber,
        "sellerID": window.fanyu.taxid,
        "rtnType": "JPG"
        }
    }
    //const cut = (window.ticket.taxid) ? 0 : 1;
    const cut = (ticket.taxid) ? 0 : 1;
    const native = (window.NATIVE) ? 1 : 0;
    //console.log("einv3: 62",pdfObj);
   axios.post(APP_CONFIG.EINV_OLD_PROXY_URL,{native:native,cut:cut,url: (window.fanyu.real) ? url12: url02,postobj:JSON.stringify(pdfObj)})

    //axios.post('https://ipc.frogpos.app/getinvoice2',{native:native,cut:cut,url: (window.fanyu.real) ? url12: url02,postobj:JSON.stringify(pdfObj)})
    .then(async resp => {
      console.log("invraw",resp.data);

     // let jpgStr = resp.data.respData.b2c_PDF;
     // const invimg = `<img src="data:image/jpeg;base64,${jpgStr}" style="width:110%"></img>`;
        const jpgStr = await cropBase64JpegAsync(resp.data.respData.b2c_PDF,80,cut ? 840 : 1350);

        const invimg = `<img src="${jpgStr}" style="width:110%;margin-left:auto;margin-right:auto"></img>`;
        //console.log("invimg",invimg);

            printer.printInvoice2(invimg,ticket.txid);


      }).catch (e => {
        if($q) {
          $q.dialog({
            title: "無法重印",
            message: "發票已作廢，無法重印"
          })
        }
        console.log(e);
        console.log("Invoice PDF failed:" + e.message);
      })

  }

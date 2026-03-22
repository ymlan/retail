import { doc, updateDoc } from 'firebase/firestore'
import date from "./date";
import txFinish from "./txfinish";

export default async function reverseTicket(tkt) {
  const tktRef = doc(window.firestore, `tickets/${window.store}/D${tkt.d}/TX${tkt.txid}`)
  await updateDoc(tktRef, { voided: true, status: -1 })
  let revTkt = {...tkt};
  revTkt.txid = "R" + tkt.txid;
  revTkt.d = date.getDN();
  revTkt.orderContent.forEach(item => {
    item.qty *= -1;
    item.price *= -1
    if(item.modifiers) {
      item.modifiers.forEach(mod => {
        mod.price *= -1;
      });
    }
  });
  revTkt.saleAmt *= -1;
  revTkt.reversed = true;
  window.ticket = revTkt;
  txFinish(revTkt);
  //alert("作廢成功");

}

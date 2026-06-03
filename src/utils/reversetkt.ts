import { doc, updateDoc } from 'firebase/firestore'
import { firestore } from 'src/boot/firebase';
import { useConfigStore } from 'src/stores/config';
import { saleStore } from 'src/stores/sales';
import date from "./date";
import txFinish from "./txfinish";
import type { Ticket } from "src/types/ticket";

export default async function reverseTicket(tkt: Ticket): Promise<void> {
  const configStore = useConfigStore();
  const store = saleStore();
  const tktRef = doc(firestore, `tickets/${configStore.store}/D${tkt.d}/TX${tkt.txid}`)
  await updateDoc(tktRef, { voided: true, status: -1 })
  const revTkt = { ...tkt };
  revTkt.txid = "R" + tkt.txid;
  revTkt.d = date.getDN();
  revTkt.orderContent.forEach((item) => {
    item.qty *= -1;
    item.price *= -1
    if (item.modifiers) {
      item.modifiers.forEach((mod) => {
        mod.price *= -1;
      });
    }
  });
  if (typeof revTkt.change === 'number') revTkt.change *= -1;
  revTkt.saleAmt *= -1;
  revTkt.reversed = true;
  store.setLastTicket(revTkt);
  await txFinish(revTkt);
}

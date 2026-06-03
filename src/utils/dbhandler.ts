//import utils from "utils/utils";
import { setDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import { firestore } from 'src/boot/firebase';
import { useConfigStore } from 'src/stores/config';
import emitter from './eventbus';
import type { Ticket } from 'src/types/ticket';

async function stockAdjustment(ticket: Ticket): Promise<void> {
  const configStore = useConfigStore();
  if (ticket.reversed) return;
  
  const order = ticket.orderContent.filter((o) => o.category !== 'discount' && o.category !== 'payment');
  
  for (const item of order) {
    const ref = `stocks/${configStore.store}/items/${item.sku}`;
    const sRef = doc(firestore, ref);
    const docu = await getDoc(sRef);

    if (docu.exists()) {
      const d0 = docu.data();
      d0.inventory = Number(d0.inventory || 0) - item.qty;
      d0.sold = Number(d0.sold || 0) + item.qty;
      await updateDoc(sRef, d0);
    }
  }
  
  console.log("dbhandler, stockadjustment finished");
  emitter.emit('TXFINISH', null);
}

async function postOrder(ticket: Ticket): Promise<void> {
  const configStore = useConfigStore();
  const tRef = doc(firestore, `tickets/${configStore.store}/D${ticket.d}/TX${ticket.txid}`);

  ticket.build = "零售 151";

  try {
    await setDoc(tRef, ticket);
    await stockAdjustment(ticket);
    console.log("fdb written");
  } catch (e) {
    console.error("Error posting order:", e);
    throw e;
  }
}

const dbHandler = {
  postOrder
};

export { dbHandler as default };

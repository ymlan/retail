//import utils from "utils/utils";
import { setDoc, doc, getDoc, updateDoc } from 'firebase/firestore';
import emitter from './eventbus';

function stockAdjustment(ticket) {

  if (ticket.reversed) return;
  // var sRef = window.fdb.doc()
  const order = ticket.orderContent.filter(o => o.category != 'discount' && o.category != 'payment');
  order.forEach(async (item) => {

    const ref = `stocks/${window.store}/items/${item.sku}`;
    const sRef = doc(window.firestore, ref);
    let docu = await getDoc(sRef);

    var d0;
    if (docu.exists()) {
      d0 = docu.data();
      //console.log("dbhandler:14",d0);
      d0.inventory -= item.qty;
      d0.sold += item.qty;
      await updateDoc(sRef, d0);
    }
    console.log("dbhandler, stockadjustment");
    emitter.emit('TXFINISH', null);

  });
}



// function updateTktbox(seq) {
//   //console.log("updateTktbox",seq);
//   let idx = window.tktbox.findIndex(s => s.seq == seq);
//   var boxRef;
//   //var boxDoc;
//   if(idx != -1){
//     window.tktbox.splice(idx,1);
//     boxRef = doc(window.firestore,`tktbox/${window.store}`);
//     updateDoc(boxRef,{tktbox:window.tktbox});
//   } else {
//     console.log("box item not found");
//   }
// }

async function postOrder(ticket) {

  //console.log("dbHandler",ticket);
  var tRef = doc(window.firestore, `tickets/${window.store}/D${ticket.d}/TX${ticket.txid}`);

  ticket.build = "零售 147";


  try {
    //console.log("set document",ticket);
    //console.log("dbhandler",ticket);
    await setDoc(tRef, ticket);
    stockAdjustment(ticket);
    //console.log("after stock adjustment");
    //updateTktbox(ticket.seq);
    //console.log("dbhandler:55","fdb data written");

    console.log("fdb written");
  } catch (e) {
    //console.log(ticket);
    console.error(e);
  } finally {
    // 走 event bus ok
    //window.locals.emitter.emit("FINISH");
  }

}

let dbHandler = {
  putTicket: (ticket) => {
    putTicket(ticket);
  },

  postOrder: (ticket) => {
    postOrder(ticket);
  }

};

export { dbHandler as default };

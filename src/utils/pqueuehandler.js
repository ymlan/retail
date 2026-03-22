
import base64ToEscPos from 'src/utils/img2pos';
import webusb from "src/utils/webusb";
import USBPrint from './usbprint';
import axios from 'axios';
import {addDoc} from 'firebase/firestore';
import usbPrinterManager from 'src/utils/usbPrinterManager'
import uint8ArrayToBase64 from 'src/utils/uint8ArrayToBase64'
//import usbPrinterManager from 'src/utils/usbPrinterManager'
import makeLabel from 'src/utils/makelabel'
// function uint8ArrayToBase64(uint8Array) {
//   // Convert the UInt8Array to a binary string
//   const binaryString = Array.from(uint8Array, byte => String.fromCharCode(byte)).join('');
//   // Convert the binary string to a base64-encoded string
//   return btoa(binaryString);
// }

export default async function pqueueHandler() {

   var job = null;
   var tbr,w;

     job = window.pqueue.shift();
     if(!job) return;
     w = (job.printer === "kitchen") ? 580 : 380;

     if(window.cloudprint) {
        //暫時處置
         let spool = (window.firestore,`spool/${window.store}/invspool`);
         await spool.addDoc(job);
        //const tbpImg = await USBPrint(job.dataUrl,job.width == 80);
        return;
     }

  if(!window.NATIVE && !window.cloudprint){
    if(job.islabel) {
      const onelabel = await makeLabel(job.dataUrl,job.qty);
      console.log("pqhandler 39",onelabel)
      usbPrinterManager.print(onelabel,pqueueHandler);
    } else {
      const tbpImg = await USBPrint(job.dataUrl,job.printer === "kitchen"); // to be printed image
      const posimg = await base64ToEscPos(tbpImg);
      await webusb(posimg,pqueueHandler);
    }

    return;
  } else {
    //console.log(job);
    console.log("doPrint:39",[job.ip,job.port]);
    //if(job.port)

    const tbpImg = await USBPrint(job.dataUrl,job.printer === "kitchen"); // to be printed image
    const posimg = await base64ToEscPos(tbpImg);
      window.NATIVE.doPrint(uint8ArrayToBase64(posimg),job.ip,job.port*1 || 0);


    if(window.pqueue.length > 0){
      await pqueueHandler();
     }

  }

}

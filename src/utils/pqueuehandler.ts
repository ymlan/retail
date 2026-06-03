import base64ToEscPos from 'src/utils/img2pos'
import webusb from 'src/utils/webusb'
import USBPrint from './usbprint'
import { useConfigStore } from 'src/stores/config'
import { PrintQueue } from 'src/services/print'
import { CloudPrintTransport } from 'src/services/print/transports/CloudPrintTransport'
import usbPrinterManager from 'src/utils/usbPrinterManager'
import uint8ArrayToBase64 from 'src/utils/uint8ArrayToBase64'
import makeLabel from 'src/utils/makelabel'

export default async function pqueueHandler() {
  const job = PrintQueue.dequeue()
  if (!job) return

  const w = job.printer === 'kitchen' ? 580 : 380

  const cloudTransport = new CloudPrintTransport()
  if (cloudTransport.isAvailable()) {
    await cloudTransport.print(new Uint8Array(0), job)
    return
  }

  if (!window.NATIVE && !window.cloudprint) {
    if (job.islabel) {
      const onelabel = await makeLabel(job.dataUrl, job.qty)
      await usbPrinterManager.print(onelabel, pqueueHandler)
    } else {
      const tbpImg = await USBPrint(job.dataUrl, job.printer === 'kitchen')
      const posimg = await base64ToEscPos(tbpImg)
      await webusb(posimg, pqueueHandler)
    }
    return
  }

  // Native bridge path
  const tbpImg = await USBPrint(job.dataUrl, job.printer === 'kitchen')
  const posimg = await base64ToEscPos(tbpImg)
  window.NATIVE.doPrint(uint8ArrayToBase64(posimg), job.ip, job.port * 1 || 0)

  if (PrintQueue.size > 0) {
    await pqueueHandler()
  }
}

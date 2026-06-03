// usbPrinterManager.js
const usbPrinterManager = {
 // constructor() {
   device : null,
   vendorId : null,
   productId:null,
   busy: false,

 // }

  async connect() {
    const filters = []; // 可加 vendorId / productId 過濾
    this.device = await navigator.usb.requestDevice({ filters });
    this.vendorId = this.device.vendorId;
    this.productId = this.device.productId;
    await this.openAndClaim();
  },

  async openAndClaim() {
    if (!this.device.opened) {
      await this.device.open();
    }
    if (this.device.configuration === null) {
      await this.device.selectConfiguration(1);
    }
    await this.device.claimInterface(this.device.configuration.interfaces[0].interfaceNumber);
  },

  async getDevice() {
    if (!this.device || !this.device.opened) {
      const devices = await navigator.usb.getDevices();
      this.device = devices.find(d => d.vendorId === this.vendorId && d.productId === this.productId);
      if (!this.device) throw new Error("Printer not connected");
      await this.openAndClaim();
    }
    return this.device;
  },

  async print(imgbuf,cb=null) {
    
    const CHUNK_SIZE = 1024;
    const DELAY_MS = 2;
    const RETRY_MAX = 3;

    if(this.device == null) this.connect();
    const delay = ms => new Promise(r => setTimeout(r, ms));
    const device = await this.getDevice();

    // 找 OUT endpoint
    const iface = device.configuration.interfaces[0];
    const endpoint = iface.alternate.endpoints.find(ep => ep.direction === 'out');
    if (!endpoint) throw new Error("找不到 OUT endpoint");

    console.log("✅ Printer ready, start printing...",imgbuf.length);
    let start = 0;
    while (start < imgbuf.length) {
      const chunk = imgbuf.slice(start, start + CHUNK_SIZE);
      let success = false;
      for (let attempt = 1; attempt <= RETRY_MAX; attempt++) {
        try {
           console.log("start transfer one chunk");
          const result = await device.transferOut(endpoint.endpointNumber, chunk);
          if (result.status === 'ok') {
            success = true;

            break;
          } else {
            console.warn(`傳輸失敗 offset=${start}, attempt=${attempt}`, result);
          }
        } catch (err) {
          console.error(`傳輸異常 offset=${start}, attempt=${attempt}`, err);
        }
        await delay(DELAY_MS);
      }
      if (!success) throw new Error(`傳輸失敗 offset=${start}`);
      start += chunk.length;
      await delay(DELAY_MS);
    }
    console.log("✅ Print completed");

    if(cb)cb();
  }
}

export default usbPrinterManager;

import pqueueHandler from "./pqueuehandler";
import { PrintQueue } from 'src/services/print'
import QRCode from "qrcode"
import code39 from "./code39"
import { useConfigStore } from "src/stores/config";

const printer = {

  async printN3C(n3c) {
    const configStore = useConfigStore();
    const qrCodeDataURL = await QRCode.toDataURL(n3c, {
      version: 8,
      width: 280,
      height: 280,
    });

    const html = `
    <div style="width:380px;margin-top:20px;font-size:22px">
    <p>查閱信用卡簽單，請掃下方二維碼：</p>
    <img src="${qrCodeDataURL}" width="180" />
    </div>
    `
    const ip = configStore.prtcfg?.ticketip || '0,0,0,0';
    const port = configStore.prtcfg?.ticketport * 1 || 0;

    const job = {
      printer: "ticket",
      ip: ip,
      port: port,
      dataUrl: html
    }
    this.printJob(job);
  },

  async printInvoice2(inv, txid = null) {
    const configStore = useConfigStore();
    let html = `<div>${inv}</div>`;
    html += `<p style="font-size: 22px">如有退換貨，請憑此發票辦理<br/>交易序號：${txid || ''}</p>`
    
    if (txid) {
      const qr = await QRCode.toDataURL(String(txid), {
        version: 5,
        width: 160,
        height: 160,
      });
      html += `<div><img src="${qr}" width="120" /></div>`
    }

    const job = {
      printer: "ticket",
      ip: configStore.prtcfg?.ticketip || '0,0,0,0',
      port: configStore.prtcfg?.ticketport * 1 || 0,
      dataUrl: html
    }

    this.printJob(job);
  },

  async printTicket(ticket, txid = null) {
    const configStore = useConfigStore();
    let html = '';
    const ts = new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString();

    html += `<div class='f26 center'>${configStore.storename || configStore.store}</div><p/>`;
    html += `<div class='f20'>時間：${ts}</div><p/>`;
    html += `<table class='f26' style='width:100%;font-weight:bold'>
              <thead>
                <tr style='border-bottom:2px solid black;'>
                  <th style='60%'>品項</th>
                  <th style='width:15%'>數量</th>
                  <th style='width:20%'>價格</th>
                </tr>
              </thead>
              <tbody>`;

    ticket.orderContent.forEach(item => {
      if (item.category == 'payment') return;

      html += `<tr>
                  <td style='text-align:left;'>${item.item}</td>
                  <td style='text-align:center;'>${item.qty}</td>
                  <td style='text-align:right;'>${item.price}</td>
                </tr>`;
      if ("modifiers" in item && item.modifiers.length > 0) {
        item.modifiers.forEach(mod => {
          if (mod.price == 0) return;
          html += `<tr>
                    <td style='text-align:left;'>-- ${mod.item}</td>
                    <td style='text-align:center;'>${mod.qty}</td>
                    <td style='text-align:right;'>${mod.price}</td>
                  </tr>`;
        });
      }
      item.tprinted = true;
    });
    html += `<tr style="border-top:1px solid black;font-weight:bold"><td colspan='2' style='text-align:right;'>總計</td>
              <td style='text-align:right;'>${ticket.saleAmt}</td></tr>`;
    html += `</tbody></table><p/>`;
    html += `<div class='f20'>付款方式：</div>`;

    const tenderedIdx = ticket.orderContent.findIndex(o => o.sku == 'P01');
    const tendered = tenderedIdx !== -1 ? Math.abs(ticket.orderContent[tenderedIdx].price) : 0;
    
    if (ticket.change) {
      html += `<div class='f22'>現金：${tendered}</div>`;
      html += `<div class='f20'>找零：${ticket.change}</div><p/>`;
    } else {
      const payments = ticket.orderContent.filter(o => o.category == "payment" || o.category == "discount");
      payments.forEach(p => {
        html += `<div class='f20'>${p.item}: ${Math.abs(p.price)}</div><p/>`;
      })
    }

    html += `<div class='f22' style="font-weight:bold">發票號碼：${ticket.invoice?.invNo || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">隨機碼：${ticket.invoice?.randomNumber || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">載具條碼：${ticket.carrier || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">交易序號：${ticket.txid || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">如有退換貨，請憑本收據及發票(如果有）辦理</div>`;
    
    if (txid) {
      const qr = await QRCode.toDataURL(String(txid), {
        version: 5,
        width: 160,
        height: 160,
      });
      html += `<div><img src="${qr}" width="120" /></div>`
    }

    const job = {
      printer: "ticket",
      ip: configStore.prtcfg?.ticketip || '0,0,0,0',
      port: configStore.prtcfg?.ticketport * 1 || 0,
      dataUrl: html
    }

    this.printJob(job);
    if (ticket.pgtype == 'N3CPAY') {
      this.printN3C(ticket.pgid.qrCode);
    }
  },

  async printLabel(label, qty) {
    const configStore = useConfigStore();
    const qr = await QRCode.toDataURL(label.upc, {
      version: 5,
      width: 140,
      height: 140,
    });

    const c39 = code39(label.upc);
    let html = '<div style="width:320px;font-size:22px;font-weight:bold">'
    html += "<table style='padding:8px'>"
    html += `<tr><td style="width:76%">&nbsp;&nbsp;${label.item}</td><td>
     $ ${label.price}</td></tr>
    <tr><th colspan="2"><img src="${c39}" width="87%" /></th></tr>
    <tr><th colspan="2">** ${label.upc} **</th></tr>
    </table></div>`

    const dom = document.getElementById("mylabel")
    if (dom) dom.innerHTML = html;

    const job = {
      printer: "label",
      islabel: true,
      qty: label.qty,
      ip: configStore.prtcfg?.ticketip || '0,0,0,0',
      port: configStore.prtcfg?.ticketport * 1 || 0,
      dataUrl: html
    }
    this.printJob(job);
  },

  printJob(job) {
    PrintQueue.enqueue(job);
    pqueueHandler();
  }
}

export { printer as default };

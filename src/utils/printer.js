import pqueueHandler from "./pqueuehandler";
import QRCode from "qrcode"
import code39 from "./code39"
//import twinqrcode from "src/utils/twinqrcode";
//import code39 from "./code39";

//加入一類 discount , disc0, disc1,不計入發票的都算到 discount
const printer = {

//
// 印發票通的發票
  // invoice 是 發票的訊息
  // async printInvoice(invoice,items,reprint = false,n3c = false) {
  //   console.log("printInvoice","in printInvoice");
  //   let twinqr = await twinqrcode(invoice.QRcodeL,invoice.QRcodeR);

  //   let c39 = code39(invoice.BarCode);
  //   let invC39 = invoice.BarCode;
  //   let y = invC39.substring(0, 3);
  //   let m1 = invC39.substring(3, 5);
  //   let m2 = parseInt(m1) - 1;
  //   if (m2 < 10) m2 = "0" + m2;

  //   let html = `
  //   <div style="width:380px;margin:0px;">
  //   <div style="font-size: 38px; line-height: 1.1;">
  //     <div style="font-weight:bold;text-align:center;">${window.storename}</div>
  //     <div style="font-weight:bold;text-align:center;">電子發票${window.invoicego.real== 0 ? "測試":"證明"}聯${reprint ? "<span style='font-size:0.6em'>補印</span>":""}</div>
  //     <div style="font-weight:bold;text-align:center;">${y}年${m2}-${m1}月</div>
  //     <div style="font-weight:bold;text-align:center;">${invoice.InvoiceNumber}</div>
  //   </div>
  //     <div style="font-size:1.5em;margin-left:1em">${invoice.CreateTime} ${invoice.taxid != "" ? "格式: 25" : " "}</div>
  //     <table style="font-size:1.5em;margin-left:0.2em">
  //     <tr><td>隨機碼:${invoice.RandomNum}</td><td>總計:${invoice.TotalAmt}</td></tr>
  //     <tr><td>賣方:${window.invoicego.taxid}</td><td>買方:${invoice.taxid}</td></tr>
  //     <tr><th colspan="2"><img src="${c39}" width="368px" /></th><tr>
  //     <tr><th><img src="${twinqr[0]}" width="160px" /></th><th><img src="${twinqr[1]}" width="160px" /></th></tr>
  //     </table>
  //     <div style="height:60px;margin-top:20px;font-size:1.5em">退換貨請憑發票辦理</div>
  //   </div>
  //   `

	// if(items) {
	// 	let tail = "<table style='font-size:1.5em;margin-left:1em'>";
	// 	tail += "<tr><th colspan='3' style='height:40px'>銷貨明细</th></tr>";
	// 	let total = 0;
	// 	items.forEach(itm => {
	// 		if(itm.category != "payment" || itm.sku.indexOf("disc") != -1)
	// 		{
	// 			total += itm.qty * itm.price;
	// 			tail += `<tr>
	// 				<td>${itm.item}</td>
	// 				<td style="width:10%">${itm.qty}</td>
	// 				<td style="width:20%;text-align:right">${itm.qty * itm.price}TX&nbsp;</td>
	// 				</tr>
	// 			`
	// 		}

	// 	});
	// 	let sale = Math.floor(total/1.05 + 0.5);
	// 	let tax = total - sale;
	// 	tail += "<tr><td colspan='3'> </td></tr>";
	// 	tail += `<tr><td>销售额：</td><td colspan="2">${sale}</td></tr>`
	// 	tail += `<tr><td>税额：</td><td colspan="2">${tax}</td></tr>`
	// 	tail += `<tr><td>發票金额：</td><td colspan="2">${total}</td></tr>`
	// 	tail += "</table>"

	// 	html += tail;
  //       // 準備印簽單的條碼
	// }

   // if(window.NATIVE)
  //  console.log("printer", window.printertype);
  //   let ip,port;
  //   if(window.printertype == "USB"){
  //     port = 0;
  //     ip = window.usb || "0x04b8:0x0e20";
  //   } else if(window.printertype == "BT"){
  //     port = 99999;
  //     ip = window.btused;
  //   }
  //   //console.log(ip,port);
  //  //
  //   let job = {
  //     printer: "ticket",
  //     ip: ip,
  //     port: port,
  //     dataUrl: html
  //   }
  //     console.log("printer line 77: print invoice")
  //     this.printJob(job);
  //     if(n3c){
  //       await this.printN3C(n3c)
  //     } else {
  //       console.log("n3c is:", n3c);
  //     }
  // },

async printN3C(n3c) {
  //console.log("printN3C")
    const qrCodeDataURL = await QRCode.toDataURL(n3c,{
        version: 8,
        width: 280,
        height: 280,
    });
    //console.log(qrCodeDataURL);
  let html= `
  <div style="width:380px;margin-top:20px;font-size:22px">
  <p>查閱信用卡簽單，請掃下方二維碼：</p>
  <img src="${qrCodeDataURL}" width="180" />
  </div>
  `
      let ip,port;
    if(window.printertype == "USB"){
      port = 0;
      ip = "0x04b8:0x0e20"
    } else if(window.printertype == "BT"){
      port = 99999;
      ip = window.btused;
    }
  let job = {
      printer: "ticket",
      ip:  ip, // window.prtcfg.ticketport*1 == 99999 ? window.btused : window.prtcfg.ticketip,
      port: port, //window.prtcfg.ticketport*1,
      dataUrl: html
    }
  this.printJob(job);
},

async printInvoice2(inv,txid = null) {

  let html = `<div>${inv}</div>`;
  html += `<p style="font-size: 22px">如有退換貨，請憑此發票辦理<br/>交易序號：${ticket.txid}</p>`
  console.log("printer.Invoice2: ", txid);
  if(txid) {
      const qr = await QRCode.toDataURL(String(txid),{
        version: 5,
        width: 160,
        height: 160,
      });
      //const c39 = code39(txid);
      html += `<div><img src="${qr}" width="120" /></div>`
  }

  let job = {
    printer: "ticket",
    ip: window.prtcfg?.ticketip || '0,0,0,0', //window.prtcfg.ticketport*1 == 99999 ? window.btused : window.prtcfg.ticketip,
    port:window.prtcfg?.ticketport * 1 || 0,
    dataUrl: html
  }

    this.printJob(job);
},
// end of 從 eInv 抄過來的
// 建立 printTicket2 for Fanyu
  async printTicket(ticket,txid = null) {
    //console.log("printTicket", ticket);
    console.log("printTicket",ticket);
    let html = '';

    let ts = new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString();

    html += `<div class='f26 center'>${window.storename}</div><p/>`;
   // html += `<div class='f20'>序號：${ticket.seq}</div>`;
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

      if(item.category == 'payment') return;

      html += `<tr>
                  <td style='text-align:left;'>${item.item}</td>
                  <td style='text-align:center;'>${item.qty}</td>
                  <td style='text-align:right;'>${item.price}</td>
                </tr>`;
      if("modifiers" in item && item.modifiers.length > 0){
        item.modifiers.forEach(mod => {
          if(mod.price == 0) return;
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

    let tendered = Math.abs(ticket.orderContent[ticket.orderContent.findIndex(o => o.sku == 'P01')]?.price)
    if(ticket.change) {
      html += `<div class='f22'>現金：${tendered}</div>`;
      html += `<div class='f20'>找零：${ticket.change}</div><p/>`;
    } else {
      let payments = ticket.orderContent.filter(o => o.category == "payment" || o.categry == "discount");
      payments.forEach(p => {
         html += `<div class='f20'>${p.item}: ${Math.abs(p.price)}</div><p/>`;
      })
    }

    html += `<div class='f22' style="font-weight:bold">發票號碼：${ticket.invoice?.invNo || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">隨機碼：${ticket.invoice?.randomNumber || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">載具條碼：${ticket.carrier || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">交易序號：${ticket.txid || ''}</div>`;
    html += `<div class='f22' style="font-weight:bold">如有退換貨，請憑本收據及發票(如果有）辦理</div>`;
    if(txid) {
      const qr = await QRCode.toDataURL(String(txid),{
        version: 5,
        width: 160,
        height: 160,
      });
      //const c39 = code39(txid);
      html += `<div><img src="${qr}" width="120" /></div>`
  }
    //html += `<div class='f20'>桌號：${  ticket.table}</div>`;
    let ip,port;

    let job = {
      printer: "ticket",
      ip: window.prtcfg?.ticketip || '0,0,0,0', //window.prtcfg.ticketport*1 == 99999 ? window.btused : window.prtcfg.ticketip,
      port:window.prtcfg?.ticketport * 1 || 0,
      dataUrl: html
    }

    //console.log("printJob:18", job);
    this.printJob(job);
    if(ticket.pgtype == 'N3CPAY'){
        this.printN3C(ticket.pgid.qrCode);
    }
  },

  printKitchen(ticket){

    let html = '<div style="font-weight:bold">';
    html +=  `<div class="center f24">明細單</div><p/>`;
    html += `<div class='f24'>序號：${ticket.seq}</div>`;
    if(ticket.table) {
      html += `<div class='f24'>桌號：${ticket.table}</div>`;
    }
    if("phone" in ticket){
			html += `<div class="f24">${ticket.phone}</div>`;
		}
    // html += 時間戳，用 dayjs() 來
    html += '<table style="width:98%; font-size:36px;font-weight:bold;">';
    ticket.orderContent.forEach(item => {
      if(item.kprinted)return;
      if(item.category == 'payment' || item.printed) return;
        let modistr = "";
        if("modifiers" in item && item.modifiers.length > 0){
          item.modifiers.forEach(mod => {
            modistr += mod.item + " " ;
          });
        }
      html += `<tr><td style="width:20%">${item.qty}X</td><td style="font-size:28px;font-weight:bold"> ${item.item}${modistr != "" ? '<br/>'+ modistr : modistr}</td></tr>`
        item.kprinted = true;
    })

    html += '</table></div>'
    // below is do printing
    let job = {
      printer: "kitchen",
      ip: window.prtcfg.kitchenport*1 == 99999 ? window.btused : window.prtcfg.kitchenip,
      port: window.prtcfg.kitchenport,
      dataUrl: html
    }
    this.printJob(job);
  },

  printJob(job){


    window.pqueue.push(job);
    //window.pqueue.push(job);
    if(window.pqueue.length == 1){
      pqueueHandler();
    }
    //pqueueHandler();
  }
}

export {printer as default};

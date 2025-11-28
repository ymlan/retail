import html2canvas from "html2canvas";

// 生成發票圖片
export default function USBPrint(html,kitchen = false) {
    var dom;
    if(!kitchen){
        dom = document.getElementById("theTicket");
    } else {
        dom = document.getElementById("theKitchen");
    }

     dom.innerHTML = html;
    //這段式顯示發票在畫面上
    // try {
    //    // if(!window.NATIVE){
    //         let dom2 = document.getElementById("invoice-view");
    //         dom2.innerHTML = html;
    //     //}
    // } catch (e) {
    //     console.log(e);
    // }


    return html2canvas(dom).then(canvas => {
      const desiredWidth = (kitchen ) ? 580 : 380; // Set your target width
      const aspectRatio = canvas.height / canvas.width;
      const scaledHeight = desiredWidth * aspectRatio;

          // Create a temporary canvas for the resized image
          const scaledCanvas = document.createElement("canvas");
          scaledCanvas.width = desiredWidth;
          scaledCanvas.height = scaledHeight;

          // Draw the scaled image on the temporary canvas
          const ctx = scaledCanvas.getContext("2d");
          ctx.drawImage(canvas, 0, 0,desiredWidth, scaledHeight);
//
// Epson ePOS test here
// if(window.cloudprint){
//   console.log("usbprint call epos");
//   let ePosDev = new epson.ePOSDevice();
//   // ePosDev.connect('192.168.3.198', 8043, (data) =>{
//   //     if(data == 'SSL_CONNECT_OK') {
//   //       console.log("ePosDev connected SSL");
//   //       ePosDev.createDevice('Super_Frog', ePosDev.DEVICE_TYPE_PRINTER, {'crypto' : true, 'buffer' : false}, cbCreateDevice_printer);
//   //     } else {
//   //       console.log(data);
//   //     }
//   // });
//   return
// }


// function cbCreateDevice_printer(deviceObj, code) {
//     if (code == 'OK') {
//         var printer = deviceObj;
//          printer.print(scaledCanvas,true,printer.MODE_MONO);
//          ePosDev.disconnect();
//     } else {
//         console.log(code);
//     }
// }

// end Epson ePos test
//
              // Get the data URL of the resized image
          const dataURL = scaledCanvas.toDataURL("image/png");
          return dataURL.replace("data:image/png;base64,","");

    });

}


import html2canvas from "html2canvas";

// 生成發票圖片
export default function USBPrint(html: string, kitchen = false) {
    let dom: HTMLElement | null;
    if (!kitchen) {
      dom = document.getElementById("theTicket");
    } else {
      dom = document.getElementById("theKitchen");
    }

    if (!dom) return Promise.resolve(null)

    dom.innerHTML = html;

    return html2canvas(dom).then(canvas => {
      const desiredWidth = kitchen ? 580 : 380;
      const aspectRatio = canvas.height / canvas.width;
      const scaledHeight = desiredWidth * aspectRatio;

      const scaledCanvas = document.createElement("canvas");
      scaledCanvas.width = desiredWidth;
      scaledCanvas.height = scaledHeight;

      const ctx = scaledCanvas.getContext("2d")!;
      ctx.drawImage(canvas, 0, 0, desiredWidth, scaledHeight);

      const dataURL = scaledCanvas.toDataURL("image/png");
      return dataURL.replace("data:image/png;base64,", "");
    });
}

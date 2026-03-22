import html2canvas from "html2canvas";
//import { Buffer }  from 'buffer';
//import webusb from 'src/utils/webusb';

//
function imageDataToTSPLBitmap(imageData) {
  const { width, height, data } = imageData;
  const bytesPerRow = Math.ceil(width / 8); // Calculate padded row size in bytes
  const bitmap = new Uint8Array(bytesPerRow * height);

  for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
          const pixelIndex = (y * width + x) * 4; // RGBA is 4 bytes per pixel
          const r = data[pixelIndex];
          const g = data[pixelIndex + 1];
          const b = data[pixelIndex + 2];

          // Convert to grayscale and threshold to black/white
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
         // const isBlack = gray < 128 ? 1 : 0; //本來 128
          const isBlack = gray < 128 ? 0 : 1; //本來 128
          // Calculate byte index and bit position
          const byteIndex = y * bytesPerRow + Math.floor(x / 8);
          const bitPosition = 7 - (x % 8); // High bit first

          // Set the bit if the pixel is black
          if (isBlack) {
              bitmap[byteIndex] |= 1 << bitPosition;
          }
      }
  }

  return bitmap;

}

async function makeOneLabel(html, copies = 1, cb = null) {
  var dom = document.getElementById("theLabel");
  dom.innerHTML = html;

  return html2canvas(dom).then(async (canvas) => {
    const desiredWidth = 320; // Set your target width
    const aspectRatio = canvas.height / canvas.width;
    const scaledHeight = desiredWidth * aspectRatio;

    // Create a temporary canvas for the resized image
    const scaledCanvas = document.createElement("canvas");
    scaledCanvas.width = desiredWidth;
    scaledCanvas.height = scaledHeight;

    // Draw the scaled image on the temporary canvas
    const ctx = scaledCanvas.getContext("2d");
    ctx.drawImage(canvas, 0, 0, desiredWidth, scaledHeight);
    const imageData = ctx.getImageData(0, 0, scaledCanvas.width, scaledCanvas.height);
    const { data, width, height } = imageData;
    const bmpbytes = imageDataToTSPLBitmap(imageData);

    const fullBMP = `BITMAP 2,2,${Math.ceil(width / 8)},${height},0,`;

    // Create a Uint8Array to hold the TSPL commands
    const encoder = new TextEncoder();

    // Encode the text commands
    //const sizeCommand = encoder.encode("SIZE 35 mm, 25 mm \r\n");
    const sizeCommand = encoder.encode("SIZE 40 mm, 30 mm \r\n");
    const clsCommand = encoder.encode("CLS\r\n");
    const bitmapCommand = encoder.encode(fullBMP);
    const printCommand = encoder.encode(`PRINT ${copies},1\r\n`);
    const endCommand = encoder.encode('END\r\n');

    // Calculate the total length of the final Uint8Array
    const totalLength = sizeCommand.length + clsCommand.length + bitmapCommand.length + bmpbytes.length + printCommand.length + endCommand.length;

    // Create a new Uint8Array to hold all the data
    const tsplCommand = new Uint8Array(totalLength);

    // Copy data into the final Uint8Array
    let offset = 0;
    tsplCommand.set(sizeCommand, offset);
    offset += sizeCommand.length;
    tsplCommand.set(clsCommand, offset);
    offset += clsCommand.length;
    tsplCommand.set(bitmapCommand, offset);
    offset += bitmapCommand.length;
    tsplCommand.set(bmpbytes, offset);
    offset += bmpbytes.length;
    tsplCommand.set(printCommand, offset);
    offset += printCommand.length;
    tsplCommand.set(endCommand, offset);

    return tsplCommand;
  });
}

export default async function makeLabel(label,qty = 1) {
  //console.log(label);
  const labelData = await makeOneLabel(label, qty);
  //console.log(labelData);
  return labelData;
}

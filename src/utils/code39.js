import JsBarcode from "jsbarcode";

export default function code39(code) {
  const canvas = document.createElement('canvas');

  // Using JsBarcode to generate the Code 39 barcode
  JsBarcode(canvas, code, {
    format: 'CODE39',  // Code 39 format
    lineColor: '#000000',
    width:2,
    height: 130,
    displayValue: false
  });

  // Convert the canvas to a dataURL and return it
  return canvas.toDataURL('image/png');
}

// Example usage:
// const barcodeDataURL = generateCode39BarcodeDataURL('ABC123');
// console.log(barcodeDataURL); // Outputs the base64 PNG dataURL

//let window.usbp;  // Store the device globally after the first connection

export default async function webusb(imgbuf,cb = null) {
 // let window.usbp = window.usbp;
  try {
    // Check if we already have the device
    //console.log(1)
    if (!window.usbp) {
      const filters = [];
      window.usbp = await navigator.usb.requestDevice({filters});

    }

    // Open the device if it hasn't been opened already
    try {
      if (!window.usbp.opened) {
        await window.usbp.open();
      }
    } catch (e) {
      console.log("USB open in progress");

    }

    //console.log(3)
    let interfaceNumber;
    try {
      interfaceNumber = window.usbp.configuration.interfaces[0].interfaceNumber;
    } catch (e) {
      interfaceNumber = window.usbp.configurations[0].interfaces[0].interfaceNumber;
      await window.usbp.selectConfiguration(1);
    }

    await window.usbp.claimInterface(interfaceNumber)
    //console.log(4)

;
    // Select and claim the appropriate interface for the device
    //await window.usbp.selectConfiguration(1);  // Assume configuration 1 is the one we need
    //await window.usbp.claimInterface(0);       // Assume interface 0 is the one we need
    let endpoint;
    const interfacePrint = window.usbp.configuration.interfaces[0];
    for (const ep of interfacePrint.alternate.endpoints) {
        if (ep.direction === 'out') {
            endpoint = ep;
            break;
        }
    }
    //console.log(5,endpoint)
   // console.log("Printer connected and ready to send data.",endpoint);
    //const endpointNumber = 1; // Update with your device’s OUT endpoint number if necessary

    // Send the data to the device's OUT endpoint
    const len = imgbuf.length;
    const windowSize = 64;
    let start = 0;
    const result = await window.usbp.transferOut(endpoint.endpointNumber, imgbuf);
  // Check if the transfer was successful
      // if (result.status === 'ok') {
      //   console.log('Data sent successfully');
      // } else {
      //   console.error('Failed to send data', result);
      // }

      await window.usbp.releaseInterface(interfaceNumber);
      await window.usbp.close();
    console.log("webusb:58", "End print loop");
    window.ulock = false;
    if(cb)cb();
   // await window.usbp.releaseInterface(interfaceNumber);

  } catch (error) {
    console.error("There was an error connecting to the printer:", error);
  } finally {
    window.ulock = false;
  }
}



// // Usage example
// // Example print data buffer for your thermal printer (adjust as necessary)
// const printData = new TextEncoder().encode("Hello, Thermal Printer!");

// connectThermalPrinter().then(() => {
//   // After connection, send the print job
//   sendPrintJob(printData);
// });

// function base64ToEscPos(base64Image) {
//   return new Promise((resolve, reject) => {
//       // Create an image element to load the base64 string
//       const img = new Image();
//       img.src = `data:image/png;base64,${base64Image}`;

//       img.onload = () => {
//           // Create a canvas to draw the image
//           const canvas = document.createElement('canvas');
//           const ctx = canvas.getContext('2d');

//           // Set canvas dimensions to match the image
//           canvas.width = img.width;
//           canvas.height = img.height;

//           // Draw the image onto the canvas
//           ctx.drawImage(img, 0, 0);

//           // Convert the image to monochrome
//           const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
//           const monochromeData = convertToMonochrome(imageData);

//           // Generate ESC/POS commands from the monochrome image data
//           const escPosBuffer = generateEscPosCommand(monochromeData, canvas.width, canvas.height);

//           resolve(escPosBuffer);
//       };

//       img.onerror = (err) => {
//           reject(`Error loading image: ${err}`);
//       };
//   });
// }

// // Convert image data to monochrome (black and white)
// function convertToMonochrome(imageData) {
//   const { width, height, data } = imageData;
//   const monochromeData = new Uint8Array(width * height);

//   for (let y = 0; y < height; y++) {
//       for (let x = 0; x < width; x++) {
//           const index = (y * width + x) * 4;  // RGBA is 4 bytes
//           const r = data[index];    // Red
//           const g = data[index + 1];  // Green
//           const b = data[index + 2];  // Blue

//           // Calculate grayscale value using luminosity formula
//           const gray = 0.299 * r + 0.587 * g + 0.114 * b;

//           // Convert to black or white using a threshold (128)
//           monochromeData[y * width + x] = gray < 128 ? 1 : 0;
//       }
//   }
//   return monochromeData;
// }

// // Generate ESC/POS commands for printing the monochrome image
// function generateEscPosCommand(monochromeData, width, height) {
//   const byteWidth = Math.ceil(width / 8);  // 8 pixels per byte
//   const buffer = [];

//   // ESC/POS command to initialize the printer
//   buffer.push(0x1B, 0x40); // ESC @

//   // ESC/POS command to print raster bit image
//   buffer.push(0x1D, 0x76, 0x30, 0x00);  // ESC * (m = 0)

//   // Width and height in low/high byte
//   buffer.push(byteWidth & 0xFF, (byteWidth >> 8) & 0xFF);  // Width
//   buffer.push(height & 0xFF, (height >> 8) & 0xFF);        // Height

//   // Add bitmap data
//   for (let y = 0; y < height; y++) {
//       for (let x = 0; x < byteWidth; x++) {
//           let byte = 0;

//           for (let bit = 0; bit < 8; bit++) {
//               const pixelX = x * 8 + bit;
//               if (pixelX < width && monochromeData[y * width + pixelX] === 1) {
//                   byte |= (0x80 >> bit);
//               }
//           }
//           buffer.push(byte);
//       }
//   }

//   // Feed 5 lines after printing
//   buffer.push(0x1B, 0x64, 0x05);  // ESC d n (n = 5)

//   return new Uint8Array(buffer);
// }


// // how to Uses
// const base64Image = "your-base64-encoded-image-string";

// base64ToEscPos(base64Image)
//   .then(escPosBuffer => {
//       console.log("ESC/POS Buffer:", escPosBuffer);

//       // Now you can send this buffer to the printer
//       // For example, via WebUSB or a USB interface in a node.js environment
//   })
//   .catch(error => {
//       console.error("Error:", error);
//   });

// // send to WebUSB
// async function sendESCPOSCommands(buffer) {
// try {
//   // Request permission from the user to access USB devices
//   const device = await navigator.usb.requestDevice({ filters: [{ vendorId: 0x0471, productId: 0x0055 }] }); // Replace with your device's vendor ID and product ID

//   // Open a session with the device
//   await device.open({ autoRelease: true });

//   // Claim the interface and set configuration
//   await device.claimInterface(0);
//   await device.selectConfiguration(1);

//   // Create a data transfer endpoint and send the ESC/POS commands
//   const endpoint = device.inEndpoint(0); // Replace with your endpoint number
//   await endpoint.transferIn(buffer.byteLength);
//   await endpoint.transferOut(buffer);

//   // Release the interface and close the session
//   await device.releaseInterface(0);
//   await device.close();

//   console.log("ESC/POS commands sent successfully!");
// } catch (error) {
//   console.error("Error sending ESC/POS commands:", error);
// }
// }


// export default async function webusb(img) {
//   var buf = await base64ToEscPos(img);
//   sendESCPOSCommands(buf)
// }

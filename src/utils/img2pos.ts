// 生成 ESC/POS 命令 , 發票圖片

export default function base64ToEscPos(base64Image) {
  return new Promise((resolve, reject) => {
      // Create an image element to load the base64 string
      const img = new Image();
      img.src = `data:image/png;base64,${base64Image}`;

      img.onload = () => {
          // Create a canvas to draw the image
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');

          // Set canvas dimensions to match the image
          canvas.width = img.width;
          canvas.height = img.height;

          // Draw the image onto the canvas
          ctx.drawImage(img, 0, 0);

          // Convert the image to monochrome
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const monochromeData = convertToMonochrome(imageData);

          // Generate ESC/POS commands from the monochrome image data
          const escPosBuffer = generateEscPosCommand(monochromeData, canvas.width, canvas.height);

          resolve(escPosBuffer);
      };

      img.onerror = (err) => {
          reject(`Error loading image: ${err}`);
      };
  });
}

// Convert image data to monochrome (black and white)
function convertToMonochrome(imageData) {
  const { width, height, data } = imageData;
  const monochromeData = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
          const index = (y * width + x) * 4;  // RGBA is 4 bytes
          const r = data[index];    // Red
          const g = data[index + 1];  // Green
          const b = data[index + 2];  // Blue

          // Calculate grayscale value using luminosity formula
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;

          // Convert to black or white using a threshold (128)
          monochromeData[y * width + x] = gray < 128 ? 1 : 0;
      }
  }
  return monochromeData;
}

// Generate ESC/POS commands for printing the monochrome image
function generateEscPosCommand(monochromeData, width, height) {
  const byteWidth = Math.ceil(width / 8);  // 8 pixels per byte
  const buffer = [];

  // ESC/POS command to initialize the printer
  buffer.push(0x1B, 0x40); // ESC @
  //buffer.push(0x1D, 0x56, 0x42, 0x00);
// 直接先吐錢箱，再印紙
//buffer.push(0x0d,0x0a,0x1D, 0x56, 0x01);
//開錢箱放到前面去了
//buffer.push(0x1B, 0x70, 0x00, 0x19, 0xFA); // kickoff cash drawer
//buffer.push(0x1B, 0x70, 0x01, 0x19, 0xFA); // pin 5
  //buffer.push( 0x1B,0x45,0x20);
  // ESC/POS command to print raster bit image
  buffer.push(0x1D, 0x76, 0x30, 0x00);  // ESC * (m = 0)

  // Width and height in low/high byte
  buffer.push(byteWidth & 0xFF, (byteWidth >> 8) & 0xFF);  // Width
  buffer.push(height & 0xFF, (height >> 8) & 0xFF);        // Height

  // Add bitmap data
  for (let y = 0; y < height; y++) {
      for (let x = 0; x < byteWidth; x++) {
          let byte = 0;

          for (let bit = 0; bit < 8; bit++) {
              const pixelX = x * 8 + bit;
              if (pixelX < width && monochromeData[y * width + pixelX] === 1) {
                  byte |= (0x80 >> bit);
              }
          }
          buffer.push(byte);
      }
  }

  // Feed 5 lines after printing
  buffer.push(0x1B, 0x64, 0x03);  // ESC d n (n = 5)
  buffer.push(0x0d,0x0a,0x1D, 0x56, 0x01);
  // buffer.push(0x1B, 0x70, 0x00, 0x19, 0xFA); // kickoff cash drawer
  // buffer.push(0x1B, 0x70, 0x01, 0x19, 0xFA); // pin 5
  //buffer.push(0x10,0x14,0x00,0x00,0x00,); // 商米的錢箱
  buffer.push(0x1b,0x40);
    // _.PAPER = {
  //   PAPER_FULL_CUT: '\x1d\x56\x00', // Full cut paper
  //   PAPER_PART_CUT: '\x1d\x56\x01', // Partial cut paper
  //   PAPER_CUT_A: '\x1d\x56\x41', // Partial cut paper
  //   PAPER_CUT_B: '\x1d\x56\x42', // Partial cut paper
  // };

//console.log("I add cut command");
  return new Uint8Array(buffer);
 //return buffer;
}

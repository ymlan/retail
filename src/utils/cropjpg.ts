export default function cropBase64JpegAsync(base64Jpeg,cut) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = function () {
      const width = img.width;
      const height = img.height;

      const startY = 80 ;//Math.max(0, Math.min(height, 80));
      const endY = cut ? 840 : height-40;//Math.max(0, cut ? 1350 : height-40);
      const cropHeight = endY - startY;

      if (cropHeight <= 0) {
        reject(new Error("無效的 y1, y2 範圍"));
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = cropHeight;
      const ctx = canvas.getContext("2d");

      ctx.drawImage(
        img,
        0, startY, width, cropHeight,   // 從原圖取
        0, 0, width, cropHeight         // 畫到新圖
      );

      resolve(canvas.toDataURL("image/jpeg"));
    };

    img.onerror = function () {
      reject(new Error("圖片載入失敗"));
    };

    img.src = "data:image/jpeg;base64," + base64Jpeg;
  });
}

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

function detectedMime(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "image/jpeg";
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export function decodeScreenshot(imageData, mimeType) {
  if (typeof imageData !== "string" || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageData) || imageData.length % 4 !== 0) return null;
  const buffer = Buffer.from(imageData, "base64");
  if (!buffer.length || buffer.length > MAX_IMAGE_BYTES || buffer.toString("base64") !== imageData) return null;
  return detectedMime(buffer) === mimeType ? buffer : null;
}

export { MAX_IMAGE_BYTES };

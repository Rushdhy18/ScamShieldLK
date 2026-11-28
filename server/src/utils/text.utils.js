export const MAX_MESSAGE_LENGTH = 5000;

export function normalizeMessage(message) {
  if (typeof message !== "string" || message.length > MAX_MESSAGE_LENGTH) return "";
  return message.trim().normalize("NFC").toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^\S\r\n]+/g, " ");
}

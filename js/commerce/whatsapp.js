const NUMBER = /^\d{10,15}$/;

export function isWhatsAppEnabled(config) {
  return Boolean(
    config &&
      config.whatsappEnabled === true &&
      config.whatsappConfirmed === true &&
      typeof config.whatsappNumber === "string" &&
      NUMBER.test(config.whatsappNumber)
  );
}

export function buildWhatsAppUrl(config, message) {
  if (!isWhatsAppEnabled(config)) return null;
  if (typeof message !== "string" || !message.trim()) return null;
  return `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function validateWhatsAppNumber(value) {
  return typeof value === "string" && NUMBER.test(value);
}

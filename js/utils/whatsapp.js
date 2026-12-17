import { formatPrice, truncateText } from "./formatters.js";

export const WHATSAPP_NUMBER_DISPLAY = "+91-9142812150";
export const WHATSAPP_NUMBER_DIGITS = "919142812150";

/**
 * Builds an absolute URL to the shop catalogue page without exposing any internal product IDs.
 * Works cleanly on custom domains, localhost, and GitHub Pages subpaths.
 * @returns {string}
 */
function buildShopCatalogueUrl() {
  const currentUrl = new URL(window.location.href);
  const path = currentUrl.pathname;

  let baseDir = path.substring(0, path.lastIndexOf("/") + 1);
  if (baseDir.endsWith("/admin/")) {
    baseDir = baseDir.slice(0, -6);
  }

  return new URL(`${baseDir}index.html`, currentUrl.origin).toString();
}

/**
 * Builds a WhatsApp click-to-chat URL with a pre-filled customer-friendly enquiry message.
 * Never includes internal product IDs or ?id= URL parameters.
 * @param {{ name: string, price: number, description?: string }} product
 * @returns {string}
 */
export function buildWhatsAppOrderUrl(product) {
  const lines = [
    "Hello Styajit Shop, I am interested in this product:",
    `Product: ${product.name}`,
    `Price: ${formatPrice(product.price)}`
  ];

  const shortDescription = truncateText(product.description, 160);
  if (shortDescription) {
    lines.push(`Description: ${shortDescription}`);
  }

  lines.push(`Shop Link: ${buildShopCatalogueUrl()}`);
  lines.push("Please share availability and order details.");

  return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/**
 * Builds a WhatsApp click-to-chat URL for general inquiries.
 * @param {string} [message]
 * @returns {string}
 */
export function buildWhatsAppGeneralUrl(message = "Hello Styajit Shop, I would like to inquire about your products.") {
  return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(message)}`;
}

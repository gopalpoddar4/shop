import { formatPrice } from "./formatters.js";

export const WHATSAPP_NUMBER_DISPLAY = "+91-9142812150";
export const WHATSAPP_NUMBER_DIGITS = "919142812150";

/**
 * Builds an absolute URL to the product details page for a given product ID.
 * Works cleanly on custom domains, localhost, and GitHub Pages subpaths.
 * @param {string} productId
 * @returns {string}
 */
export function buildProductDetailsUrl(productId) {
  const currentUrl = new URL(window.location.href);
  const path = currentUrl.pathname;

  let baseDir = path.substring(0, path.lastIndexOf("/") + 1);
  if (baseDir.endsWith("/admin/")) {
    baseDir = baseDir.slice(0, -6);
  }

  const target = new URL(`${baseDir}product.html`, currentUrl.origin);
  target.searchParams.set("id", productId);
  return target.toString();
}

/**
 * Builds a WhatsApp click-to-chat URL with a pre-filled product order message.
 * @param {{ id: string, name: string, price: number }} product
 * @returns {string}
 */
export function buildWhatsAppOrderUrl(product) {
  const productUrl = buildProductDetailsUrl(product.id);
  const message = [
    "Hello, I am interested in ordering this product.",
    `Product: ${product.name}`,
    `Price: ${formatPrice(product.price)}`,
    `Product ID: ${product.id}`,
    `Product Link: ${productUrl}`,
    "Please share more details."
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a WhatsApp click-to-chat URL for general inquiries.
 * @param {string} [message]
 * @returns {string}
 */
export function buildWhatsAppGeneralUrl(message = "Hello IT World, I would like to inquire about your products.") {
  return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(message)}`;
}

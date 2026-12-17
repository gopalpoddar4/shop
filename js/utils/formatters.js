/**
 * Formats a numeric price in Indian Rupees (INR).
 * @param {number|string} price
 * @returns {string}
 */
export function formatPrice(price) {
  const numeric = Number(price);
  if (!Number.isFinite(numeric)) {
    return "₹0";
  }

  const hasDecimals = Math.abs(numeric % 1) > 0.001;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  }).format(numeric);
}

/**
 * Truncates text cleanly to a maximum character length.
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncateText(text, maxLength = 120) {
  const value = String(text ?? "").trim();
  if (value.length <= maxLength) {
    return value;
  }
  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

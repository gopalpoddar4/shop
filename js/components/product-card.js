import { createElement } from "../utils/dom.js";
import { formatPrice, truncateText } from "../utils/formatters.js";
import { buildWhatsAppOrderUrl } from "../utils/whatsapp.js";

/**
 * Builds a single product card element using safe DOM APIs.
 * @param {{ id: string, name: string, price: number, description: string, imageUrl: string }} product
 * @param {string} [basePath="."]
 * @returns {HTMLElement}
 */
export function createProductCard(product, basePath = ".") {
  const fallbackImg = `${basePath}/assets/images/placeholder-product.svg`;
  const detailsHref = `${basePath}/product.html?id=${encodeURIComponent(product.id)}`;
  const whatsappHref = buildWhatsAppOrderUrl(product);

  const img = createElement("img", {
    className: "product-card-image",
    src: product.imageUrl || fallbackImg,
    alt: product.name || "Styajit Shop product",
    loading: "lazy"
  });

  img.addEventListener("error", () => {
    if (img.src !== fallbackImg) {
      img.src = fallbackImg;
    }
  });

  const mediaLink = createElement(
    "a",
    {
      href: detailsHref,
      className: "product-card-media",
      "aria-label": `View details for ${product.name}`
    },
    [img]
  );

  const titleEl = createElement("h3", {
    className: "product-card-title",
    textContent: product.name
  });

  const priceEl = createElement("div", {
    className: "product-card-price",
    textContent: formatPrice(product.price)
  });

  const descEl = createElement("p", {
    className: "product-card-desc",
    textContent: truncateText(product.description, 100)
  });

  const viewDetailsBtn = createElement(
    "a",
    {
      href: detailsHref,
      className: "btn btn-secondary btn-sm"
    },
    ["View Details"]
  );

  const whatsappBtn = createElement("a", {
    href: whatsappHref,
    target: "_blank",
    rel: "noopener noreferrer",
    className: "btn btn-whatsapp btn-sm",
    "aria-label": `Order ${product.name} on WhatsApp`
  });

  whatsappBtn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
    </svg>
    <span>WhatsApp</span>
  `;

  const actionsEl = createElement("div", { className: "product-card-actions" }, [
    viewDetailsBtn,
    whatsappBtn
  ]);

  const bodyEl = createElement("div", { className: "product-card-body" }, [
    titleEl,
    priceEl,
    descEl,
    actionsEl
  ]);

  return createElement("article", { className: "product-card" }, [mediaLink, bodyEl]);
}

/**
 * Generates loading skeleton card elements while products are being fetched.
 * @param {number} [count=6]
 * @returns {DocumentFragment}
 */
export function createProductSkeletons(count = 6) {
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    const card = createElement("div", {
      className: "skeleton-card",
      "aria-hidden": "true"
    });
    card.innerHTML = `
      <div class="skeleton skeleton-media"></div>
      <div class="skeleton skeleton-line medium"></div>
      <div class="skeleton skeleton-line short"></div>
      <div class="skeleton skeleton-line"></div>
    `;
    fragment.appendChild(card);
  }
  return fragment;
}

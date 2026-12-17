import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { fetchProductById } from "../services/product-service.js";
import { formatPrice } from "../utils/formatters.js";
import { buildWhatsAppOrderUrl } from "../utils/whatsapp.js";
import { createElement } from "../utils/dom.js";

renderHeader({ activePage: "home", basePath: "." });
renderFooter({ basePath: "." });

const container = document.getElementById("product-detail-container");
const breadcrumbName = document.getElementById("breadcrumb-product-name");

function showLoading() {
  container.innerHTML = `
    <div class="card product-detail-skeleton" aria-hidden="true">
      <div class="skeleton" style="aspect-ratio: 4/3; border-radius: var(--radius-lg);"></div>
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <div class="skeleton" style="height: 24px; width: 35%;"></div>
        <div class="skeleton" style="height: 36px; width: 80%;"></div>
        <div class="skeleton" style="height: 32px; width: 30%;"></div>
        <div class="skeleton" style="height: 16px; width: 100%;"></div>
        <div class="skeleton" style="height: 16px; width: 92%;"></div>
        <div class="skeleton" style="height: 16px; width: 70%;"></div>
      </div>
    </div>
  `;
}

function showErrorState(title, message) {
  container.innerHTML = "";
  breadcrumbName.textContent = "Not Found";

  const iconEl = createElement("div", { className: "state-icon" });
  iconEl.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  `;

  const box = createElement("div", { className: "state-box is-error" }, [
    iconEl,
    createElement("h1", { className: "state-title", textContent: title }),
    createElement("p", { className: "state-message", textContent: message }),
    createElement("a", {
      href: "./index.html",
      className: "btn btn-primary",
      textContent: "Back to Catalogue"
    })
  ]);

  container.appendChild(box);
}

function renderProductDetails(product) {
  container.innerHTML = "";
  document.title = `${product.name} — Styajit Shop`;
  breadcrumbName.textContent = product.name;

  const fallbackImg = "./assets/images/placeholder-product.svg";
  const imgEl = createElement("img", {
    className: "product-detail-image",
    src: product.imageUrl || fallbackImg,
    alt: product.name
  });

  imgEl.addEventListener("error", () => {
    if (imgEl.src !== fallbackImg) {
      imgEl.src = fallbackImg;
    }
  });

  const mediaBox = createElement("div", { className: "product-detail-media" }, [imgEl]);

  const idBadge = createElement("span", {
    className: "product-id-badge",
    textContent: `Product ID: ${product.id}`
  });

  const titleEl = createElement("h1", {
    className: "product-detail-title",
    textContent: product.name
  });

  const priceEl = createElement("div", {
    className: "product-detail-price",
    textContent: formatPrice(product.price)
  });

  const descLabel = createElement("h2", {
    className: "product-detail-desc-label",
    textContent: "Description"
  });

  const descEl = createElement("p", {
    className: "product-detail-desc",
    textContent: product.description
  });

  const whatsappBtn = createElement("a", {
    href: buildWhatsAppOrderUrl(product),
    target: "_blank",
    rel: "noopener noreferrer",
    className: "btn btn-whatsapp btn-lg"
  });
  whatsappBtn.innerHTML = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
    </svg>
    <span>Order on WhatsApp</span>
  `;

  const backBtn = createElement("a", {
    href: "./index.html",
    className: "btn btn-secondary btn-lg",
    textContent: "Back to Products"
  });

  const actionsBox = createElement("div", { className: "product-detail-actions" }, [
    whatsappBtn,
    backBtn
  ]);

  const noteBox = createElement("div", { className: "order-note-box" });
  noteBox.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; margin-top:2px;" aria-hidden="true">
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M12 16v-4"></path>
      <path d="M12 8h.01"></path>
    </svg>
    <span>Clicking <strong>Order on WhatsApp</strong> opens WhatsApp with this product's name, price, and ID pre-filled so you only need to press Send.</span>
  `;

  const infoCol = createElement("div", { className: "product-detail-info" }, [
    idBadge,
    titleEl,
    priceEl,
    createElement("hr", { className: "product-detail-divider" }),
    descLabel,
    descEl,
    actionsBox,
    noteBox
  ]);

  const card = createElement("article", { className: "card product-detail-card" }, [
    mediaBox,
    infoCol
  ]);

  container.appendChild(card);
}

async function initProductPage() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id")?.trim();

  if (!productId) {
    showErrorState(
      "Missing Product ID",
      "No product was specified in the URL. Please select a product from the catalogue."
    );
    return;
  }

  showLoading();

  try {
    const product = await fetchProductById(productId);
    if (!product) {
      showErrorState(
        "Product Not Found",
        "This product may have been removed or the product ID in the link is invalid."
      );
      return;
    }

    renderProductDetails(product);
  } catch (error) {
    showErrorState(
      "Unable to Load Product",
      error.message || "An error occurred while loading the product details."
    );
  }
}

initProductPage();

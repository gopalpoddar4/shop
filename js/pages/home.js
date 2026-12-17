import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { createProductCard, createProductSkeletons } from "../components/product-card.js";
import { fetchAllProducts } from "../services/product-service.js";
import { createElement } from "../utils/dom.js";

renderHeader({ activePage: "home", basePath: "." });
renderFooter({ basePath: "." });

const searchInput = document.getElementById("product-search");
const searchClearBtn = document.getElementById("search-clear-btn");
const catalogCount = document.getElementById("catalog-count");
const catalogState = document.getElementById("catalog-state");
const productGrid = document.getElementById("product-grid");

let allProducts = [];

function showLoadingState() {
  catalogState.innerHTML = "";
  productGrid.innerHTML = "";
  productGrid.appendChild(createProductSkeletons(6));
  catalogCount.textContent = "Loading products...";
}

function showStateBox({ title, message, isError = false, actionLabel = "", onAction = null }) {
  productGrid.innerHTML = "";
  catalogState.innerHTML = "";

  const iconSvg = isError
    ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`;

  const iconEl = createElement("div", { className: "state-icon" });
  iconEl.innerHTML = iconSvg;

  const children = [
    iconEl,
    createElement("h3", { className: "state-title", textContent: title }),
    createElement("p", { className: "state-message", textContent: message })
  ];

  if (actionLabel && typeof onAction === "function") {
    children.push(
      createElement("button", {
        type: "button",
        className: "btn btn-primary btn-sm",
        textContent: actionLabel,
        onClick: onAction
      })
    );
  }

  const box = createElement(
    "div",
    { className: `state-box ${isError ? "is-error" : ""}`.trim() },
    children
  );

  catalogState.appendChild(box);
}

function renderProducts(products, query = "") {
  catalogState.innerHTML = "";
  productGrid.innerHTML = "";

  const totalCount = allProducts.length;

  if (totalCount === 0) {
    catalogCount.textContent = "0 products available";
    showStateBox({
      title: "No Products Yet",
      message: "Our household and kitchen product catalogue is being updated. Please check back soon or message us on WhatsApp."
    });
    return;
  }

  if (products.length === 0) {
    catalogCount.textContent = `0 of ${totalCount} products`;
    showStateBox({
      title: "No Matching Products",
      message: `We couldn't find any products matching "${query}". Try a different keyword.`,
      actionLabel: "Clear Search",
      onAction: () => {
        searchInput.value = "";
        handleSearch();
        searchInput.focus();
      }
    });
    return;
  }

  catalogCount.textContent =
    query.trim().length > 0
      ? `Showing ${products.length} of ${totalCount} products`
      : `${totalCount} ${totalCount === 1 ? "product" : "products"} available`;

  const fragment = document.createDocumentFragment();
  for (const product of products) {
    fragment.appendChild(createProductCard(product, "."));
  }
  productGrid.appendChild(fragment);
}

function handleSearch() {
  const query = searchInput.value.trim().toLowerCase();
  searchClearBtn.classList.toggle("hidden", query.length === 0);

  if (!query) {
    renderProducts(allProducts, "");
    return;
  }

  const filtered = allProducts.filter((product) => {
    const nameMatch = product.name.toLowerCase().includes(query);
    const descMatch = product.description.toLowerCase().includes(query);
    const idMatch = product.id.toLowerCase().includes(query);
    return nameMatch || descMatch || idMatch;
  });

  renderProducts(filtered, searchInput.value.trim());
}

async function loadCatalog() {
  showLoadingState();
  try {
    allProducts = await fetchAllProducts();
    handleSearch();
  } catch (error) {
    catalogCount.textContent = "Unable to load catalogue";
    showStateBox({
      title: "Unable to Load Products",
      message: error.message || "An unexpected error occurred while connecting to the database.",
      isError: true,
      actionLabel: "Retry",
      onAction: loadCatalog
    });
  }
}

searchInput.addEventListener("input", handleSearch);
searchClearBtn.addEventListener("click", () => {
  searchInput.value = "";
  handleSearch();
  searchInput.focus();
});

loadCatalog();

import { requireAdminAuth, logoutAdmin } from "../services/admin-service.js";
import {
  fetchAllProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from "../services/product-service.js";
import { validateProductInput, isValidHttpUrl } from "../utils/validators.js";
import { formatPrice } from "../utils/formatters.js";
import { createElement, setButtonLoading } from "../utils/dom.js";
import { showToast } from "../components/toast.js";

// Protect dashboard from unauthenticated access before revealing page
const adminSession = requireAdminAuth("./login.html");
if (!adminSession) {
  throw new Error("Unauthorized access redirected to login.");
}
document.body.style.visibility = "visible";

const FALLBACK_IMAGE = "../assets/images/placeholder-product.svg";

// Header & Overview Elements
const sessionEmailEl = document.getElementById("admin-session-email");
const logoutBtn = document.getElementById("logout-btn");
const statTotalProductsEl = document.getElementById("stat-total-products");

// Add Form Elements
const addForm = document.getElementById("add-product-form");
const addNameInput = document.getElementById("add-name");
const addPriceInput = document.getElementById("add-price");
const addDescInput = document.getElementById("add-description");
const addImageUrlInput = document.getElementById("add-image-url");
const addImagePreview = document.getElementById("add-image-preview");
const addSubmitBtn = document.getElementById("add-submit-btn");

// Manage Products Elements
const adminSearchInput = document.getElementById("admin-search");
const adminProductCount = document.getElementById("admin-product-count");
const refreshBtn = document.getElementById("refresh-products-btn");
const stateContainer = document.getElementById("admin-products-state");
const mobileCardsContainer = document.getElementById("admin-product-cards");
const tableWrap = document.getElementById("admin-table-wrap");
const tableBody = document.getElementById("admin-table-body");

// Edit Modal Elements
const editModal = document.getElementById("edit-modal");
const editForm = document.getElementById("edit-product-form");
const editIdInput = document.getElementById("edit-product-id");
const editIdDisplay = document.getElementById("edit-id-display");
const editNameInput = document.getElementById("edit-name");
const editPriceInput = document.getElementById("edit-price");
const editDescInput = document.getElementById("edit-description");
const editImageUrlInput = document.getElementById("edit-image-url");
const editImagePreview = document.getElementById("edit-image-preview");
const editSaveBtn = document.getElementById("edit-save-btn");
const editCloseBtn = document.getElementById("edit-modal-close");
const editCancelBtn = document.getElementById("edit-cancel-btn");

// Delete Modal Elements
const deleteModal = document.getElementById("delete-modal");
const deleteProductNameEl = document.getElementById("delete-product-name");
const deleteConfirmBtn = document.getElementById("delete-confirm-btn");
const deleteCloseBtn = document.getElementById("delete-modal-close");
const deleteCancelBtn = document.getElementById("delete-cancel-btn");

sessionEmailEl.textContent = adminSession.email;

let allProducts = [];
let pendingDeleteProduct = null;
let isAdding = false;
let isEditing = false;
let isDeleting = false;

function setFieldError(inputEl, errorId, message) {
  const errorEl = document.getElementById(errorId);
  if (!inputEl || !errorEl) return;

  if (message) {
    inputEl.classList.add("is-invalid");
    errorEl.textContent = message;
    errorEl.classList.remove("hidden");
  } else {
    inputEl.classList.remove("is-invalid");
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
  }
}

function bindImagePreview(inputEl, previewEl) {
  const updatePreview = () => {
    const url = inputEl.value.trim();
    previewEl.src = isValidHttpUrl(url) ? url : FALLBACK_IMAGE;
  };
  previewEl.addEventListener("error", () => {
    if (previewEl.src !== FALLBACK_IMAGE) {
      previewEl.src = FALLBACK_IMAGE;
    }
  });
  inputEl.addEventListener("input", updatePreview);
}

bindImagePreview(addImageUrlInput, addImagePreview);
bindImagePreview(editImageUrlInput, editImagePreview);

function showState({ title, message, isError = false }) {
  mobileCardsContainer.innerHTML = "";
  tableBody.innerHTML = "";
  tableWrap.classList.add("hidden");
  stateContainer.innerHTML = "";

  const box = createElement("div", { className: `state-box ${isError ? "is-error" : ""}`.trim() }, [
    createElement("h3", { className: "state-title", textContent: title }),
    createElement("p", { className: "state-message", textContent: message })
  ]);
  stateContainer.appendChild(box);
}

function createSafeThumb(imageUrl, altText, className) {
  const img = createElement("img", {
    className,
    src: imageUrl || FALLBACK_IMAGE,
    alt: altText || "Product thumbnail",
    loading: "lazy"
  });
  img.addEventListener("error", () => {
    if (img.src !== FALLBACK_IMAGE) {
      img.src = FALLBACK_IMAGE;
    }
  });
  return img;
}

function renderProductsList() {
  const query = adminSearchInput.value.trim().toLowerCase();
  const filtered = query
    ? allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.id.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      )
    : allProducts;

  statTotalProductsEl.textContent = String(allProducts.length);
  adminProductCount.textContent =
    query
      ? `Showing ${filtered.length} of ${allProducts.length} products`
      : `${allProducts.length} ${allProducts.length === 1 ? "product" : "products"}`;

  if (allProducts.length === 0) {
    showState({
      title: "No Products Added Yet",
      message: "Use the Add Product form to publish your first product to Styajit Shop."
    });
    return;
  }

  if (filtered.length === 0) {
    showState({
      title: "No Matching Products",
      message: `No products matched "${adminSearchInput.value.trim()}".`
    });
    return;
  }

  stateContainer.innerHTML = "";
  mobileCardsContainer.innerHTML = "";
  tableBody.innerHTML = "";
  tableWrap.classList.remove("hidden");

  const mobileFragment = document.createDocumentFragment();
  const tableFragment = document.createDocumentFragment();

  for (const product of filtered) {
    const viewHref = `../product.html?id=${encodeURIComponent(product.id)}`;

    // Mobile card
    const card = createElement("article", { className: "admin-product-item" }, [
      createElement("div", { className: "admin-item-top" }, [
        createSafeThumb(product.imageUrl, product.name, "admin-thumb"),
        createElement("div", { className: "admin-item-meta" }, [
          createElement("div", { className: "admin-item-name", textContent: product.name }),
          createElement("div", { className: "admin-item-price", textContent: formatPrice(product.price) }),
          createElement("div", { className: "admin-item-id", textContent: `ID: ${product.id}` })
        ])
      ]),
      createElement("p", { className: "admin-item-desc", textContent: product.description }),
      createElement("div", { className: "admin-item-actions" }, [
        createElement("a", {
          href: viewHref,
          target: "_blank",
          rel: "noopener noreferrer",
          className: "btn btn-secondary btn-sm",
          textContent: "View"
        }),
        createElement("button", {
          type: "button",
          className: "btn btn-outline-primary btn-sm",
          textContent: "Edit",
          onClick: () => openEditModal(product)
        }),
        createElement("button", {
          type: "button",
          className: "btn btn-danger btn-sm",
          textContent: "Delete",
          onClick: () => openDeleteModal(product)
        })
      ])
    ]);
    mobileFragment.appendChild(card);

    // Desktop table row
    const row = createElement("tr", {}, [
      createElement("td", {}, [
        createElement("div", { className: "table-product-cell" }, [
          createSafeThumb(product.imageUrl, product.name, "admin-thumb"),
          createElement("div", {}, [
            createElement("div", { className: "admin-item-name", textContent: product.name }),
            createElement("div", { className: "admin-item-desc", textContent: product.description })
          ])
        ])
      ]),
      createElement("td", {}, [
        createElement("span", { className: "admin-item-id", textContent: product.id })
      ]),
      createElement("td", {}, [
        createElement("span", { className: "admin-item-price", textContent: formatPrice(product.price) })
      ]),
      createElement("td", {}, [
        createElement("div", { className: "table-actions" }, [
          createElement("a", {
            href: viewHref,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "btn btn-secondary btn-sm",
            textContent: "View"
          }),
          createElement("button", {
            type: "button",
            className: "btn btn-outline-primary btn-sm",
            textContent: "Edit",
            onClick: () => openEditModal(product)
          }),
          createElement("button", {
            type: "button",
            className: "btn btn-danger btn-sm",
            textContent: "Delete",
            onClick: () => openDeleteModal(product)
          })
        ])
      ])
    ]);
    tableFragment.appendChild(row);
  }

  mobileCardsContainer.appendChild(mobileFragment);
  tableBody.appendChild(tableFragment);
}

async function loadProducts() {
  adminProductCount.textContent = "Loading products...";
  try {
    allProducts = await fetchAllProducts();
    renderProductsList();
  } catch (error) {
    adminProductCount.textContent = "Error";
    showState({
      title: "Unable to Load Products",
      message: error.message || "Failed to fetch products from Firebase Realtime Database.",
      isError: true
    });
  }
}

// Add Product Handler
addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isAdding) return;

  const validation = validateProductInput({
    name: addNameInput.value,
    price: addPriceInput.value,
    description: addDescInput.value,
    imageUrl: addImageUrlInput.value
  });

  setFieldError(addNameInput, "add-name-error", validation.errors.name || "");
  setFieldError(addPriceInput, "add-price-error", validation.errors.price || "");
  setFieldError(addDescInput, "add-description-error", validation.errors.description || "");
  setFieldError(addImageUrlInput, "add-image-url-error", validation.errors.imageUrl || "");

  if (!validation.valid) return;

  isAdding = true;
  setButtonLoading(addSubmitBtn, true, "Adding Product...");

  try {
    await createProduct(validation.sanitized);
    addForm.reset();
    addImagePreview.src = FALLBACK_IMAGE;
    showToast("Product added successfully.", "success");
    await loadProducts();
  } catch (error) {
    showToast(error.message || "Failed to add product.", "error");
  } finally {
    setButtonLoading(addSubmitBtn, false);
    isAdding = false;
  }
});

// Edit Modal Handlers
function openEditModal(product) {
  editIdInput.value = product.id;
  editIdDisplay.textContent = `Product ID: ${product.id}`;
  editNameInput.value = product.name;
  editPriceInput.value = String(product.price);
  editDescInput.value = product.description;
  editImageUrlInput.value = product.imageUrl;
  editImagePreview.src = isValidHttpUrl(product.imageUrl) ? product.imageUrl : FALLBACK_IMAGE;

  setFieldError(editNameInput, "edit-name-error", "");
  setFieldError(editPriceInput, "edit-price-error", "");
  setFieldError(editDescInput, "edit-description-error", "");
  setFieldError(editImageUrlInput, "edit-image-url-error", "");

  editModal.classList.remove("hidden");
  editNameInput.focus();
}

function closeEditModal() {
  if (isEditing) return;
  editModal.classList.add("hidden");
}

editCloseBtn.addEventListener("click", closeEditModal);
editCancelBtn.addEventListener("click", closeEditModal);
editModal.addEventListener("click", (event) => {
  if (event.target === editModal) closeEditModal();
});

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isEditing) return;

  const productId = editIdInput.value.trim();
  const validation = validateProductInput({
    name: editNameInput.value,
    price: editPriceInput.value,
    description: editDescInput.value,
    imageUrl: editImageUrlInput.value
  });

  setFieldError(editNameInput, "edit-name-error", validation.errors.name || "");
  setFieldError(editPriceInput, "edit-price-error", validation.errors.price || "");
  setFieldError(editDescInput, "edit-description-error", validation.errors.description || "");
  setFieldError(editImageUrlInput, "edit-image-url-error", validation.errors.imageUrl || "");

  if (!validation.valid) return;

  isEditing = true;
  setButtonLoading(editSaveBtn, true, "Saving...");

  try {
    await updateProduct(productId, validation.sanitized);
    editModal.classList.add("hidden");
    showToast("Product updated successfully.", "success");
    await loadProducts();
  } catch (error) {
    showToast(error.message || "Failed to update product.", "error");
  } finally {
    setButtonLoading(editSaveBtn, false);
    isEditing = false;
  }
});

// Delete Modal Handlers
function openDeleteModal(product) {
  pendingDeleteProduct = product;
  deleteProductNameEl.textContent = `${product.name} (${product.id})`;
  deleteModal.classList.remove("hidden");
  deleteConfirmBtn.focus();
}

function closeDeleteModal() {
  if (isDeleting) return;
  pendingDeleteProduct = null;
  deleteModal.classList.add("hidden");
}

deleteCloseBtn.addEventListener("click", closeDeleteModal);
deleteCancelBtn.addEventListener("click", closeDeleteModal);
deleteModal.addEventListener("click", (event) => {
  if (event.target === deleteModal) closeDeleteModal();
});

deleteConfirmBtn.addEventListener("click", async () => {
  if (isDeleting || !pendingDeleteProduct) return;

  isDeleting = true;
  setButtonLoading(deleteConfirmBtn, true, "Deleting...");

  try {
    await deleteProduct(pendingDeleteProduct.id);
    pendingDeleteProduct = null;
    deleteModal.classList.add("hidden");
    showToast("Product deleted permanently.", "success");
    await loadProducts();
  } catch (error) {
    showToast(error.message || "Failed to delete product.", "error");
  } finally {
    setButtonLoading(deleteConfirmBtn, false);
    isDeleting = false;
  }
});

// Keyboard Escape closes open modals
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!editModal.classList.contains("hidden")) closeEditModal();
  if (!deleteModal.classList.contains("hidden")) closeDeleteModal();
});

// Search, Refresh, Logout
adminSearchInput.addEventListener("input", renderProductsList);
refreshBtn.addEventListener("click", loadProducts);
logoutBtn.addEventListener("click", () => {
  logoutAdmin();
  window.location.replace("./login.html");
});

loadProducts();

import {
  ref,
  get,
  set,
  push,
  remove
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";
import { db, isFirebaseConfigured } from "../firebase/firebase-config.js";

const PRODUCTS_PATH = "products";

/**
 * Ensures Firebase is configured before executing database operations.
 */
function ensureDatabaseReady() {
  if (!isFirebaseConfigured() || !db) {
    const error = new Error(
      "Firebase is not configured yet. Update js/firebase/firebase-config.js with your Firebase Realtime Database credentials."
    );
    error.code = "FIREBASE_NOT_CONFIGURED";
    throw error;
  }
}

/**
 * Normalizes a product record to strictly match the required 5-field schema:
 * { id, name, price, description, imageUrl }
 * @param {string} key
 * @param {Record<string, any>} raw
 * @returns {{ id: string, name: string, price: number, description: string, imageUrl: string }}
 */
function normalizeProduct(key, raw) {
  return {
    id: String(raw?.id || key),
    name: String(raw?.name ?? ""),
    price: Number(raw?.price ?? 0),
    description: String(raw?.description ?? ""),
    imageUrl: String(raw?.imageUrl ?? "")
  };
}

/**
 * Fetches all products stored under /products in Firebase Realtime Database.
 * @returns {Promise<Array<{ id: string, name: string, price: number, description: string, imageUrl: string }>>}
 */
export async function fetchAllProducts() {
  ensureDatabaseReady();
  try {
    const snapshot = await get(ref(db, PRODUCTS_PATH));
    if (!snapshot.exists()) {
      return [];
    }

    const data = snapshot.val();
    if (!data || typeof data !== "object") {
      return [];
    }

    return Object.entries(data)
      .filter(([, value]) => value && typeof value === "object")
      .map(([key, value]) => normalizeProduct(key, value));
  } catch (error) {
    if (error.code === "FIREBASE_NOT_CONFIGURED") throw error;
    throw new Error(`Unable to load products from database: ${error.message}`);
  }
}

/**
 * Fetches a single product by its unique ID from /products/{productId}.
 * @param {string} productId
 * @returns {Promise<{ id: string, name: string, price: number, description: string, imageUrl: string }|null>}
 */
export async function fetchProductById(productId) {
  ensureDatabaseReady();
  const cleanId = String(productId ?? "").trim();
  if (!cleanId) {
    return null;
  }

  // Reject characters disallowed in Firebase Realtime Database paths
  if (/[.#$\[\]/]/.test(cleanId)) {
    return null;
  }

  try {
    const snapshot = await get(ref(db, `${PRODUCTS_PATH}/${cleanId}`));
    if (!snapshot.exists()) {
      return null;
    }

    const value = snapshot.val();
    if (!value || typeof value !== "object") {
      return null;
    }

    return normalizeProduct(cleanId, value);
  } catch (error) {
    if (error.code === "FIREBASE_NOT_CONFIGURED") throw error;
    throw new Error(`Unable to fetch product details: ${error.message}`);
  }
}

/**
 * Creates a new product with a unique Firebase key under /products/{productId}.
 * Stores strictly: { id, name, price, description, imageUrl }.
 * @param {{ name: string, price: number, description: string, imageUrl: string }} productInput
 * @returns {Promise<{ id: string, name: string, price: number, description: string, imageUrl: string }>}
 */
export async function createProduct(productInput) {
  ensureDatabaseReady();
  try {
    const newProductRef = push(ref(db, PRODUCTS_PATH));
    const productId = newProductRef.key;

    if (!productId) {
      throw new Error("Failed to generate a unique product ID.");
    }

    const productRecord = {
      id: productId,
      name: productInput.name,
      price: Number(productInput.price),
      description: productInput.description,
      imageUrl: productInput.imageUrl
    };

    await set(newProductRef, productRecord);
    return productRecord;
  } catch (error) {
    if (error.code === "FIREBASE_NOT_CONFIGURED") throw error;
    throw new Error(`Failed to add product: ${error.message}`);
  }
}

/**
 * Updates an existing product under /products/{productId} without changing its ID
 * or adding extra fields.
 * @param {string} productId
 * @param {{ name: string, price: number, description: string, imageUrl: string }} productInput
 * @returns {Promise<{ id: string, name: string, price: number, description: string, imageUrl: string }>}
 */
export async function updateProduct(productId, productInput) {
  ensureDatabaseReady();
  const cleanId = String(productId ?? "").trim();
  if (!cleanId) {
    throw new Error("Product ID is required for updating.");
  }

  try {
    const productRef = ref(db, `${PRODUCTS_PATH}/${cleanId}`);
    const existing = await get(productRef);
    if (!existing.exists()) {
      throw new Error("Product no longer exists in the database.");
    }

    const updatedRecord = {
      id: cleanId,
      name: productInput.name,
      price: Number(productInput.price),
      description: productInput.description,
      imageUrl: productInput.imageUrl
    };

    await set(productRef, updatedRecord);
    return updatedRecord;
  } catch (error) {
    if (error.code === "FIREBASE_NOT_CONFIGURED") throw error;
    throw new Error(`Failed to update product: ${error.message}`);
  }
}

/**
 * Permanently deletes a product from /products/{productId}.
 * @param {string} productId
 * @returns {Promise<void>}
 */
export async function deleteProduct(productId) {
  ensureDatabaseReady();
  const cleanId = String(productId ?? "").trim();
  if (!cleanId) {
    throw new Error("Product ID is required for deletion.");
  }

  try {
    await remove(ref(db, `${PRODUCTS_PATH}/${cleanId}`));
  } catch (error) {
    if (error.code === "FIREBASE_NOT_CONFIGURED") throw error;
    throw new Error(`Failed to delete product: ${error.message}`);
  }
}

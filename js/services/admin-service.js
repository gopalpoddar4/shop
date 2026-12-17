import { ref, get } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";
import { db, isFirebaseConfigured } from "../firebase/firebase-config.js";

/**
 * IMPORTANT SECURITY NOTE:
 * This module implements a prototype-style client-side credential verification
 * against the /admin node in Firebase Realtime Database, as specified for this project.
 * It is NOT secure for production environments because database reads and client-side
 * checks can potentially be inspected or accessed by website visitors.
 * Do not treat client-side verification as production-grade authentication.
 */

const ADMIN_PATH = "admin";
const SESSION_STORAGE_KEY = "itworld_admin_session";

/**
 * Verifies admin email and password against /admin in Firebase Realtime Database.
 * Stores active session in sessionStorage on success.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ email: string, loggedInAt: number }>}
 */
export async function loginAdmin(email, password) {
  if (!isFirebaseConfigured() || !db) {
    const error = new Error(
      "Firebase is not configured yet. Update js/firebase/firebase-config.js before signing in."
    );
    error.code = "FIREBASE_NOT_CONFIGURED";
    throw error;
  }

  let snapshot;
  try {
    snapshot = await get(ref(db, ADMIN_PATH));
  } catch (error) {
    throw new Error(`Unable to verify credentials with Firebase: ${error.message}`);
  }

  if (!snapshot.exists()) {
    throw new Error("Admin credentials record (/admin) was not found in Firebase Realtime Database.");
  }

  const adminRecord = snapshot.val();
  const storedEmail = String(adminRecord?.email ?? "").trim().toLowerCase();
  const storedPassword = String(adminRecord?.password ?? "");

  const enteredEmail = String(email ?? "").trim().toLowerCase();
  const enteredPassword = String(password ?? "");

  if (!storedEmail || !storedPassword) {
    throw new Error("Admin credentials in /admin are incomplete.");
  }

  if (enteredEmail !== storedEmail || enteredPassword !== storedPassword) {
    throw new Error("Invalid email or password. Please check your credentials and try again.");
  }

  const sessionData = {
    email: String(adminRecord.email).trim(),
    loggedInAt: Date.now()
  };

  sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));
  return sessionData;
}

/**
 * Returns the current admin session from sessionStorage, or null if not logged in.
 * @returns {{ email: string, loggedInAt: number }|null}
 */
export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.email !== "string" || !parsed.email) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Returns true when an active admin session exists in sessionStorage.
 * @returns {boolean}
 */
export function isAdminAuthenticated() {
  return getAdminSession() !== null;
}

/**
 * Clears the admin session from sessionStorage.
 */
export function logoutAdmin() {
  sessionStorage.removeItem(SESSION_STORAGE_KEY);
}

/**
 * Protects admin pages from unauthenticated access by redirecting to login.
 * @param {string} [loginPath="./login.html"]
 * @returns {{ email: string, loggedInAt: number }|null}
 */
export function requireAdminAuth(loginPath = "./login.html") {
  const session = getAdminSession();
  if (!session) {
    window.location.replace(loginPath);
    return null;
  }
  return session;
}

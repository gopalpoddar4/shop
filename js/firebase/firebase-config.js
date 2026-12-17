import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

/**
 * Centralized Firebase Realtime Database configuration for IT World.
 *
 * Replace the placeholder values below with your Firebase project's web app
 * configuration from Firebase Console -> Project Settings -> General -> Your apps.
 * Make sure `databaseURL` is included for Firebase Realtime Database.
 */
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

/**
 * Checks whether Firebase configuration placeholders have been replaced
 * with real project credentials.
 * @returns {boolean}
 */
export function isFirebaseConfigured() {
  const required = [firebaseConfig.apiKey, firebaseConfig.databaseURL, firebaseConfig.projectId];
  return required.every(
    (value) =>
      typeof value === "string" &&
      value.trim().length > 0 &&
      !value.includes("YOUR_")
  );
}

let app = null;
let db = null;

if (isFirebaseConfigured()) {
  app = initializeApp(firebaseConfig);
  db = getDatabase(app);
}

export { app, db };

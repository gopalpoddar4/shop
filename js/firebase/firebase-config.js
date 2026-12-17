import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";

/**
 * Centralized Firebase Realtime Database configuration for IT World.
 *
 * Replace the placeholder values below with your Firebase project's web app
 * configuration from Firebase Console -> Project Settings -> General -> Your apps.
 * Make sure `databaseURL` is included for Firebase Realtime Database.
 */
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCqB3t9TwqLbNsmdt4AaHGJFyTWCZzhpb0",
  authDomain: "shop-676d2.firebaseapp.com",
  databaseURL: "https://shop-676d2-default-rtdb.firebaseio.com",
  projectId: "shop-676d2",
  storageBucket: "shop-676d2.firebasestorage.app",
  messagingSenderId: "665935764564",
  appId: "1:665935764564:web:5be4b44742f4e2c7e6e1c1",
  measurementId: "G-00VK7G876X"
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

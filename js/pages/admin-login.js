import { isAdminAuthenticated, loginAdmin } from "../services/admin-service.js";
import { validateLoginInput } from "../utils/validators.js";
import { setButtonLoading } from "../utils/dom.js";

// Redirect immediately if already authenticated in this browser session
if (isAdminAuthenticated()) {
  window.location.replace("./dashboard.html");
}

const form = document.getElementById("admin-login-form");
const emailInput = document.getElementById("admin-email");
const passwordInput = document.getElementById("admin-password");
const emailError = document.getElementById("admin-email-error");
const passwordError = document.getElementById("admin-password-error");
const errorAlert = document.getElementById("login-error-alert");
const submitBtn = document.getElementById("login-submit-btn");
const togglePasswordBtn = document.getElementById("toggle-password-btn");

let isSubmitting = false;

function showFieldError(input, errorEl, message) {
  if (message) {
    input.classList.add("is-invalid");
    errorEl.textContent = message;
    errorEl.classList.remove("hidden");
  } else {
    input.classList.remove("is-invalid");
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
  }
}

function showAlert(message) {
  if (message) {
    errorAlert.textContent = message;
    errorAlert.classList.remove("hidden");
  } else {
    errorAlert.textContent = "";
    errorAlert.classList.add("hidden");
  }
}

if (togglePasswordBtn && passwordInput) {
  togglePasswordBtn.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";
    passwordInput.type = isPassword ? "text" : "password";
    togglePasswordBtn.textContent = isPassword ? "Hide" : "Show";
    togglePasswordBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
  });
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    showAlert("");

    const validation = validateLoginInput({
      email: emailInput.value,
      password: passwordInput.value
    });

    showFieldError(emailInput, emailError, validation.errors.email || "");
    showFieldError(passwordInput, passwordError, validation.errors.password || "");

    if (!validation.valid) {
      return;
    }

    isSubmitting = true;
    setButtonLoading(submitBtn, true, "Signing In...");

    try {
      await loginAdmin(validation.sanitized.email, validation.sanitized.password);
      window.location.replace("./dashboard.html");
    } catch (error) {
      showAlert(error.message || "Login failed. Please try again.");
      setButtonLoading(submitBtn, false);
      isSubmitting = false;
    }
  });
}

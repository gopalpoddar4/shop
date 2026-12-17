import { createElement } from "../utils/dom.js";

function getToastContainer() {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = createElement("div", {
      className: "toast-container",
      "aria-live": "polite",
      "aria-atomic": "true"
    });
    document.body.appendChild(container);
  }
  return container;
}

/**
 * Displays a temporary toast notification.
 * @param {string} message
 * @param {"info"|"success"|"error"} [type="info"]
 * @param {number} [duration=4000]
 */
export function showToast(message, type = "info", duration = 4000) {
  const container = getToastContainer();

  const typeClass =
    type === "success" ? "toast-success" : type === "error" ? "toast-error" : "";

  const closeBtn = createElement("button", {
    type: "button",
    className: "toast-close",
    "aria-label": "Dismiss notification",
    textContent: "×"
  });

  const toast = createElement(
    "div",
    {
      className: `toast ${typeClass}`.trim(),
      role: "status"
    },
    [
      createElement("span", { textContent: message }),
      closeBtn
    ]
  );

  const removeToast = () => {
    toast.remove();
  };

  closeBtn.addEventListener("click", removeToast);
  container.appendChild(toast);

  if (duration > 0) {
    window.setTimeout(removeToast, duration);
  }
}

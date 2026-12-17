import { renderHeader } from "../components/header.js";
import { renderFooter } from "../components/footer.js";
import { buildWhatsAppGeneralUrl } from "../utils/whatsapp.js";

renderHeader({ activePage: "contact", basePath: "." });
renderFooter({ basePath: "." });

const directWhatsappLink = document.getElementById("direct-whatsapp-link");
if (directWhatsappLink) {
  directWhatsappLink.href = buildWhatsAppGeneralUrl(
    "Hello Styajit Shop, I would like to ask a question about your products."
  );
}

const form = document.getElementById("contact-inquiry-form");
const nameInput = document.getElementById("inquiry-name");
const subjectInput = document.getElementById("inquiry-subject");
const messageInput = document.getElementById("inquiry-message");
const nameError = document.getElementById("inquiry-name-error");
const messageError = document.getElementById("inquiry-message-error");

function setFieldError(input, errorEl, message) {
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

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const subject = subjectInput.value.trim();
    const message = messageInput.value.trim();

    let isValid = true;

    if (!name) {
      setFieldError(nameInput, nameError, "Please enter your name.");
      isValid = false;
    } else {
      setFieldError(nameInput, nameError, "");
    }

    if (!message || message.length < 5) {
      setFieldError(messageInput, messageError, "Please enter a brief message (at least 5 characters).");
      isValid = false;
    } else {
      setFieldError(messageInput, messageError, "");
    }

    if (!isValid) return;

    const lines = [
      "Hello Styajit Shop,",
      `Name: ${name}`,
      ...(subject ? [`Topic: ${subject}`] : []),
      `Message: ${message}`
    ];

    const url = buildWhatsAppGeneralUrl(lines.join("\n"));
    window.open(url, "_blank", "noopener,noreferrer");
  });
}

import { WHATSAPP_NUMBER_DISPLAY, buildWhatsAppGeneralUrl } from "../utils/whatsapp.js";

/**
 * Renders the shared storefront footer.
 * Uses placeholders where store address/email details were not specified.
 * @param {{ mountSelector?: string, basePath?: string }} options
 */
export function renderFooter({
  mountSelector = "#site-footer",
  basePath = "."
} = {}) {
  const mount = document.querySelector(mountSelector);
  if (!mount) return;

  const year = new Date().getFullYear();
  const whatsappUrl = buildWhatsAppGeneralUrl(
    "Hello Styajit Shop, I would like to inquire about your products."
  );

  mount.className = "site-footer";
  mount.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="${basePath}/index.html" class="brand" aria-label="Styajit Shop Home">
            <img src="${basePath}/assets/logos/logo.svg" alt="Styajit Shop" class="brand-logo-full" height="40" />
          </a>
          <p class="footer-brand-desc">
            Everything Your Home Needs, All in One Place. Explore quality utensils, kitchen essentials and everyday household products at Styajit Shop.
          </p>
        </div>

        <div>
          <h2 class="footer-heading">Quick Links</h2>
          <ul class="footer-links">
            <li><a href="${basePath}/index.html">Home &amp; Products</a></li>
            <li><a href="${basePath}/about.html">About Us</a></li>
            <li><a href="${basePath}/contact.html">Contact Us</a></li>
            <li><a href="${basePath}/admin/login.html">Admin Login</a></li>
          </ul>
        </div>

        <div>
          <h2 class="footer-heading">Contact Information</h2>
          <div class="footer-contact-list">
            <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="footer-contact-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              <span>WhatsApp: ${WHATSAPP_NUMBER_DISPLAY}</span>
            </a>
            <div class="footer-contact-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>Address: [Store Address Placeholder]</span>
            </div>
            <div class="footer-contact-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              <span>Email: [Email Placeholder]</span>
            </div>
          </div>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; ${year} Styajit Shop. All rights reserved.</p>
        <p>Direct Orders via WhatsApp (${WHATSAPP_NUMBER_DISPLAY})</p>
      </div>
    </div>
  `;
}

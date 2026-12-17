/**
 * Renders the shared responsive navigation header into the specified mount element.
 * Uses relative paths so the site works smoothly on GitHub Pages subpaths.
 * @param {{ mountSelector?: string, activePage?: string, basePath?: string }} options
 */
export function renderHeader({
  mountSelector = "#site-header",
  activePage = "",
  basePath = "."
} = {}) {
  const mount = document.querySelector(mountSelector);
  if (!mount) return;

  const navItems = [
    { id: "home", label: "Home", href: `${basePath}/index.html` },
    { id: "about", label: "About Us", href: `${basePath}/about.html` },
    { id: "contact", label: "Contact Us", href: `${basePath}/contact.html` }
  ];

  const desktopLinksHtml = navItems
    .map(
      (item) => `
      <a href="${item.href}" class="nav-link ${activePage === item.id ? "active" : ""}">
        ${item.label}
      </a>`
    )
    .join("");

  const mobileLinksHtml = navItems
    .map(
      (item) => `
      <a href="${item.href}" class="nav-link ${activePage === item.id ? "active" : ""}">
        ${item.label}
      </a>`
    )
    .join("");

  const adminHref = `${basePath}/admin/login.html`;

  mount.className = "site-header";
  mount.innerHTML = `
    <div class="container header-inner">
      <a href="${basePath}/index.html" class="brand" aria-label="IT World Home">
        <img src="${basePath}/assets/logos/logo.svg" alt="IT World Logo" class="brand-logo" width="36" height="36" />
        <div>
          <div>IT World</div>
          <div class="brand-tagline">Tech &amp; Electronics Catalogue</div>
        </div>
      </a>

      <nav class="desktop-nav" aria-label="Primary Navigation">
        ${desktopLinksHtml}
      </nav>

      <div class="header-actions">
        <a href="${adminHref}" class="btn btn-outline-primary btn-sm" aria-label="Admin Login">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
          </svg>
          <span>Admin</span>
        </a>

        <button
          type="button"
          class="menu-toggle"
          id="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded="false"
          aria-controls="mobile-nav-menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <nav id="mobile-nav-menu" class="mobile-nav" aria-label="Mobile Navigation">
      ${mobileLinksHtml}
    </nav>
  `;

  const toggleBtn = mount.querySelector("#mobile-menu-toggle");
  const mobileNav = mount.querySelector("#mobile-nav-menu");

  if (toggleBtn && mobileNav) {
    toggleBtn.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }
}

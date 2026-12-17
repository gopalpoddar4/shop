/**
 * Validates whether a string is a valid HTTP or HTTPS URL.
 * @param {string} value
 * @returns {boolean}
 */
export function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Validates product form input and returns sanitized values.
 * @param {{ name: string, price: string|number, description: string, imageUrl: string }} input
 * @returns {{ valid: boolean, errors: Record<string, string>, sanitized: { name: string, price: number, description: string, imageUrl: string } }}
 */
export function validateProductInput(input) {
  const name = String(input.name ?? "").trim();
  const rawPrice = String(input.price ?? "").trim();
  const price = Number(rawPrice);
  const description = String(input.description ?? "").trim();
  const imageUrl = String(input.imageUrl ?? "").trim();

  const errors = {};

  if (!name) {
    errors.name = "Product name is required.";
  } else if (name.length < 2) {
    errors.name = "Product name must be at least 2 characters.";
  } else if (name.length > 120) {
    errors.name = "Product name must be 120 characters or fewer.";
  }

  if (!rawPrice) {
    errors.price = "Price is required.";
  } else if (!Number.isFinite(price) || price <= 0) {
    errors.price = "Enter a valid price greater than 0.";
  }

  if (!description) {
    errors.description = "Product description is required.";
  } else if (description.length < 5) {
    errors.description = "Description must be at least 5 characters.";
  } else if (description.length > 3000) {
    errors.description = "Description must be 3000 characters or fewer.";
  }

  if (!imageUrl) {
    errors.imageUrl = "ImageKit image URL is required.";
  } else if (!isValidHttpUrl(imageUrl)) {
    errors.imageUrl = "Enter a valid ImageKit URL starting with https:// or http://.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name,
      price: Number.isFinite(price) ? Math.round(price * 100) / 100 : 0,
      description,
      imageUrl
    }
  };
}

/**
 * Validates admin login form input.
 * @param {{ email: string, password: string }} input
 * @returns {{ valid: boolean, errors: Record<string, string>, sanitized: { email: string, password: string } }}
 */
export function validateLoginInput(input) {
  const email = String(input.email ?? "").trim();
  const password = String(input.password ?? "");
  const errors = {};

  if (!email) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: { email, password }
  };
}

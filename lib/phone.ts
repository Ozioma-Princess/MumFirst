const NIGERIAN_PHONE_RE = /^0(?:70|80|81|90|91|20)\d{8}$/;

/**
 * Validate a local 11-digit Nigerian phone number (digits only, no spaces, letters, or special characters).
 * Returns an error message when invalid, or null when empty or valid.
 */
export function validateNigerianPhone(phone: string): string | null {
  if (!phone) return null;
  if (/[^0-9]/.test(phone)) {
    return "Phone number must contain only numbers (no spaces, letters, or special characters).";
  }
  if (phone.length !== 11) {
    return "Phone number must be 11 digits (e.g. 08030000000).";
  }
  if (!NIGERIAN_PHONE_RE.test(phone)) {
    return "Enter a valid 11-digit Nigerian phone number (e.g. 08030000000).";
  }
  return null;
}

/** Convert a Nigerian phone number to international digits for wa.me links. */
export function toIntl(phone: string): string {
  const d = phone.replace(/[^\d+]/g, "").replace(/^\+/, "");
  if (d.startsWith("234")) return d;
  if (d.startsWith("0")) return "234" + d.slice(1);
  return d;
}

export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

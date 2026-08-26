export function normalizeText(value: string | null | undefined): string {
  return value?.trim().replace(/\s+/g, " ").toLowerCase() ?? "";
}

export function normalizeEmail(value: string | null | undefined): string {
  return normalizeText(value);
}

export function normalizePhone(value: string | null | undefined): string {
  return (value ?? "").replace(/\D/g, "");
}

export function normalizeWebsite(value: string | null | undefined): string {
  const normalized = normalizeText(value);

  if (!normalized) {
    return "";
  }

  const withProtocol = normalized.startsWith("http://") ||
    normalized.startsWith("https://")
    ? normalized
    : `https://${normalized}`;

  try {
    const url = new URL(withProtocol);
    return url.hostname.replace(/^www\./, "").replace(/\/+$/, "");
  } catch {
    return normalized
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/+$/, "");
  }
}

export function normalizePersonName(value: string | null | undefined): string {
  return normalizeText(value);
}

export function normalizeCompanyName(value: string | null | undefined): string {
  return normalizeText(value);
}

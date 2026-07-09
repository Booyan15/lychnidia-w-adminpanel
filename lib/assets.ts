export function imagePath(path: string | null | undefined, fallback = "/images/header.jpg") {
  const value = (path || "").trim();
  if (!value) {
    return fallback;
  }
  if (/^(https?:|data:|\/)/.test(value)) {
    return value;
  }
  return `/${value.replace(/^\.?\//, "")}`;
}

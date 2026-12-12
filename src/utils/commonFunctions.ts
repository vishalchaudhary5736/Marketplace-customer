export function getPasswordStrength(pw: string) {
  if (pw.length < 8) return 0;
  let score = 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0–4
}

export function userNameExtractFirstLetter(
  firstName: string | undefined,
  lastName?: string,
) {
  let identifier: string[] = [];
  if (firstName) identifier.push(firstName.charAt(0).toUpperCase());
  if (lastName) identifier.push(lastName.charAt(0).toUpperCase());
  return identifier.join("");
}

export function formatDate(iso?: string) {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getS3Url(key?: string | null) {
  if (!key) return "";
  if (key.startsWith("http")) return key;
  const base = import.meta.env.VITE_S3_BASE_URL;
  return `${base}${key}`;
}

export function formatRemainingTTL(expiresAt: number): string {
  const totalSeconds = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds} seconds`;
  }

  return `${minutes} minutes ${seconds} seconds`;
}

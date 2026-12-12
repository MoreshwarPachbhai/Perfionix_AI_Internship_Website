import { BRANCH_OPTIONS } from "@/config/program";

export const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024; // 4 MB (fits under Vercel's 4.5 MB payload limit)
export const ALLOWED_IMAGE_MIME_TYPES = ["image/jpeg", "image/png"] as const;
export const MISSING_SCREENSHOT_ERROR =
  "Please upload your payment success screenshot to continue.";

export interface RegistrationPayload {
  student_name: string;
  college_name: string;
  branch: string;
  mobile: string;
  email: string;
  linkedin_url: string;
  github_url: string;
  technical_skills: string[];
}

export type ValidationErrors = Partial<
  Record<keyof RegistrationPayload | "screenshot", string>
>;

export function normalizeMobile(raw: string): string {
  return raw.replace(/\s+/g, "").trim();
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidStudentName(value: string): boolean {
  const trimmed = value.trim();
  const lettersOnly = trimmed.replace(/\s+/g, "");
  return (
    trimmed.length >= 3 &&
    lettersOnly.length >= 3 &&
    /^[A-Za-z\s]+$/.test(trimmed)
  );
}

export function isValidCollegeName(value: string): boolean {
  return value.trim().length >= 3;
}

export function isValidBranch(value: string): boolean {
  const trimmed = value.trim();
  return (
    trimmed.length >= 2 &&
    trimmed.length <= 80 &&
    trimmed.toLowerCase() !== "other" &&
    /[A-Za-z]/.test(trimmed)
  );
}

export function isValidIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(normalizeMobile(value));
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(value));
}

export function isValidPlatformUrl(value: string, domain: "linkedin.com" | "github.com"): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProtocol);
    const host = parsed.hostname.toLowerCase();
    const matchesDomain = host === domain || host.endsWith(`.${domain}`);
    return matchesDomain && parsed.pathname.length > 1;
  } catch {
    return false;
  }
}

export function normalizePlatformUrl(value: string): string {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function validateRegistrationFields(
  input: RegistrationPayload
): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!isValidStudentName(input.student_name)) {
    errors.student_name = "Enter a valid name (letters and spaces only, minimum 3 characters).";
  }

  if (!isValidCollegeName(input.college_name)) {
    errors.college_name = "Enter your college name (minimum 3 characters).";
  }

  if (!isValidBranch(input.branch)) {
    errors.branch = "Please select a branch or enter your branch name (minimum 2 characters).";
  }

  if (!isValidIndianMobile(input.mobile)) {
    errors.mobile = "Enter a valid 10-digit Indian mobile number (starting with 6-9).";
  }

  if (!isValidEmail(input.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!isValidPlatformUrl(input.linkedin_url, "linkedin.com")) {
    errors.linkedin_url = "Enter a valid linkedin.com profile URL.";
  }

  if (!isValidPlatformUrl(input.github_url, "github.com")) {
    errors.github_url = "Enter a valid github.com profile URL.";
  }

  if (!Array.isArray(input.technical_skills) || input.technical_skills.length < 1) {
    errors.technical_skills = "Select at least 1 technical skill.";
  }

  return errors;
}

export function validateScreenshotMeta(
  file: { size: number; type: string; name: string } | null
): string | null {
  if (!file || file.size === 0) {
    return MISSING_SCREENSHOT_ERROR;
  }
  const lowerName = file.name.toLowerCase();
  const hasValidExt =
    lowerName.endsWith(".jpg") ||
    lowerName.endsWith(".jpeg") ||
    lowerName.endsWith(".png");
  const hasValidMime =
    file.type === "image/jpeg" ||
    file.type === "image/jpg" ||
    file.type === "image/png";

  if (!hasValidExt || !hasValidMime) {
    return "Screenshot must be a JPG, JPEG, or PNG image.";
  }

  if (file.size > MAX_SCREENSHOT_BYTES) {
    return "Screenshot file size must be 4 MB or less.";
  }

  return null;
}

export function detectImageSignature(buffer: Buffer): "image/jpeg" | "image/png" | null {
  if (buffer.length < 8) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }
  return null;
}

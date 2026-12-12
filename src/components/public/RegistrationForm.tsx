"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  BRANCH_OPTIONS,
  PROGRAM_CONFIG,
  TECHNICAL_SKILL_OPTIONS,
} from "@/config/program";
import {
  MISSING_SCREENSHOT_ERROR,
  validateRegistrationFields,
  validateScreenshotMeta,
  type RegistrationPayload,
  type ValidationErrors,
} from "@/lib/validation";

const INITIAL_FORM: RegistrationPayload = {
  student_name: "",
  college_name: "",
  branch: "",
  mobile: "",
  email: "",
  linkedin_url: "",
  github_url: "",
  technical_skills: [],
};

export function RegistrationForm() {
  const [form, setForm] = useState<RegistrationPayload>(INITIAL_FORM);
  const [branchSelection, setBranchSelection] = useState<string>("");
  const [customBranch, setCustomBranch] = useState<string>("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [screenshotError, setScreenshotError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fieldErrors: ValidationErrors = useMemo(
    () => validateRegistrationFields(form),
    [form]
  );

  const hasValidFields = Object.keys(fieldErrors).length === 0;
  const hasValidScreenshot =
    screenshotFile !== null && validateScreenshotMeta(screenshotFile) === null;
  const canSubmit = hasValidFields && hasValidScreenshot && !isSubmitting;

  const handleFieldChange = (
    key: keyof Omit<RegistrationPayload, "technical_skills">,
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setServerError(null);
  };

  const handleBlur = (key: string) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const toggleSkill = (skill: string) => {
    setTouched((prev) => ({ ...prev, technical_skills: true }));
    setServerError(null);
    setForm((prev) => {
      const exists = prev.technical_skills.includes(skill);
      return {
        ...prev,
        technical_skills: exists
          ? prev.technical_skills.filter((s) => s !== skill)
          : [...prev.technical_skills, skill],
      };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setServerError(null);
    const file = e.target.files?.[0] ?? null;

    if (!file) {
      return;
    }

    const error = validateScreenshotMeta(file);
    if (error) {
      setScreenshotError(error);
      setScreenshotFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setScreenshotError(null);
    setScreenshotFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveScreenshot = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setScreenshotFile(null);
    setPreviewUrl(null);
    setScreenshotError(MISSING_SCREENSHOT_ERROR);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    // Mark all fields touched
    setTouched({
      student_name: true,
      college_name: true,
      branch: true,
      mobile: true,
      email: true,
      linkedin_url: true,
      github_url: true,
      technical_skills: true,
    });

    if (!screenshotFile) {
      setScreenshotError(MISSING_SCREENSHOT_ERROR);
      return;
    }

    const fileErr = validateScreenshotMeta(screenshotFile);
    if (fileErr) {
      setScreenshotError(fileErr);
      return;
    }

    if (!hasValidFields) {
      return;
    }

    setIsSubmitting(true);
    try {
      const data = new FormData();
      data.append("student_name", form.student_name.trim());
      data.append("college_name", form.college_name.trim());
      data.append("branch", form.branch);
      data.append("mobile", form.mobile.trim());
      data.append("email", form.email.trim());
      data.append("linkedin_url", form.linkedin_url.trim());
      data.append("github_url", form.github_url.trim());
      data.append("technical_skills", JSON.stringify(form.technical_skills));
      data.append("screenshot", screenshotFile);

      const res = await fetch("/api/register", {
        method: "POST",
        body: data,
      });

      const rawText = await res.text();
      let body: { error?: string; message?: string } = {};
      try {
        body = rawText ? JSON.parse(rawText) : {};
      } catch {
        body = {};
      }
      if (!res.ok) {
        if (res.status === 413) {
          setServerError("Screenshot upload is too large. Please upload an image under 4 MB.");
        } else {
          setServerError(body.error || "Unable to submit registration. Please check your details.");
        }
        return;
      }

      setSuccessMessage(
        body.message || "Registration submitted. Your payment will be verified shortly."
      );
      setForm(INITIAL_FORM);
      setBranchSelection("");
      setCustomBranch("");
      setTouched({});
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setScreenshotFile(null);
      setScreenshotError(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      setServerError("Network error while submitting registration. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successMessage) {
    return (
      <div className="rounded-3xl border border-emerald-400/35 bg-emerald-950/30 p-8 text-center shadow-xl">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
        <h2 className="mt-4 text-2xl font-bold text-white">
          Registration Submitted
        </h2>
        <p className="mx-auto mt-2 max-w-md text-base text-emerald-200">
          {successMessage}
        </p>
        <p className="mt-4 text-xs text-slate-400">
          For any queries, contact {PROGRAM_CONFIG.contact.phone} or{" "}
          {PROGRAM_CONFIG.contact.email}.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: 8 Student Fields */}
        <div className="space-y-5 rounded-3xl border border-slate-800 bg-[#0b1120]/95 p-6 sm:p-8 lg:col-span-7">
          <h2 className="text-xl font-bold text-white">Student Details</h2>

          {/* 1. Student Name */}
          <div>
            <label htmlFor="student_name" className="block text-sm font-medium text-slate-200">
              1. Student Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="student_name"
              name="student_name"
              type="text"
              required
              value={form.student_name}
              onChange={(e) => handleFieldChange("student_name", e.target.value)}
              onBlur={() => handleBlur("student_name")}
              placeholder="e.g. Aarav Sharma"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {touched.student_name && fieldErrors.student_name ? (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.student_name}</p>
            ) : null}
          </div>

          {/* 2. College Name */}
          <div>
            <label htmlFor="college_name" className="block text-sm font-medium text-slate-200">
              2. College Name <span className="text-rose-400">*</span>
            </label>
            <input
              id="college_name"
              name="college_name"
              type="text"
              required
              value={form.college_name}
              onChange={(e) => handleFieldChange("college_name", e.target.value)}
              onBlur={() => handleBlur("college_name")}
              placeholder="e.g. XYZ Institute of Technology"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {touched.college_name && fieldErrors.college_name ? (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.college_name}</p>
            ) : null}
          </div>

          {/* 3. Branch & 4. Mobile */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="branch" className="block text-sm font-medium text-slate-200">
                3. Branch <span className="text-rose-400">*</span>
              </label>
              <select
                id="branch"
                name="branch"
                required
                value={branchSelection}
                onChange={(e) => {
                  const val = e.target.value;
                  setBranchSelection(val);
                  if (val === "Other") {
                    handleFieldChange("branch", customBranch);
                  } else {
                    handleFieldChange("branch", val);
                  }
                }}
                onBlur={() => handleBlur("branch")}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="">Select branch</option>
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {branchSelection === "Other" ? (
                <input
                  id="custom_branch"
                  name="custom_branch"
                  type="text"
                  required
                  value={customBranch}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCustomBranch(val);
                    handleFieldChange("branch", val);
                  }}
                  onBlur={() => handleBlur("branch")}
                  placeholder="Enter your branch (e.g. Civil, AI & DS, BCA)"
                  className="mt-2.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              ) : null}
              {touched.branch && fieldErrors.branch ? (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.branch}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="mobile" className="block text-sm font-medium text-slate-200">
                4. Mobile Number <span className="text-rose-400">*</span>
              </label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                value={form.mobile}
                onChange={(e) => handleFieldChange("mobile", e.target.value)}
                onBlur={() => handleBlur("mobile")}
                placeholder="10-digit mobile"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              {touched.mobile && fieldErrors.mobile ? (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.mobile}</p>
              ) : null}
            </div>
          </div>

          {/* 5. Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-200">
              5. Email <span className="text-rose-400">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => handleFieldChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              placeholder="student@college.edu"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {touched.email && fieldErrors.email ? (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.email}</p>
            ) : null}
          </div>

          {/* 6. LinkedIn URL */}
          <div>
            <label htmlFor="linkedin_url" className="block text-sm font-medium text-slate-200">
              6. LinkedIn URL <span className="text-rose-400">*</span>
            </label>
            <input
              id="linkedin_url"
              name="linkedin_url"
              type="url"
              required
              value={form.linkedin_url}
              onChange={(e) => handleFieldChange("linkedin_url", e.target.value)}
              onBlur={() => handleBlur("linkedin_url")}
              placeholder="https://www.linkedin.com/in/your-profile"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {touched.linkedin_url && fieldErrors.linkedin_url ? (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.linkedin_url}</p>
            ) : null}
          </div>

          {/* 7. GitHub URL */}
          <div>
            <label htmlFor="github_url" className="block text-sm font-medium text-slate-200">
              7. GitHub URL <span className="text-rose-400">*</span>
            </label>
            <input
              id="github_url"
              name="github_url"
              type="url"
              required
              value={form.github_url}
              onChange={(e) => handleFieldChange("github_url", e.target.value)}
              onBlur={() => handleBlur("github_url")}
              placeholder="https://github.com/your-username"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            {touched.github_url && fieldErrors.github_url ? (
              <p className="mt-1 text-xs text-rose-400">{fieldErrors.github_url}</p>
            ) : null}
          </div>

          {/* 8. Technical Skills */}
          <div>
            <span className="block text-sm font-medium text-slate-200">
              8. Technical Skills (select at least 1) <span className="text-rose-400">*</span>
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {TECHNICAL_SKILL_OPTIONS.map((skill) => {
                const selected = form.technical_skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    aria-pressed={selected}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${selected
                      ? "border-cyan-400 bg-cyan-400/20 text-cyan-200"
                      : "border-slate-700 bg-slate-950/80 text-slate-300 hover:border-slate-500"
                      }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
            {touched.technical_skills && fieldErrors.technical_skills ? (
              <p className="mt-1.5 text-xs text-rose-400">
                {fieldErrors.technical_skills}
              </p>
            ) : null}
          </div>
        </div>

        {/* Right: Payment QR + Mandatory Screenshot Upload */}
        <div className="space-y-6 lg:col-span-5">
          {/* 9. Payment QR Image */}
          <div className="rounded-3xl border border-slate-800 bg-[#0b1120]/95 p-6 text-center">
            <h2 className="text-lg font-bold text-white">9. Scan &amp; Pay Program Fee</h2>
            <p className="mt-1 text-2xl font-bold text-amber-300">
              {PROGRAM_CONFIG.feeDisplay}
            </p>
            <div className="mx-auto mt-4 flex max-w-[260px] items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-black p-1.5 shadow-lg">
              <Image
                src={PROGRAM_CONFIG.paymentQrUrl}
                alt="Organizer Payment QR Code"
                width={260}
                height={480}
                className="h-auto w-full rounded-xl object-contain"
                unoptimized
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Scan this UPI QR code using any UPI app, complete the payment, and upload the payment success screenshot below.
            </p>
          </div>

          {/* 10. Upload Payment Success Screenshot */}
          <div className="rounded-3xl border border-slate-800 bg-[#0b1120]/95 p-6">
            <h2 className="text-lg font-bold text-white">
              10. Upload Payment Success Screenshot{" "}
              <span className="text-rose-400">*</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Mandatory · JPG, JPEG, or PNG · Maximum 4 MB
            </p>

            {!previewUrl ? (
              <label
                htmlFor="screenshot"
                className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-950/70 px-4 py-8 text-center transition hover:border-cyan-400/60"
              >
                <UploadCloud className="h-9 w-9 text-cyan-400" />
                <span className="mt-2 text-sm font-medium text-slate-200">
                  Click to choose screenshot
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  PNG, JPG, JPEG up to 4 MB
                </span>
                <input
                  ref={fileInputRef}
                  id="screenshot"
                  name="screenshot"
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="relative overflow-hidden rounded-2xl border border-cyan-400/35 bg-slate-950 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Uploaded payment screenshot preview"
                    className="mx-auto max-h-60 w-auto rounded-xl object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                  <span className="truncate">{screenshotFile?.name}</span>
                  <button
                    type="button"
                    onClick={handleRemoveScreenshot}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove / Re-upload</span>
                  </button>
                </div>
              </div>
            )}

            {screenshotError ? (
              <p role="alert" className="mt-3 flex items-center gap-1.5 text-xs text-rose-400">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{screenshotError}</span>
              </p>
            ) : null}
          </div>

          {serverError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{serverError}</span>
            </div>
          ) : null}

          <div
            onClick={() => {
              if (!hasValidScreenshot) {
                setScreenshotError(MISSING_SCREENSHOT_ERROR);
              }
            }}
          >
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 px-6 py-4 text-base font-semibold text-slate-950 shadow-[0_0_25px_rgba(250,204,21,0.28)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Submitting Registration...</span>
                </>
              ) : (
                <span>Submit Registration</span>
              )}
            </button>
          </div>

          {!hasValidScreenshot ? (
            <p className="text-center text-xs text-slate-400">
              {MISSING_SCREENSHOT_ERROR}
            </p>
          ) : null}
        </div>
      </div>
    </form>
  );
}

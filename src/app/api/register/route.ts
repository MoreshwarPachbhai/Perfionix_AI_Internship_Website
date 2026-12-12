import { NextRequest, NextResponse } from "next/server";
import { PROGRAM_FEE_INR } from "@/config/program";
import {
  deletePaymentScreenshot,
  deleteResume,
  storePaymentScreenshot,
  storeResume,
} from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import {
  findStudentDuplicates,
  mapPrismaUniqueError,
  normalizeUniqueStudentValues,
} from "@/lib/student-uniqueness";
import {
  detectImageSignature,
  detectResumeSignature,
  INVALID_RESUME_FORMAT_ERROR,
  MISSING_RESUME_ERROR,
  MISSING_SCREENSHOT_ERROR,
  normalizeEmail,
  normalizeMobile,
  validateRegistrationFields,
  validateResumeMeta,
  validateScreenshotMeta,
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  let uploadedScreenshotUrl: string | null = null;
  let uploadedResumeUrl: string | null = null;

  try {
    const formData = await request.formData();

    const rawSkills = formData.get("technical_skills");
    let parsedSkills: string[] = [];
    if (typeof rawSkills === "string") {
      try {
        const json = JSON.parse(rawSkills);
        if (Array.isArray(json)) {
          parsedSkills = json.filter(
            (s): s is string => typeof s === "string" && s.trim().length > 0
          );
        }
      } catch {
        parsedSkills = rawSkills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const payload = {
      student_name: String(formData.get("student_name") ?? "").trim(),
      college_name: String(formData.get("college_name") ?? "").trim(),
      branch: String(formData.get("branch") ?? "").trim(),
      mobile: normalizeMobile(String(formData.get("mobile") ?? "")),
      email: normalizeEmail(String(formData.get("email") ?? "")),
      linkedin_url: String(formData.get("linkedin_url") ?? "").trim(),
      github_url: String(formData.get("github_url") ?? "").trim(),
      technical_skills: parsedSkills,
    };

    const fieldErrors = validateRegistrationFields(payload);

    // Validate resume metadata alongside fields so callers get complete fieldErrors
    const resumeEntry = formData.get("resume");
    let resumeFile: File | null = null;
    if (!resumeEntry || !(resumeEntry instanceof File) || resumeEntry.size === 0) {
      fieldErrors.resume = MISSING_RESUME_ERROR;
    } else {
      const resumeMetaError = validateResumeMeta({
        size: resumeEntry.size,
        type: resumeEntry.type,
        name: resumeEntry.name,
      });
      if (resumeMetaError) {
        fieldErrors.resume = resumeMetaError;
      } else {
        resumeFile = resumeEntry;
      }
    }

    // Validate payment screenshot metadata
    const screenshotEntry = formData.get("screenshot");
    let screenshotFile: File | null = null;
    if (
      !screenshotEntry ||
      !(screenshotEntry instanceof File) ||
      screenshotEntry.size === 0
    ) {
      fieldErrors.screenshot = MISSING_SCREENSHOT_ERROR;
    } else {
      const metaError = validateScreenshotMeta({
        size: screenshotEntry.size,
        type: screenshotEntry.type,
        name: screenshotEntry.name,
      });
      if (metaError) {
        fieldErrors.screenshot = metaError;
      } else {
        screenshotFile = screenshotEntry;
      }
    }

    if (Object.keys(fieldErrors).length > 0 || !resumeFile || !screenshotFile) {
      const firstError =
        Object.values(fieldErrors)[0] || "Invalid registration fields.";
      return NextResponse.json(
        { error: firstError, fieldErrors },
        { status: 400 }
      );
    }

    // Validate resume binary signature
    const resumeBuffer = Buffer.from(await resumeFile.arrayBuffer());
    const detectedResume = detectResumeSignature(resumeBuffer, resumeFile.name);
    if (!detectedResume) {
      return NextResponse.json(
        {
          error: INVALID_RESUME_FORMAT_ERROR,
          fieldErrors: { resume: INVALID_RESUME_FORMAT_ERROR },
        },
        { status: 400 }
      );
    }

    // Validate screenshot binary signature
    const screenshotBuffer = Buffer.from(await screenshotFile.arrayBuffer());
    const detectedImageMime = detectImageSignature(screenshotBuffer);
    if (!detectedImageMime) {
      return NextResponse.json(
        {
          error: "Uploaded file is not a valid JPG, JPEG, or PNG image.",
          fieldErrors: {
            screenshot: "Uploaded file is not a valid JPG, JPEG, or PNG image.",
          },
        },
        { status: 400 }
      );
    }

    // Normalize unique fields & reject duplicates across mobile, email, linkedin_url, github_url
    const normalizedUnique = normalizeUniqueStudentValues(payload);
    const duplicates = await findStudentDuplicates(normalizedUnique);

    if (Object.keys(duplicates).length > 0) {
      const firstDup = Object.values(duplicates)[0]!;
      return NextResponse.json(
        { error: firstDup, fieldErrors: duplicates },
        { status: 409 }
      );
    }

    // Upload files to persistent storage (Cloudinary or private local storage fallback)
    const [screenshotUrl, storedResume] = await Promise.all([
      storePaymentScreenshot(screenshotBuffer, detectedImageMime),
      storeResume(resumeBuffer, {
        mimeType: detectedResume.mimeType,
        ext: detectedResume.ext,
        originalName: resumeFile.name,
      }),
    ]);

    uploadedScreenshotUrl = screenshotUrl;
    uploadedResumeUrl = storedResume.url;

    const created = await prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          student_name: payload.student_name,
          college_name: payload.college_name,
          branch: payload.branch,
          mobile: normalizedUnique.mobile!,
          email: normalizedUnique.email!,
          linkedin_url: normalizedUnique.linkedin_url,
          github_url: normalizedUnique.github_url,
          technical_skills: payload.technical_skills,
          resume_url: storedResume.url,
          resume_filename: storedResume.filename,
        },
      });

      await tx.payment.create({
        data: {
          student_id: student.id,
          amount: PROGRAM_FEE_INR,
          screenshot_url: screenshotUrl,
          status: "Pending",
        },
      });

      return student;
    });

    return NextResponse.json(
      {
        id: created.id,
        message:
          "Registration and resume uploaded successfully. Your payment will be verified shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    // Clean up any uploaded files if DB write failed
    await Promise.all([
      uploadedScreenshotUrl
        ? deletePaymentScreenshot(uploadedScreenshotUrl)
        : Promise.resolve(),
      uploadedResumeUrl ? deleteResume(uploadedResumeUrl) : Promise.resolve(),
    ]);

    const uniqueErrors = mapPrismaUniqueError(error);
    if (uniqueErrors) {
      const firstError = Object.values(uniqueErrors)[0]!;
      return NextResponse.json(
        { error: firstError, fieldErrors: uniqueErrors },
        { status: 409 }
      );
    }

    console.error("Registration error:", error);
    return NextResponse.json(
      {
        error:
          "Unable to process registration right now. Please try again later.",
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { PROGRAM_FEE_INR } from "@/config/program";
import { storePaymentScreenshot } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import {
  detectImageSignature,
  MISSING_SCREENSHOT_ERROR,
  normalizeEmail,
  normalizeMobile,
  normalizePlatformUrl,
  validateRegistrationFields,
  validateScreenshotMeta,
} from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const rawSkills = formData.get("technical_skills");
    let parsedSkills: string[] = [];
    if (typeof rawSkills === "string") {
      try {
        const json = JSON.parse(rawSkills);
        if (Array.isArray(json)) {
          parsedSkills = json.filter((s): s is string => typeof s === "string" && s.trim().length > 0);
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
    if (Object.keys(fieldErrors).length > 0) {
      const firstError = Object.values(fieldErrors)[0] || "Invalid registration fields.";
      return NextResponse.json(
        { error: firstError, fieldErrors },
        { status: 400 }
      );
    }

    const fileEntry = formData.get("screenshot");
    if (!fileEntry || !(fileEntry instanceof File)) {
      return NextResponse.json(
        { error: MISSING_SCREENSHOT_ERROR },
        { status: 400 }
      );
    }

    const metaError = validateScreenshotMeta({
      size: fileEntry.size,
      type: fileEntry.type,
      name: fileEntry.name,
    });
    if (metaError) {
      return NextResponse.json({ error: metaError }, { status: 400 });
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const detectedMime = detectImageSignature(buffer);
    if (!detectedMime) {
      return NextResponse.json(
        { error: "Uploaded file is not a valid JPG, JPEG, or PNG image." },
        { status: 400 }
      );
    }

    // Duplicate prevention: email or mobile cannot register twice
    const existing = await prisma.student.findFirst({
      where: {
        OR: [{ email: payload.email }, { mobile: payload.mobile }],
      },
      select: { email: true, mobile: true },
    });

    if (existing) {
      if (existing.email === payload.email) {
        return NextResponse.json(
          { error: "A student with this email address is already registered." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "A student with this mobile number is already registered." },
        { status: 409 }
      );
    }

    const screenshotUrl = await storePaymentScreenshot(buffer, detectedMime);

    const created = await prisma.$transaction(async (tx) => {
      const student = await tx.student.create({
        data: {
          student_name: payload.student_name,
          college_name: payload.college_name,
          branch: payload.branch,
          mobile: payload.mobile,
          email: payload.email,
          linkedin_url: normalizePlatformUrl(payload.linkedin_url),
          github_url: normalizePlatformUrl(payload.github_url),
          technical_skills: payload.technical_skills,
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
        message: "Registration submitted. Your payment will be verified shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to process registration right now. Please try again later." },
      { status: 500 }
    );
  }
}

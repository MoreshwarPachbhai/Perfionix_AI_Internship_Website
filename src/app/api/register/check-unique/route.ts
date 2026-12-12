import { NextRequest, NextResponse } from "next/server";
import {
  findStudentDuplicates,
  normalizeUniqueStudentValues,
} from "@/lib/student-uniqueness";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));

    const values = normalizeUniqueStudentValues({
      mobile: typeof body?.mobile === "string" ? body.mobile : undefined,
      email: typeof body?.email === "string" ? body.email : undefined,
      linkedin_url:
        typeof body?.linkedin_url === "string" ? body.linkedin_url : undefined,
      github_url:
        typeof body?.github_url === "string" ? body.github_url : undefined,
    });

    const duplicates = await findStudentDuplicates(values);

    return NextResponse.json({
      ok: Object.keys(duplicates).length === 0,
      duplicates,
    });
  } catch (error) {
    console.error("Unique check error:", error);
    return NextResponse.json(
      { error: "Unable to validate uniqueness right now." },
      { status: 500 }
    );
  }
}

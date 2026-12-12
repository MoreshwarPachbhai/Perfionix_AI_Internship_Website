import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deletePaymentScreenshot } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Student ID is required." }, { status: 400 });
  }

  try {
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        payments: {
          select: { screenshot_url: true },
        },
      },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found." }, { status: 404 });
    }

    await prisma.student.delete({ where: { id } });

    await Promise.all(
      student.payments.map((p) => deletePaymentScreenshot(p.screenshot_url))
    );

    return NextResponse.json({ ok: true, deletedId: id });
  } catch (error) {
    console.error("Delete student error:", error);
    return NextResponse.json(
      { error: "Unable to delete student record." },
      { status: 500 }
    );
  }
}

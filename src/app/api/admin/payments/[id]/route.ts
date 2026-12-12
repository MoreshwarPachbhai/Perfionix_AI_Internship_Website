import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Payment ID is required." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const action = body?.action;
    const rejectReason =
      typeof body?.reject_reason === "string" ? body.reject_reason.trim() : null;

    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { error: "Action must be 'approve' or 'reject'." },
        { status: 400 }
      );
    }

    const updated = await prisma.payment.update({
      where: { id },
      data:
        action === "approve"
          ? {
              status: "Verified",
              verified_at: new Date(),
              reject_reason: null,
            }
          : {
              status: "Rejected",
              verified_at: null,
              reject_reason: rejectReason || null,
            },
      include: {
        student: {
          select: {
            id: true,
            student_name: true,
            email: true,
            mobile: true,
            college_name: true,
            branch: true,
          },
        },
      },
    });

    return NextResponse.json({ payment: updated });
  } catch (error) {
    console.error("Update payment error:", error);
    return NextResponse.json(
      { error: "Unable to update payment status." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import type { PaymentStatus, Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const params = request.nextUrl.searchParams;
    const page = Math.max(1, Number(params.get("page") || "1") || 1);
    const limit = Math.min(50, Math.max(5, Number(params.get("limit") || "15") || 15));
    const status = params.get("status")?.trim() as PaymentStatus | undefined;
    const search = params.get("search")?.trim();

    const searchWhere: Prisma.PaymentWhereInput = search
      ? {
          student: {
            OR: [
              { student_name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { mobile: { contains: search } },
            ],
          },
        }
      : {};

    const where: Prisma.PaymentWhereInput = {
      ...searchWhere,
      ...(status && ["Pending", "Verified", "Rejected"].includes(status)
        ? { status }
        : {}),
    };

    const [total, payments, pendingCount, verifiedCount, rejectedCount] =
      await Promise.all([
        prisma.payment.count({ where }),
        prisma.payment.findMany({
          where,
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
          orderBy: { uploaded_at: "desc" },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.payment.count({ where: { ...searchWhere, status: "Pending" } }),
        prisma.payment.count({ where: { ...searchWhere, status: "Verified" } }),
        prisma.payment.count({ where: { ...searchWhere, status: "Rejected" } }),
      ]);

    return NextResponse.json({
      payments,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      counts: {
        all: pendingCount + verifiedCount + rejectedCount,
        Pending: pendingCount,
        Verified: verifiedCount,
        Rejected: rejectedCount,
      },
    });
  } catch (error) {
    console.error("Admin payments fetch error:", error);
    return NextResponse.json(
      { error: "Unable to load payment records." },
      { status: 500 }
    );
  }
}

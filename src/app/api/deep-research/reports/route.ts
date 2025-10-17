import { NextRequest } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const reports = await db.deepResearchReport.findMany({
      where: {
        userId: session.user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        topic: true,
        status: true,
        filePath: true,
        wordCount: true,
        referenceCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return Response.json({ reports });
  } catch (error) {
    console.error("Error fetching reports:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

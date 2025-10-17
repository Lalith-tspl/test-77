import { NextRequest } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const report = await db.deepResearchReport.findUnique({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    if (!report) {
      return new Response("Report not found", { status: 404 });
    }

    return Response.json({ report });
  } catch (error) {
    console.error("Error fetching report:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    await db.deepResearchReport.delete({
      where: {
        id: params.id,
        userId: session.user.id,
      },
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("Error deleting report:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

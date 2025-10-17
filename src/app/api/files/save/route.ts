import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth";
import { db } from "@/server/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, title, content, type, sources } = await req.json();

    if (!title || !content || !type) {
      return NextResponse.json(
        { error: "Title, content, and type are required" },
        { status: 400 }
      );
    }

    // Get user from database
    const user = await db.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let savedFile;

    if (id) {
      // Update existing file
      savedFile = await db.document.update({
        where: { id },
        data: {
          title,
          content,
          sources: sources ? JSON.stringify(sources) : null,
          updatedAt: new Date(),
        },
      });
    } else {
      // Create new file
      savedFile = await db.document.create({
        data: {
          title,
          content,
          type,
          sources: sources ? JSON.stringify(sources) : null,
          userId: user.id,
        },
      });
    }

    return NextResponse.json({
      success: true,
      file: savedFile,
      fileId: savedFile.id,
    });
  } catch (error) {
    console.error("Error saving file:", error);
    return NextResponse.json(
      { error: "Failed to save file" },
      { status: 500 }
    );
  }
}

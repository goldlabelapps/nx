import { NextResponse } from "next/server";
import { getAllMarkdown } from "@/lib/markdown";

export async function GET() {
  try {
    const guides = getAllMarkdown();
    return NextResponse.json({ guides });
  } catch (error) {
    return NextResponse.json({ guides: [], error: String(error) }, { status: 500 });
  }
}

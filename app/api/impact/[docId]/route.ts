import { NextResponse } from "next/server";
import { computeImpact, DocumentNotFoundError } from "@/lib/impact";
import { notFound } from "@/lib/http";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ docId: string }> },
) {
  const { docId } = await params;
  try {
    return NextResponse.json(computeImpact(docId));
  } catch (error) {
    if (error instanceof DocumentNotFoundError) return notFound(error.message);
    throw error;
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { parseBody } from "@/lib/http";
import { newId } from "@/lib/id";
import type { Document } from "@/lib/types";

// Хранилище в памяти мутабельно, поэтому чтения нельзя статически кешировать.
export const dynamic = "force-dynamic";

const CreateDocument = z.object({
  name: z.string().trim().min(1, "name не может быть пустым"),
  type: z.enum(["audience", "product"]),
});

export async function GET() {
  return NextResponse.json(store.listDocuments());
}

export async function POST(request: Request) {
  const parsed = await parseBody(request, CreateDocument);
  if (!parsed.ok) return parsed.response;

  const doc: Document = {
    id: newId("doc"),
    name: parsed.data.name,
    type: parsed.data.type,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  store.addDocument(doc);
  return NextResponse.json(doc, { status: 201 });
}

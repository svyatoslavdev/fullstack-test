import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { badRequest, parseBody } from "@/lib/http";
import { newId } from "@/lib/id";
import type { Audience } from "@/lib/types";

export const dynamic = "force-dynamic";

const CreateAudience = z.object({
  name: z.string().trim().min(1, "name не может быть пустым"),
  docIds: z.array(z.string().min(1, "docId не может быть пустым")),
});

export async function GET() {
  return NextResponse.json(store.listAudiences());
}

export async function POST(request: Request) {
  const parsed = await parseBody(request, CreateAudience);
  if (!parsed.ok) return parsed.response;

  // Ссылочная целостность: каждый docId должен указывать на существующий документ.
  const unknownDocIds = parsed.data.docIds.filter((id) => !store.getDocument(id));
  if (unknownDocIds.length > 0) {
    return badRequest(`Неизвестные docIds: ${unknownDocIds.join(", ")}`);
  }

  const audience: Audience = {
    id: newId("aud"),
    name: parsed.data.name,
    docIds: parsed.data.docIds,
    interview: { status: "new", content: "" },
    vpcs: [],
  };
  store.addAudience(audience);
  return NextResponse.json(audience, { status: 201 });
}

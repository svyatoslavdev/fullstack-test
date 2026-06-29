import { NextResponse } from "next/server";
import { z } from "zod";
import { store } from "@/lib/store";
import { badRequest, parseBody } from "@/lib/http";
import { newId } from "@/lib/id";
import type { Page } from "@/lib/types";

export const dynamic = "force-dynamic";

const CreatePageSection = z.object({
  name: z.string().trim().min(1, "name секции не может быть пустым"),
  vpcIds: z.array(z.string().min(1, "vpcId не может быть пустым")).default([]),
});

const CreatePage = z.object({
  name: z.string().trim().min(1, "name не может быть пустым"),
  audienceIds: z.array(z.string().min(1, "audienceId не может быть пустым")),
  sections: z.array(CreatePageSection).default([]),
});

export async function GET() {
  return NextResponse.json(store.listPages());
}

export async function POST(request: Request) {
  const parsed = await parseBody(request, CreatePage);
  if (!parsed.ok) return parsed.response;

  // Ссылочная целостность: аудитории должны существовать...
  const unknownAudienceIds = parsed.data.audienceIds.filter((id) => !store.getAudience(id));
  if (unknownAudienceIds.length > 0) {
    return badRequest(`Неизвестные audienceIds: ${unknownAudienceIds.join(", ")}`);
  }

  // ...и каждый указанный VPC должен где-то существовать в графе.
  const allVpcIds = new Set(store.listAudiences().flatMap((a) => a.vpcs.map((v) => v.id)));
  const unknownVpcIds = [
    ...new Set(parsed.data.sections.flatMap((s) => s.vpcIds).filter((id) => !allVpcIds.has(id))),
  ];
  if (unknownVpcIds.length > 0) {
    return badRequest(`Неизвестные vpcIds: ${unknownVpcIds.join(", ")}`);
  }

  const page: Page = {
    id: newId("page"),
    name: parsed.data.name,
    audienceIds: parsed.data.audienceIds,
    sections: parsed.data.sections.map((s) => ({
      id: newId("sec"),
      name: s.name,
      vpcIds: s.vpcIds,
      status: "new",
    })),
  };
  store.addPage(page);
  return NextResponse.json(page, { status: 201 });
}

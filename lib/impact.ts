import { store } from "@/lib/store";
import type { ImpactReport } from "@/lib/types";

// Бросается, когда документа с таким id нет; на уровне роута превращается в 404.
export class DocumentNotFoundError extends Error {
  constructor(public readonly docId: string) {
    super(`Документ не найден: ${docId}`);
    this.name = "DocumentNotFoundError";
  }
}

// Чистое чтение графа зависимостей: возвращает отчёт impact для `docId` и
// НИКОГДА не мутирует store. Бросает DocumentNotFoundError, если документа нет.
export function computeImpact(docId: string): ImpactReport {
  const document = store.getDocument(docId);
  if (!document) throw new DocumentNotFoundError(docId);

  const affectedAudiences = store
    .listAudiences()
    .filter((audience) => audience.docIds.includes(docId));

  const affectedAudienceIds = new Set(affectedAudiences.map((a) => a.id));

  const affectedInterviews = affectedAudiences.map((a) => a.id);

  const affectedVpcs = affectedAudiences.flatMap((a) => a.vpcs.map((v) => v.id));
  const affectedVpcSet = new Set(affectedVpcs);

  const affectedPages: ImpactReport["affectedPages"] = [];
  const affectedSectionIds: string[] = [];
  for (const page of store.listPages()) {
    if (!page.audienceIds.some((id) => affectedAudienceIds.has(id))) continue;
    const affectedSections = page.sections.filter((section) =>
      section.vpcIds.some((id) => affectedVpcSet.has(id)),
    );
    for (const section of affectedSections) affectedSectionIds.push(section.id);
    affectedPages.push({
      id: page.id,
      name: page.name,
      sections: affectedSections.map((section) => section.name),
    });
  }

  return {
    document: { id: document.id, name: document.name },
    affectedAudiences: affectedAudiences.map((a) => ({ id: a.id, name: a.name })),
    affectedInterviews,
    affectedVpcs,
    affectedPages,
    affectedSectionIds,
  };
}

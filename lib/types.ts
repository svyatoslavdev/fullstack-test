// ПРАВИЛО ГРАФА — связи хранятся только в ОДНОМ направлении:
//   Audience.docIds   -> Document
//   Audience.vpcs      (встроены, принадлежат аудитории)
//   Page.audienceIds  -> Audience
//   Section.vpcIds    -> VPC
// Обратные связи (какие аудитории зависят от документа, какие страницы
// используют VPC, ...) НИКОГДА не хранятся — они вычисляются обходом графа.

export type Status = "new" | "applied" | "outdated";

export type DocumentType = "audience" | "product";

export interface Document {
  id: string;
  name: string;
  type: DocumentType;
  status: Status;
  createdAt: string;
}

export interface VPCFields {
  jobs: string[];
  pains: string[];
  gains: string[];
  products: string[];
  painRelievers: string[];
  gainCreators: string[];
}

export interface VPC {
  id: string;
  name: string;
  status: Status;
  fields: VPCFields;
}

export interface Interview {
  status: Status;
  content: string;
}

export interface Audience {
  id: string;
  name: string;
  docIds: string[];
  interview: Interview;
  vpcs: VPC[];
}

export interface Section {
  id: string;
  name: string;
  vpcIds: string[];
  status: Status;
}

export interface Page {
  id: string;
  name: string;
  audienceIds: string[];
  sections: Section[];
}

// Зона поражения каскада для документа. Считается computeImpact() обходом
// графа (обратные связи вычисляются, а не хранятся). Тип общий для сервера
// (impact/cascade) и клиентского UI.
export interface ImpactReport {
  document: { id: string; name: string };
  affectedAudiences: { id: string; name: string }[];
  affectedInterviews: string[];
  affectedVpcs: string[];
  affectedPages: { id: string; name: string; sections: string[] }[];
  // Стабильные id затронутых секций — идентичность узла никогда не опирается
  // на (неуникальные) имена секций.
  affectedSectionIds: string[];
}

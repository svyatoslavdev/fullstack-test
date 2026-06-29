import type { Audience, Document, Page } from "@/lib/types";
import { createSeedData } from "@/lib/seed";

// Синглтон-хранилище в памяти. Коллекции — это Map уровня модуля, живущие всё
// время процесса, поэтому мутации сохраняются между запросами. Экземпляр кладём
// на globalThis, чтобы он переживал hot-reload в dev-режиме Next.js (тот
// переоценивает модули) — состояние графа не сбрасывается между запросами.

interface StoreData {
  documents: Map<string, Document>;
  audiences: Map<string, Audience>;
  pages: Map<string, Page>;
}

function createStore(): StoreData {
  const data: StoreData = {
    documents: new Map(),
    audiences: new Map(),
    pages: new Map(),
  };
  const seed = createSeedData();
  for (const doc of seed.documents) data.documents.set(doc.id, doc);
  for (const audience of seed.audiences) data.audiences.set(audience.id, audience);
  for (const page of seed.pages) data.pages.set(page.id, page);
  return data;
}

const globalForStore = globalThis as unknown as {
  __kbStore?: StoreData;
};

const data: StoreData =
  globalForStore.__kbStore ?? (globalForStore.__kbStore = createStore());

export const store = {
  listDocuments(): Document[] {
    return [...data.documents.values()];
  },
  getDocument(id: string): Document | undefined {
    return data.documents.get(id);
  },
  addDocument(doc: Document): Document {
    data.documents.set(doc.id, doc);
    return doc;
  },
  removeDocument(id: string): boolean {
    return data.documents.delete(id);
  },

  listAudiences(): Audience[] {
    return [...data.audiences.values()];
  },
  getAudience(id: string): Audience | undefined {
    return data.audiences.get(id);
  },
  addAudience(audience: Audience): Audience {
    data.audiences.set(audience.id, audience);
    return audience;
  },
  removeAudience(id: string): boolean {
    return data.audiences.delete(id);
  },

  listPages(): Page[] {
    return [...data.pages.values()];
  },
  getPage(id: string): Page | undefined {
    return data.pages.get(id);
  },
  addPage(page: Page): Page {
    data.pages.set(page.id, page);
    return page;
  },
  removePage(id: string): boolean {
    return data.pages.delete(id);
  },
};

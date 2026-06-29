"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type {
  Audience,
  Document,
  ImpactReport,
  Page,
  Status,
  VPCFields,
} from "@/lib/types";

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

// Возвращает новый Set с переключённым `id` (иммутабельное обновление для state).
function toggled(set: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`GET ${url} -> ${res.status}`);
  return (await res.json()) as T;
}

async function deleteJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { method: "DELETE" });
  if (!res.ok) throw new Error(`DELETE ${url} -> ${res.status}`);
  return (await res.json()) as T;
}

const VPC_FIELDS: ReadonlyArray<{ key: keyof VPCFields; label: string }> = [
  { key: "jobs", label: "Jobs" },
  { key: "pains", label: "Pains" },
  { key: "gains", label: "Gains" },
  { key: "products", label: "Products" },
  { key: "painRelievers", label: "Pain relievers" },
  { key: "gainCreators", label: "Gain creators" },
];

const STATUS_STYLES: Record<Status, string> = {
  new: "bg-blue-100 text-blue-700 ring-blue-200",
  applied: "bg-green-100 text-green-700 ring-green-200",
  outdated: "bg-red-100 text-red-700 ring-red-200",
};

function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        STATUS_STYLES[status],
      )}
    >
      {status}
    </span>
  );
}

function Column({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm">
      <header className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <h2 className="font-semibold text-gray-900">{title}</h2>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
          {count}
        </span>
      </header>
      <div className="space-y-2 p-3">{children}</div>
    </section>
  );
}

const HL_CARD = "border-amber-400 bg-amber-50 ring-2 ring-amber-200";

export default function KnowledgeBoard() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [audiences, setAudiences] = useState<Audience[]>([]);
  const [pages, setPages] = useState<Page[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [impact, setImpact] = useState<ImpactReport | null>(null);
  const [busyDocId, setBusyDocId] = useState<string | null>(null);

  const [expandedAudiences, setExpandedAudiences] = useState<Set<string>>(new Set());
  const [expandedVpcs, setExpandedVpcs] = useState<Set<string>>(new Set());
  const [expandedPages, setExpandedPages] = useState<Set<string>>(new Set());

  const loadAll = useCallback(async () => {
    const [docs, auds, pgs] = await Promise.all([
      getJSON<Document[]>("/api/documents"),
      getJSON<Audience[]>("/api/audiences"),
      getJSON<Page[]>("/api/pages"),
    ]);
    setDocuments(docs);
    setAudiences(auds);
    setPages(pgs);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        await loadAll();
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : "Ошибка загрузки");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadAll]);

  // Разворачиваем затронутые аудитории/страницы, чтобы был виден весь след
  // (VPC, секции).
  const revealTrail = useCallback((report: ImpactReport) => {
    setExpandedAudiences(
      (prev) => new Set([...prev, ...report.affectedAudiences.map((a) => a.id)]),
    );
    setExpandedPages(
      (prev) => new Set([...prev, ...report.affectedPages.map((p) => p.id)]),
    );
  }, []);

  const clearImpact = useCallback(() => {
    setSelectedDocId(null);
    setImpact(null);
  }, []);

  const selectDoc = useCallback(
    async (id: string) => {
      if (selectedDocId === id) {
        clearImpact();
        return;
      }
      setSelectedDocId(id);
      setError(null);
      try {
        const report = await getJSON<ImpactReport>(
          `/api/impact/${encodeURIComponent(id)}`,
        );
        setImpact(report);
        revealTrail(report);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка расчёта impact");
      }
    },
    [selectedDocId, clearImpact, revealTrail],
  );

  const deleteDoc = useCallback(
    async (id: string) => {
      setBusyDocId(id);
      setError(null);
      try {
        const report = await deleteJSON<ImpactReport>(
          `/api/documents/${encodeURIComponent(id)}`,
        );
        await loadAll();
        setSelectedDocId(null);
        // Оставляем подсветку следа на ставших outdated узлах.
        setImpact(report);
        revealTrail(report);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка удаления");
      } finally {
        setBusyDocId(null);
      }
    },
    [loadAll, revealTrail],
  );

  const hl = useMemo(() => {
    return {
      audienceIds: new Set(impact?.affectedAudiences.map((a) => a.id) ?? []),
      interviewIds: new Set(impact?.affectedInterviews ?? []),
      vpcIds: new Set(impact?.affectedVpcs ?? []),
      pageIds: new Set(impact?.affectedPages.map((p) => p.id) ?? []),
      sectionIds: new Set(impact?.affectedSectionIds ?? []),
    };
  }, [impact]);

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Knowledge Base Manager
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Кликни документ — увидишь impact trail. Удали — увидишь каскад.
              </p>
            </div>
            {impact && (
              <button
                onClick={clearImpact}
                className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                Сбросить подсветку
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
            <StatusBadge status="new" />
            <StatusBadge status="applied" />
            <StatusBadge status="outdated" />
            <span className="ml-1 inline-flex items-center rounded px-2 py-0.5 ring-1 ring-inset ring-amber-300 bg-amber-50 text-amber-700">
              подсветка = в impact
            </span>
          </div>

          {impact && (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Impact «{impact.document.name}»: {impact.affectedAudiences.length}{" "}
              аудиторий · {impact.affectedVpcs.length} VPC ·{" "}
              {impact.affectedPages.length} страниц
            </p>
          )}

          {error && (
            <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
        </header>

        {loading ? (
          <p className="text-sm text-gray-500">Загрузка…</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Column title="Документы" count={documents.length}>
              {documents.length === 0 && (
                <p className="px-1 py-2 text-sm text-gray-400">Нет документов</p>
              )}
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => void selectDoc(doc.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      void selectDoc(doc.id);
                    }
                  }}
                  className={cx(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-3 transition",
                    selectedDocId === doc.id
                      ? "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50",
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-gray-900">
                      {doc.name}
                    </div>
                    <div className="mt-0.5 text-xs text-gray-500">{doc.type}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={doc.status} />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        void deleteDoc(doc.id);
                      }}
                      disabled={busyDocId === doc.id}
                      className="rounded-md border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      {busyDocId === doc.id ? "…" : "Удалить"}
                    </button>
                  </div>
                </div>
              ))}
            </Column>

            <Column title="Аудитории" count={audiences.length}>
              {audiences.length === 0 && (
                <p className="px-1 py-2 text-sm text-gray-400">Нет аудиторий</p>
              )}
              {audiences.map((audience) => {
                const open = expandedAudiences.has(audience.id);
                const highlighted = hl.audienceIds.has(audience.id);
                return (
                  <div
                    key={audience.id}
                    className={cx(
                      "rounded-lg border transition",
                      highlighted ? HL_CARD : "border-gray-200",
                    )}
                  >
                    <button
                      onClick={() =>
                        setExpandedAudiences((prev) => toggled(prev, audience.id))
                      }
                      className="flex w-full items-center justify-between gap-2 p-3 text-left"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="text-gray-400">{open ? "▾" : "▸"}</span>
                        <span className="truncate font-medium text-gray-900">
                          {audience.name}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-gray-500">
                        {audience.vpcs.length} VPC
                      </span>
                    </button>

                    {open && (
                      <div className="space-y-3 border-t border-gray-100 p-3">
                        <div
                          className={cx(
                            "rounded-md border p-2",
                            hl.interviewIds.has(audience.id)
                              ? "border-amber-300 bg-amber-50"
                              : "border-gray-200 bg-gray-50",
                          )}
                        >
                          <div className="mb-1 flex items-center justify-between">
                            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                              Интервью
                            </span>
                            <StatusBadge status={audience.interview.status} />
                          </div>
                          <p className="text-sm text-gray-700">
                            {audience.interview.content || "—"}
                          </p>
                        </div>

                        <div className="space-y-2">
                          {audience.vpcs.map((vpc) => {
                            const vOpen = expandedVpcs.has(vpc.id);
                            const vHl = hl.vpcIds.has(vpc.id);
                            return (
                              <div
                                key={vpc.id}
                                className={cx(
                                  "rounded-md border transition",
                                  vHl
                                    ? "border-amber-400 bg-amber-50 ring-1 ring-amber-200"
                                    : "border-gray-200",
                                )}
                              >
                                <button
                                  onClick={() =>
                                    setExpandedVpcs((prev) => toggled(prev, vpc.id))
                                  }
                                  className="flex w-full items-center justify-between gap-2 p-2 text-left"
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    <span className="text-xs text-gray-400">
                                      {vOpen ? "▾" : "▸"}
                                    </span>
                                    <span className="truncate text-sm text-gray-800">
                                      {vpc.name}
                                    </span>
                                  </span>
                                  <StatusBadge status={vpc.status} />
                                </button>

                                {vOpen && (
                                  <dl className="grid grid-cols-1 gap-2 border-t border-gray-100 p-2 sm:grid-cols-2">
                                    {VPC_FIELDS.map(({ key, label }) => {
                                      const values = vpc.fields[key];
                                      return (
                                        <div key={key}>
                                          <dt className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                                            {label}
                                          </dt>
                                          <dd className="text-sm text-gray-700">
                                            {values.length > 0
                                              ? values.join(", ")
                                              : "—"}
                                          </dd>
                                        </div>
                                      );
                                    })}
                                  </dl>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </Column>

            <Column title="Страницы" count={pages.length}>
              {pages.length === 0 && (
                <p className="px-1 py-2 text-sm text-gray-400">Нет страниц</p>
              )}
              {pages.map((page) => {
                const open = expandedPages.has(page.id);
                const highlighted = hl.pageIds.has(page.id);
                return (
                  <div
                    key={page.id}
                    className={cx(
                      "rounded-lg border transition",
                      highlighted ? HL_CARD : "border-gray-200",
                    )}
                  >
                    <button
                      onClick={() =>
                        setExpandedPages((prev) => toggled(prev, page.id))
                      }
                      className="flex w-full items-center justify-between gap-2 p-3 text-left"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="text-gray-400">{open ? "▾" : "▸"}</span>
                        <span className="truncate font-medium text-gray-900">
                          {page.name}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-gray-500">
                        {page.sections.length} секц.
                      </span>
                    </button>

                    {open && (
                      <ul className="space-y-2 border-t border-gray-100 p-3">
                        {page.sections.map((section) => {
                          const sHl = hl.sectionIds.has(section.id);
                          return (
                            <li
                              key={section.id}
                              className={cx(
                                "flex items-center justify-between gap-2 rounded-md border p-2",
                                sHl
                                  ? "border-amber-400 bg-amber-50"
                                  : "border-gray-200",
                              )}
                            >
                              <span className="truncate text-sm text-gray-800">
                                {section.name}
                              </span>
                              <StatusBadge status={section.status} />
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </Column>
          </div>
        )}
      </div>
    </main>
  );
}

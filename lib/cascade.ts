import { store } from "@/lib/store";
import { transition } from "@/lib/status";
import type { ImpactReport } from "@/lib/types";

// Применяет отчёт impact к store: инвалидирует каждый затронутый узел через
// машину состояний. Работает ИСКЛЮЧИТЕЛЬНО ПО ОТЧЁТУ (без повторного обхода
// графа), поэтому GET /impact и DELETE действуют на один и тот же набор узлов.
// Любая смена статуса идёт через transition(status, "invalidate") — это и seed
// единственные, кто пишет `status`.
export function applyImpact(report: ImpactReport): void {
  const affectedVpcIds = new Set(report.affectedVpcs);

  for (const { id } of report.affectedAudiences) {
    const audience = store.getAudience(id);
    if (!audience) continue;

    audience.interview.status = transition(audience.interview.status, "invalidate");

    for (const vpc of audience.vpcs) {
      if (affectedVpcIds.has(vpc.id)) {
        vpc.status = transition(vpc.status, "invalidate");
      }
    }
  }

  const affectedSectionIds = new Set(report.affectedSectionIds);
  for (const affectedPage of report.affectedPages) {
    const page = store.getPage(affectedPage.id);
    if (!page) continue;

    for (const section of page.sections) {
      if (affectedSectionIds.has(section.id)) {
        section.status = transition(section.status, "invalidate");
      }
    }
  }
}

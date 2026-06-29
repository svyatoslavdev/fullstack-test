import { NextResponse } from "next/server";
import { store } from "@/lib/store";
import { computeImpact } from "@/lib/impact";
import { applyImpact } from "@/lib/cascade";
import { notFound } from "@/lib/http";

export const dynamic = "force-dynamic";

// Каскадное удаление:
//   1. считаем отчёт impact (ТОТ ЖЕ обход, что и GET /impact)
//   2. инвалидируем зависимые узлы по отчёту (через transition())
//   3. отвязываем документ от затронутых аудиторий (нет висячих ссылок)
//   4. удаляем документ
//   5. возвращаем полный отчёт (а не пустой 200)
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!store.getDocument(id)) {
    return notFound(`Документ не найден: ${id}`);
  }

  const report = computeImpact(id);
  applyImpact(report);

  // Убираем ставшие висячими прямые ссылки, чтобы аудитории ссылались только на
  // существующие документы — поддерживаем инвариант целостности графа.
  for (const affected of report.affectedAudiences) {
    const audience = store.getAudience(affected.id);
    if (audience) {
      audience.docIds = audience.docIds.filter((docId) => docId !== id);
    }
  }

  store.removeDocument(id);

  return NextResponse.json(report);
}

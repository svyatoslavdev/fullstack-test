import type { Status } from "@/lib/types";

// Машина состояний статусов — ЕДИНСТВЕННОЕ место, где статусы узлов меняются.
// Бизнес- и каскадная логика не должна присваивать `status = "..."` напрямую —
// только через transition(), чтобы все смены статуса были централизованы.

export type StatusEvent =
  | "apply" // узел был (пере)сгенерирован и принят
  | "invalidate"; // зависимость удалена/изменена -> узел больше не актуален

const TRANSITIONS: Record<Status, Record<StatusEvent, Status>> = {
  new: { apply: "applied", invalidate: "outdated" },
  applied: { apply: "applied", invalidate: "outdated" }, // apply идемпотентен
  outdated: { apply: "applied", invalidate: "outdated" },
};

export function transition(current: Status, event: StatusEvent): Status {
  return TRANSITIONS[current][event];
}

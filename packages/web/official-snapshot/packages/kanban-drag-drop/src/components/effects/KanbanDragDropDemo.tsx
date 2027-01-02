"use client";
import { defaults } from "../../content/effects/kanban-drag-drop/constants";
import { readNumber, type EffectModule } from "../../content/effects/types";
import { KanbanDragDrop } from "./KanbanDragDrop";
export const KanbanDragDropDemo: EffectModule["Demo"] = ({ params, locale, compact }) => (
  <div
    data-demo="kanban-drag-drop"
    className="flex w-full justify-center text-ink text-sm"
    style={{ maxWidth: compact ? 268 : 320 }}
  >
    <KanbanDragDrop
      zh={locale === "zh"}
      lift={readNumber(params, "lift", defaults.lift)}
      duration={readNumber(params, "duration", defaults.duration)}
    />
  </div>
);

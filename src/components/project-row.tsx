import type { ReactNode } from "react";
import type { Project } from "@/content/profile";
import type { PanelId } from "@/content/sources";
import { MetricFigure } from "./metric-figure";

export function ProjectRow({ project, onOpen }: { project: Project; onOpen(id: PanelId): void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(`projects/${project.slug}`)}
      className="grid w-full grid-cols-1 gap-4 border-b border-line py-[18px] text-left
        hover:bg-accent-tint @3xl:grid-cols-[15rem_1fr_13rem] @3xl:items-center @3xl:gap-7"
    >
      <span className="min-w-0">
        <span className="block font-serif text-[18px] font-medium">{project.name}</span>
        <span className="mt-1 block text-[13px] text-muted">{project.stack.slice(0, 3).join(" · ")}</span>
      </span>
      <span className="font-serif text-[15px] text-muted">{project.summary}</span>
      <MetricFigure metric={project.metrics[0]} />
    </button>
  );
}

export function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="border-b border-line pb-2.5 font-sans text-[13px] font-medium text-muted">
      {children}
    </h2>
  );
}

export function BarLegend() {
  return (
    <p className="mt-3 font-serif text-xs text-muted italic">
      Each bar starts at zero and the tick marks the baseline. Blue is how far I beat it; an empty box is how far
      short I fell.
    </p>
  );
}

import { profile, work } from "@/content/profile";
import type { PanelId } from "@/content/sources";
import { Orb } from "./orb";
import { ViewSwitch } from "./view-switch";

const tiles = work.tiles.map((tile) => {
  const item = tile.source.startsWith("projects/")
    ? profile.projects.find((project) => `projects/${project.slug}` === tile.source)!
    : profile.experience.find((job) => `experience/${job.slug}` === tile.source)!;
  return { ...tile, item, metric: item.metrics[tile.metric] };
});

export function WorkView({ onOpen, onAsk, inert }: {
  onOpen(id: PanelId): void;
  onAsk(): void;
  inert: boolean;
}) {
  const education = profile.education[0];
  const [educationStart, educationEnd] = education.dates.split(" – ");

  return (
    <main inert={inert} className="@container min-w-0 flex-1 px-5 pt-[34px] pb-32 sm:px-8">
      <div className="mx-auto max-w-[72rem]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex min-w-0 items-center gap-4">
            <div className="shrink-0"><Orb size={52} /></div>
            <div>
              <h1 className="text-[34px] leading-tight font-bold tracking-[-0.03em]">{profile.name}</h1>
              <p className="mt-[3px] text-sm text-muted">{work.tagline}</p>
            </div>
          </div>
          <ViewSwitch view="work" onChange={(next) => {
            if (next === "ask") onAsk();
          }} />
        </div>
        <div className="mt-7 grid grid-cols-1 gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
          {tiles.map((tile) => (
            <button
              type="button"
              key={tile.source}
              onClick={() => onOpen(tile.source)}
              aria-label={`${tile.kicker}: ${tile.metric.value} ${tile.metric.label}`}
              className="glass flex min-h-[198px] flex-col justify-between gap-5 rounded-2xl p-[18px]
                text-left hover:bg-glass-strong"
            >
              <span className="font-mono text-[11px] tracking-[0.06em] text-muted uppercase">{tile.kicker}</span>
              <span>
                <span className="block text-[52px] leading-none font-semibold tracking-[-0.04em] text-accent">
                  {tile.metric.value}
                </span>
                <span className="mt-1.5 block text-[13px] leading-snug text-muted">{tile.metric.label}</span>
                <span className="mt-2.5 block text-[13.5px] font-semibold">
                  {"stack" in tile.item ? `${tile.item.stack.slice(0, 3).join(" · ")} ↗` : tile.item.org}
                </span>
              </span>
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-3 @4xl:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="experience-heading" className="glass min-w-0 rounded-2xl p-[18px]">
            <h2 id="experience-heading" className="mb-3 font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
              Experience
            </h2>
            {profile.experience.map((job) => {
              const metric = job.metrics[work.experienceMetric[job.slug]];
              return (
                <button
                  type="button"
                  key={job.slug}
                  onClick={() => onOpen(`experience/${job.slug}`)}
                  className="flex w-full flex-wrap items-center gap-3 border-t border-line py-[9px]
                    text-left first-of-type:border-t-0 hover:bg-glass-strong"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#0a5aa8] text-[10px]
                    font-bold text-white" aria-hidden="true">BCH</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-bold">{job.role}</span>
                    <span className="block text-xs text-muted">{job.org} · {job.location}</span>
                  </span>
                  <span className="ml-auto w-full pl-11 font-mono text-xs sm:w-auto sm:max-w-[45%] sm:pl-0 sm:text-right">
                    <span className="font-semibold text-accent">{metric.value}</span> {metric.label}
                    <span className="mt-0.5 block text-[11px] text-muted">{job.dates}</span>
                  </span>
                </button>
              );
            })}
            <div className="flex flex-wrap items-center gap-3 border-t border-line py-[9px]">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#990000] text-[10px]
                font-bold text-white" aria-hidden="true">USC</span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold">MS Applied Data Science</p>
                <p className="text-xs text-muted">{education.school}</p>
              </div>
              <div className="ml-auto w-full pl-11 font-mono text-xs sm:w-auto sm:pl-0 sm:text-right">
                <p className="font-bold">{educationEnd}</p>
                <p className="mt-0.5 text-[11px] text-muted">{educationStart} –</p>
              </div>
            </div>
          </section>
          <section aria-labelledby="skills-heading" className="glass min-w-0 rounded-2xl p-[18px]">
            <h2 id="skills-heading" className="mb-3 font-mono text-[11px] tracking-[0.06em] text-muted uppercase">
              Skills
            </h2>
            <ul className="flex flex-wrap gap-1.5 font-mono text-[11.5px] text-muted">
              {work.skills.map((skill) => (
                <li key={skill} className="rounded-full border border-line px-[9px] py-1">{skill}</li>
              ))}
            </ul>
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[13px]">
              <p className="text-muted">Want the details?</p>
              <button type="button" onClick={onAsk} className="font-medium">Ask William AI →</button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

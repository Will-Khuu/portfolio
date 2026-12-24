import { profile } from "@/content/profile";
import type { PanelId } from "@/content/sources";
import { MetricFigure } from "./metric-figure";
import { Orb } from "./orb";

export function WorkView({ onOpen, onAsk, inert }: {
  onOpen(id: PanelId): void;
  onAsk(): void;
  inert: boolean;
}) {
  const education = profile.education[0];
  const school = education.school === "University of Southern California" ? "USC" : education.school;

  return (
    <main inert={inert} className="@container min-w-0 flex-1 px-5 pt-[34px]
      pb-[calc(8rem+env(safe-area-inset-bottom))] sm:px-8">
      <div className="mx-auto max-w-[60rem] space-y-[72px]">
        <header>
          <Orb size={52} />
          <h1 className="mt-5 font-serif text-[44px] leading-tight font-medium tracking-[-0.015em]">
            {profile.name}
          </h1>
          <p className="mt-3 font-serif text-[19px] text-muted">Data science, product, AI</p>
          <p className="mt-1 text-[13px] text-muted">
            {education.degree.replace("Master of Science in ", "MS ")}, {school} · {profile.location.split(",")[0]}
          </p>
        </header>

        <section aria-labelledby="projects-heading">
          <h2 id="projects-heading" className="border-b border-line pb-2.5 text-[13px] font-medium text-muted">
            Projects
          </h2>
          {profile.projects.map((project) => (
            <button
              type="button"
              key={project.slug}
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
          ))}
          <p className="mt-3 font-serif text-xs text-muted italic">
            Bar: my result. Tick: the baseline it&apos;s compared with. Each bar starts at zero.
          </p>
        </section>

        <section aria-labelledby="experience-heading">
          <h2 id="experience-heading" className="border-b border-line pb-2.5 text-[13px] font-medium text-muted">
            Experience
          </h2>
          {profile.experience.map((job) => (
            <button
              type="button"
              key={job.slug}
              onClick={() => onOpen(`experience/${job.slug}`)}
              className="grid w-full grid-cols-1 gap-4 border-b border-line py-[18px] text-left
                hover:bg-accent-tint @3xl:grid-cols-[1fr_13rem] @3xl:items-center @3xl:gap-7"
            >
              <span className="min-w-0">
                <span className="block font-serif text-[18px] font-medium">{job.role}</span>
                <span className="mt-1 block text-[13px] text-muted">{job.org} · {job.location} · {job.dates}</span>
              </span>
              <MetricFigure metric={job.metrics[0]} />
            </button>
          ))}
        </section>

        <section aria-labelledby="education-heading">
          <h2 id="education-heading" className="border-b border-line pb-2.5 text-[13px] font-medium text-muted">
            Education
          </h2>
          <ul>
            {profile.education.map((school) => (
              <li key={school.school} className="border-b border-line py-[18px]">
                <p className="font-serif text-base">{school.degree}</p>
                <p className="mt-1 text-[13px] text-muted">{school.school} · {school.dates}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="skills-heading">
          <h2 id="skills-heading" className="border-b border-line pb-2.5 text-[13px] font-medium text-muted">
            Skills
          </h2>
          <dl>
            {profile.skills.map((group) => (
              <div key={group.name} className="grid gap-2 border-b border-line py-[18px] @3xl:grid-cols-[11rem_1fr] @3xl:gap-7">
                <dt className="text-[13px] text-muted">{group.name}</dt>
                <dd className="font-serif text-[15px]">{group.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-2 font-serif text-[17px]">
          <span>Questions about any of this?</span>
          <button type="button" onClick={onAsk} className="underline decoration-line underline-offset-[3px] hover:decoration-current">
            Ask William AI →
          </button>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      </div>
    </main>
  );
}

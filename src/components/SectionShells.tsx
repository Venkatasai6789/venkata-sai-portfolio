import { PORTFOLIO } from '../data/portfolio';
import { LetsTalkActionButton } from './LetsTalkCard';

export function SectionShells() {
  return (
    <div className="relative z-10 bg-[var(--surface-page)] text-white">
      {/* About Anchor Shell */}
      <section
        id="about"
        className="section-anchor mx-auto max-w-[1440px] px-[var(--hero-padding-x)] py-24 md:py-32"
      >
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.03em] text-white">
              About
            </h2>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/68">
              {PORTFOLIO.contact.location}
            </p>
          </div>
          <div>
            <p className="max-w-[65ch] text-[1.0625rem] leading-[1.7] text-white/88">
              {PORTFOLIO.aboutSummary}
            </p>
            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4">
              {PORTFOLIO.proofPoints.map((item) => (
                <div key={item.label}>
                  <dt className="text-[0.8125rem] text-white/62">{item.label}</dt>
                  <dd className="mt-1 text-[1.25rem] font-bold tracking-[-0.02em] text-white tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Projects Anchor Shell */}
      <section
        id="projects"
        className="section-anchor mx-auto max-w-[1440px] border-t border-white/10 px-[var(--hero-padding-x)] py-24 md:py-32"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.03em] text-white">
            Selected Projects
          </h2>
          <a
            href={PORTFOLIO.contact.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 text-[0.875rem] font-medium text-white/75 underline decoration-white/30 underline-offset-4 transition-colors duration-200 hover:text-white"
          >
            View all 13 repositories on GitHub
          </a>
        </div>

        <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {PORTFOLIO.featuredProjects.map((project) => (
            <article
              key={project.id}
              className="grid gap-4 py-7 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_auto] md:items-start md:gap-8"
            >
              <div>
                <h3 className="text-[1.125rem] font-semibold tracking-[-0.02em] text-white">
                  {project.title}
                </h3>
                <p className="mt-1 text-[0.8125rem] text-white/62">
                  {project.role} · <span className="tabular-nums">{project.year}</span>
                </p>
                <p className="mt-2 text-[0.8125rem] font-medium text-[#f67624]">
                  {project.highlight}
                </p>
              </div>

              <div>
                <p className="max-w-[62ch] text-[0.9375rem] leading-relaxed text-white/80">
                  {project.summary}
                </p>
                <p className="mt-3 text-[0.8125rem] text-white/55">
                  {project.stack.join(' / ')}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="press-tactile inline-flex min-h-[40px] items-center rounded-[var(--radius-xs)] border border-white/18 px-3.5 text-[0.8125rem] font-medium text-white no-underline hover:border-white/45"
                >
                  Source
                </a>
                {project.liveDemo && (
                  <LetsTalkActionButton
                    href={project.liveDemo}
                    target="_blank"
                    rel="noreferrer"
                    label="Live"
                    direction="ne"
                    size="compact"
                  />
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Experience Anchor Shell */}
      <section
        id="experience"
        className="section-anchor mx-auto max-w-[1440px] border-t border-white/10 px-[var(--hero-padding-x)] py-24 md:py-32"
      >
        <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.03em] text-white">
          Experience
        </h2>
        <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {PORTFOLIO.experience.map((exp) => (
            <div
              key={exp.organization}
              className="grid gap-4 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-8"
            >
              <div>
                <h3 className="text-[1.125rem] font-semibold tracking-[-0.02em] text-white">
                  {exp.organization}
                </h3>
                <p className="mt-1 text-[0.875rem] text-white/75">{exp.role}</p>
                <p className="mt-1 text-[0.8125rem] text-white/55 tabular-nums">
                  {exp.period} · {exp.location}
                </p>
              </div>
              <div>
                <p className="max-w-[62ch] text-[0.9375rem] leading-relaxed text-white/82">
                  {exp.summary}
                </p>
                {exp.links && (
                  <div className="mt-4 flex flex-wrap gap-4">
                    {exp.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[0.8125rem] font-medium text-[#f67624] underline decoration-[#f67624]/40 underline-offset-4 hover:text-white"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Skills Anchor Shell */}
      <section
        id="skills"
        className="section-anchor mx-auto max-w-[1440px] border-t border-white/10 px-[var(--hero-padding-x)] py-24 md:py-32"
      >
        <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.03em] text-white">
          Skills
        </h2>
        <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
          {PORTFOLIO.skills.map((group) => (
            <div
              key={group.category}
              className="grid gap-3 py-6 md:grid-cols-[240px_minmax(0,1fr)] md:items-baseline"
            >
              <h3 className="text-[0.9375rem] font-semibold text-white">
                {group.category}
              </h3>
              <p className="text-[0.9375rem] leading-relaxed text-white/78">
                {group.items.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Gallery & Recognition Anchor Shell */}
      <section
        id="gallery"
        className="section-anchor mx-auto max-w-[1440px] border-t border-white/10 px-[var(--hero-padding-x)] py-24 md:py-32"
      >
        <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-bold tracking-[-0.03em] text-white">
          Gallery &amp; Recognition
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {PORTFOLIO.galleryHighlights.map((item) => (
            <div
              key={item.title}
              className="rounded-[var(--radius-md)] border border-white/10 bg-[#0D0B0B] p-6"
            >
              <h3 className="text-[1.0625rem] font-semibold tracking-[-0.015em] text-white">
                {item.title}
              </h3>
              <p className="mt-1 text-[0.8125rem] font-medium text-[#f67624]">
                {item.meta}
              </p>
              <p className="mt-3 text-[0.9rem] leading-relaxed text-white/75">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Close */}
      <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-[var(--hero-padding-x)] py-10 text-[0.8125rem] text-white/60">
        <p translate="no">
          {PORTFOLIO.yearStamp} {PORTFOLIO.fullName}
        </p>
        <div className="flex items-center gap-6">
          <a
            href={PORTFOLIO.resume.href}
            download={PORTFOLIO.resume.fileName}
            className="text-white/75 no-underline transition-colors duration-200 hover:text-white"
          >
            Resume PDF
          </a>
          <LetsTalkActionButton
            to={PORTFOLIO.letsTalkCard.href}
            label={PORTFOLIO.letsTalkCard.eyebrow}
            direction="ne"
            size="compact"
          />
        </div>
      </footer>
    </div>
  );
}

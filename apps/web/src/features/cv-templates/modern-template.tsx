/**
 * Modern CV template — left sidebar with accent color + main content area.
 * Used for both the live preview and PDF export (Phase 10).
 */

import type { CvDetail } from '@/lib/api/types'

interface TemplateProps {
  cv: CvDetail
  scale?: number
}

export function ModernTemplate({ cv, scale = 1 }: TemplateProps) {
  const {
    personalInfo: p,
    summary,
    experiences,
    educations,
    skills,
    languages,
    certifications,
    customization,
  } = cv
  const accent = customization.accentColor

  return (
    <article
      aria-label={`Aperçu du CV : ${p.fullName || 'Sans nom'}`}
      className="flex bg-white font-sans text-[13px] text-gray-800"
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        width: '210mm',
        minHeight: '297mm',
        boxSizing: 'border-box',
      }}
    >
      {/* Sidebar */}
      <aside
        className="flex w-[62mm] shrink-0 flex-col gap-6 p-8 text-white"
        style={{ backgroundColor: accent }}
      >
        <div>
          <h1 className="text-2xl font-bold leading-tight">
            {p.fullName || 'Votre nom'}
          </h1>
          {p.jobTitle ? (
            <p className="mt-1 text-sm opacity-80">{p.jobTitle}</p>
          ) : null}
        </div>

        <div className="grid gap-1 text-xs opacity-90">
          {p.email ? <p>{p.email}</p> : null}
          {p.phone ? <p>{p.phone}</p> : null}
          {p.address ? <p>{p.address}</p> : null}
          {p.linkedin ? <p>{p.linkedin}</p> : null}
        </div>

        {skills.length > 0 ? (
          <div>
            <h2 className="mb-2 text-[10px] font-bold uppercase tracking-widest opacity-70">
              Compétences
            </h2>
            <div className="grid gap-1.5">
              {skills.map((s) => (
                <span className="text-xs" key={s.id}>
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {languages.length > 0 ? (
          <div>
            <h2 className="mb-2 text-[10px] font-bold uppercase tracking-widest opacity-70">
              Langues
            </h2>
            <div className="grid gap-1.5">
              {languages.map((l) => (
                <div key={l.id}>
                  <p className="text-xs">{l.name}</p>
                  <p className="text-[10px] opacity-70">{l.level}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">
        {summary ? (
          <section className="mb-6">
            <h2
              className="mb-2 text-[11px] font-bold uppercase tracking-widest"
              style={{ color: accent }}
            >
              Profil
            </h2>
            <p className="text-xs leading-5 text-gray-700">{summary}</p>
          </section>
        ) : null}

        {experiences.length > 0 ? (
          <section className="mb-6">
            <h2
              className="mb-3 text-[11px] font-bold uppercase tracking-widest"
              style={{ color: accent }}
            >
              Expérience
            </h2>
            <div className="grid gap-4">
              {experiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold text-gray-900">{exp.role}</p>
                    <p className="shrink-0 text-xs text-gray-400">
                      {exp.startDate} —{' '}
                      {exp.current ? 'Présent' : (exp.endDate ?? '')}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">
                    {exp.company}
                    {exp.location ? ` · ${exp.location}` : ''}
                  </p>
                  {exp.description ? (
                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      {exp.description}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {educations.length > 0 ? (
          <section className="mb-6">
            <h2
              className="mb-3 text-[11px] font-bold uppercase tracking-widest"
              style={{ color: accent }}
            >
              Formation
            </h2>
            <div className="grid gap-3">
              {educations.map((edu) => (
                <div className="flex justify-between gap-2" key={edu.id}>
                  <div>
                    <p className="font-semibold text-gray-900">{edu.degree}</p>
                    <p className="text-xs text-gray-500">
                      {edu.institution}
                      {edu.field ? ` · ${edu.field}` : ''}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs text-gray-400">
                    {edu.startDate} —{' '}
                    {edu.current ? 'Présent' : (edu.endDate ?? '')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {certifications.length > 0 ? (
          <section>
            <h2
              className="mb-3 text-[11px] font-bold uppercase tracking-widest"
              style={{ color: accent }}
            >
              Certifications
            </h2>
            <div className="grid gap-2">
              {certifications.map((c) => (
                <div key={c.id}>
                  <p className="text-xs font-medium text-gray-800">{c.name}</p>
                  <p className="text-xs text-gray-400">
                    {c.issuer} · {c.date}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </article>
  )
}

/**
 * Minimal CV template — clean single-column layout with thin typographic rules.
 * Used for both the live preview and PDF export (Phase 10).
 */

import type { CvDetail } from '@/lib/api/types'

interface TemplateProps {
  cv: CvDetail
  scale?: number
}

export function MinimalTemplate({ cv, scale = 1 }: TemplateProps) {
  const {
    personalInfo: p,
    summary,
    experiences,
    educations,
    skills,
    languages,
    certifications,
  } = cv

  return (
    <article
      aria-label={`Aperçu du CV : ${p.fullName || 'Sans nom'}`}
      className="bg-white font-sans text-[13px] text-gray-800"
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        width: '210mm',
        minHeight: '297mm',
        padding: '18mm 16mm',
        boxSizing: 'border-box',
      }}
    >
      <header className="mb-7">
        <h1 className="text-4xl font-light tracking-wide text-gray-900">
          {p.fullName || 'Votre nom'}
        </h1>
        {p.jobTitle ? (
          <p className="mt-1 text-sm text-gray-500">{p.jobTitle}</p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-x-4 text-xs text-gray-400">
          {p.email ? <span>{p.email}</span> : null}
          {p.phone ? <span>{p.phone}</span> : null}
          {p.address ? <span>{p.address}</span> : null}
        </div>
      </header>

      {summary ? (
        <section className="mb-6">
          <p className="text-sm leading-6 text-gray-600 italic">{summary}</p>
        </section>
      ) : null}

      {experiences.length > 0 ? (
        <section className="mb-6">
          <h2 className="mb-4 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
            Expérience
          </h2>
          <div className="grid gap-5">
            {experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <p className="font-medium text-gray-900">{exp.role}</p>
                  <p className="shrink-0 text-xs text-gray-400">
                    {exp.startDate} —{' '}
                    {exp.current ? 'Présent' : (exp.endDate ?? '')}
                  </p>
                </div>
                <p className="text-xs text-gray-400">
                  {exp.company}
                  {exp.location ? `, ${exp.location}` : ''}
                </p>
                {exp.description ? (
                  <p className="mt-1.5 text-xs leading-5 text-gray-600">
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
          <h2 className="mb-4 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
            Formation
          </h2>
          <div className="grid gap-3">
            {educations.map((edu) => (
              <div
                className="flex items-baseline justify-between gap-4"
                key={edu.id}
              >
                <div>
                  <p className="font-medium text-gray-900">{edu.degree}</p>
                  <p className="text-xs text-gray-400">{edu.institution}</p>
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

      <div className="grid gap-6 sm:grid-cols-2">
        {skills.length > 0 ? (
          <section>
            <h2 className="mb-3 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
              Compétences
            </h2>
            <ul className="grid gap-1">
              {skills.map((s) => (
                <li className="text-xs text-gray-700" key={s.id}>
                  {s.name}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {languages.length > 0 ? (
          <section>
            <h2 className="mb-3 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
              Langues
            </h2>
            <ul className="grid gap-1">
              {languages.map((l) => (
                <li className="text-xs text-gray-700" key={l.id}>
                  {l.name} · <span className="text-gray-400">{l.level}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      {certifications.length > 0 ? (
        <section className="mt-6">
          <h2 className="mb-3 border-b border-gray-200 pb-1 text-xs font-semibold uppercase tracking-widest text-gray-400">
            Certifications
          </h2>
          <ul className="grid gap-2">
            {certifications.map((c) => (
              <li key={c.id}>
                <p className="text-xs font-medium text-gray-800">{c.name}</p>
                <p className="text-xs text-gray-400">
                  {c.issuer} · {c.date}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}

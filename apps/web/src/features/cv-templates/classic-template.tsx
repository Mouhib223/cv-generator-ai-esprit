/**
 * Classic CV template — traditional two-section layout.
 * Used for both the live preview and PDF export (Phase 10).
 */

import type { CvDetail } from '@/lib/api/types'

interface TemplateProps {
  cv: CvDetail
  scale?: number
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="border-t border-[var(--cv-border)] pt-5 pb-2">
      <h2
        className="mb-3 text-[11px] font-bold uppercase tracking-widest"
        style={{ color: 'var(--cv-accent)' }}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

export function ClassicTemplate({ cv, scale = 1 }: TemplateProps) {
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
      className="bg-white font-sans text-[13px] leading-relaxed text-gray-800"
      style={
        {
          '--cv-accent': accent,
          '--cv-border': '#e5e7eb',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          width: '210mm',
          minHeight: '297mm',
          padding: '16mm 14mm',
          boxSizing: 'border-box',
        } as React.CSSProperties
      }
    >
      {/* Header */}
      <header className="mb-6 border-b-2 pb-6" style={{ borderColor: accent }}>
        <h1 className="text-3xl font-bold text-gray-900">
          {p.fullName || 'Votre nom'}
        </h1>
        {p.jobTitle ? (
          <p className="mt-1 text-base font-medium" style={{ color: accent }}>
            {p.jobTitle}
          </p>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
          {p.email ? <span>{p.email}</span> : null}
          {p.phone ? <span>{p.phone}</span> : null}
          {p.address ? <span>{p.address}</span> : null}
          {p.linkedin ? <span>{p.linkedin}</span> : null}
          {p.github ? <span>{p.github}</span> : null}
        </div>
      </header>

      {/* Summary */}
      {summary ? (
        <Section title="Profil">
          <p className="text-sm leading-6 text-gray-700">{summary}</p>
        </Section>
      ) : null}

      {/* Experiences */}
      {experiences.length > 0 ? (
        <Section title="Expérience professionnelle">
          <div className="grid gap-4">
            {experiences.map((exp) => (
              <div key={exp.id}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-gray-900">{exp.role}</p>
                    <p className="text-xs text-gray-500">
                      {exp.company}
                      {exp.location ? ` · ${exp.location}` : ''}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs text-gray-400">
                    {exp.startDate} —{' '}
                    {exp.current ? 'Présent' : (exp.endDate ?? '')}
                  </p>
                </div>
                {exp.description ? (
                  <p className="mt-1.5 text-xs leading-5 text-gray-600">
                    {exp.description}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Education */}
      {educations.length > 0 ? (
        <Section title="Formation">
          <div className="grid gap-3">
            {educations.map((edu) => (
              <div
                className="flex items-start justify-between gap-4"
                key={edu.id}
              >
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
        </Section>
      ) : null}

      {/* Skills */}
      {skills.length > 0 ? (
        <Section title="Compétences">
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span
                className="rounded-full border px-3 py-0.5 text-xs"
                key={s.id}
                style={{ borderColor: accent, color: accent }}
              >
                {s.name}
              </span>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Languages */}
      {languages.length > 0 ? (
        <Section title="Langues">
          <div className="flex flex-wrap gap-4">
            {languages.map((l) => (
              <div key={l.id}>
                <span className="text-sm font-medium text-gray-800">
                  {l.name}
                </span>
                <span className="ml-1 text-xs text-gray-400">· {l.level}</span>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Certifications */}
      {certifications.length > 0 ? (
        <Section title="Certifications">
          <div className="grid gap-2">
            {certifications.map((c) => (
              <div key={c.id}>
                <p className="text-sm font-medium text-gray-800">{c.name}</p>
                <p className="text-xs text-gray-400">
                  {c.issuer} · {c.date}
                </p>
              </div>
            ))}
          </div>
        </Section>
      ) : null}
    </article>
  )
}

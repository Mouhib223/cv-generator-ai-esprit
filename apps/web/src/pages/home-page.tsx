import {
  ArrowRight,
  Bot,
  Check,
  Download,
  FileText,
  Layers,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

const highlights = [
  'Un CV fidèle à votre parcours, sans invention',
  'Trois templates professionnels personnalisables',
  'Export PDF en un clic',
]

const features = [
  {
    icon: Bot,
    title: 'IA responsable',
    description:
      'Génération de résumé, synthèse des compétences et amélioration des expériences. Vos données restent sous votre contrôle.',
  },
  {
    icon: Layers,
    title: 'Éditeur en direct',
    description:
      'Modifiez votre CV et visualisez le rendu en temps réel. Choisissez votre template et personnalisez les couleurs.',
  },
  {
    icon: FileText,
    title: 'Historique de versions',
    description:
      'Sauvegardez des instantanés de votre CV, comparez les versions et restaurez en un clic.',
  },
  {
    icon: Download,
    title: 'Export PDF',
    description:
      'Téléchargez un PDF haute qualité prêt à envoyer à tout recruteur.',
  },
]

const steps = [
  {
    num: '01',
    title: 'Renseignez votre parcours',
    description:
      'Saisissez vos expériences, formations, compétences et certifications dans un formulaire guidé.',
  },
  {
    num: '02',
    title: "Laissez l'IA vous assister",
    description:
      "Obtenez des propositions de résumé et d'amélioration basées sur vos vraies informations, pas des inventions.",
  },
  {
    num: '03',
    title: 'Personnalisez et exportez',
    description:
      'Choisissez votre template, ajustez les couleurs et exportez en PDF.',
  },
]

export function HomePage() {
  return (
    <main>
      {/* Hero */}
      <section className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20">
        <div className="max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-secondary-foreground">
            <Sparkles aria-hidden="true" className="size-3.5 text-primary" />
            Votre parcours, présenté avec justesse
          </div>
          <h1 className="font-display text-5xl leading-[1.04] text-foreground sm:text-6xl lg:text-7xl">
            SmartCV AI
          </h1>
          <p className="mt-5 max-w-xl text-xl leading-8 text-muted-foreground sm:text-2xl">
            Des CV professionnels, fidèles à votre parcours.
          </p>
          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            Organisez vos expériences, mettez vos compétences en valeur et
            préparez un document qui vous ressemble — avec l'aide de l'IA.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild className="gap-2" size="lg">
              <Link to="/inscription">
                Créer mon CV
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/connexion">Se connecter</Link>
            </Button>
          </div>
          <ul className="mt-9 grid gap-3 text-sm text-muted-foreground">
            {highlights.map((h) => (
              <li className="flex items-center gap-2" key={h}>
                <Check aria-hidden="true" className="size-4 text-primary" />
                {h}
              </li>
            ))}
          </ul>
        </div>

        {/* CV preview card */}
        <div
          aria-label="Aperçu d'un CV professionnel"
          className="relative mx-auto w-full max-w-lg"
        >
          <div className="absolute -inset-4 -z-10 rounded-2xl border border-primary/10 bg-secondary/60" />
          <article className="rounded-lg border border-border bg-card p-6 shadow-soft sm:p-9">
            <header className="flex items-start justify-between gap-4 border-b border-border pb-6">
              <div>
                <p className="text-xs font-semibold uppercase text-primary">
                  Curriculum vitae
                </p>
                <h2 className="mt-3 font-display text-3xl text-foreground">
                  Camille Martin
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Cheffe de projet numérique
                </p>
              </div>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                CM
              </span>
            </header>
            <section className="border-b border-border py-5">
              <h3 className="text-xs font-bold uppercase text-muted-foreground">
                Profil
              </h3>
              <p className="mt-2 text-sm leading-6 text-card-foreground">
                Professionnelle du numérique, spécialisée en coordination
                d'équipes et en livraison de produits accessibles.
              </p>
            </section>
            <section className="border-b border-border py-5">
              <h3 className="text-xs font-bold uppercase text-muted-foreground">
                Expérience
              </h3>
              <div className="mt-3 flex justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-card-foreground">
                    Cheffe de projet
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Atelier numérique · Paris
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  2022 — 2025
                </span>
              </div>
            </section>
            <section className="pt-5">
              <h3 className="text-xs font-bold uppercase text-muted-foreground">
                Compétences
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {['Gestion de projet', 'Figma', 'Accessibilité'].map((s) => (
                  <span
                    className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                    key={s}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </section>
          </article>
          <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
            <span>Un aperçu de votre prochain CV</span>
            <span className="font-medium text-primary">
              Prêt à personnaliser
            </span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        aria-labelledby="features-heading"
        className="border-t border-border bg-card"
      >
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <h2
            className="font-display text-3xl text-foreground sm:text-4xl"
            id="features-heading"
          >
            Tout ce qu'il vous faut
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            SmartCV AI combine un éditeur de CV complet avec une assistance IA
            conçue pour rester honnête sur votre parcours.
          </p>
          <dl className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title}>
                <dt className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="text-sm font-semibold text-foreground">
                    {title}
                  </span>
                </dt>
                <dd className="mt-3 text-sm leading-6 text-muted-foreground">
                  {description}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <h2
            className="font-display text-3xl text-foreground sm:text-4xl"
            id="how-heading"
          >
            Comment ça marche
          </h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {steps.map(({ num, title, description }) => (
              <li key={num}>
                <p className="font-display text-5xl text-primary/20">{num}</p>
                <h3 className="mt-3 text-base font-semibold text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border bg-primary">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <h2 className="font-display text-3xl text-primary-foreground sm:text-4xl">
            Prêt à créer votre CV ?
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-primary-foreground/80">
            Rejoignez SmartCV AI et construisez votre prochain CV en quelques
            minutes.
          </p>
          <Button
            asChild
            className="mt-8 gap-2 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
            size="lg"
          >
            <Link to="/inscription">
              Commencer gratuitement
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  )
}

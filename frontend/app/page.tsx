import Link from "next/link";
import { ArrowRight, BookOpenCheck, ListChecks, Search, ShieldCheck, Sparkles, Workflow } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { SiteHeader } from "@/components/layout/site-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const FEATURES = [
  {
    icon: ListChecks,
    title: "Structured research plans",
    description: "Every question is broken into focused research tasks with clear objectives and search queries.",
  },
  {
    icon: Search,
    title: "Live web research",
    description: "Sources are gathered from the web and organised so each finding can be traced back.",
  },
  {
    icon: BookOpenCheck,
    title: "Cited, readable reports",
    description: "Get an abstract, sections, discussion, limitations and references you can export.",
  },
  {
    icon: Workflow,
    title: "Transparent progress",
    description: "Watch each workflow stage as it runs, and retry a failed run from where it stopped.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    description: "Your research belongs to your account. Nobody else can read, retry or delete it.",
  },
  {
    icon: Sparkles,
    title: "Built for depth",
    description: "Synthesis and report writing go beyond a single search so conclusions rest on evidence.",
  },
];

const STEPS = [
  { title: "Ask", description: "Describe the question you want investigated." },
  { title: "Research", description: "The agent plans, searches and evaluates sources." },
  { title: "Synthesize", description: "Findings are combined into a coherent analysis." },
  { title: "Read & export", description: "Review the report, copy it, or download it." },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5" aria-hidden /> AI-powered research workspace
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
            From question to cited research report, automatically.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
            ResearchMate AI plans the investigation, searches for information, evaluates sources and writes a
            well-structured report — so you can focus on the answer.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/register" className={buttonVariants({ size: "lg", className: "h-11 px-5 text-base" })}>
              Start researching <ArrowRight />
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-5 text-base" })}
            >
              Sign in
            </Link>
          </div>
        </section>

        <section id="features" className="border-y bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-center text-3xl font-semibold tracking-tight">Everything a research assistant needs</h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <Card key={title}>
                  <CardHeader>
                    <span className="mb-2 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-3xl font-semibold tracking-tight">How it works</h2>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <Card className="h-full">
                  <CardContent className="space-y-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {index + 1}
                    </span>
                    <h3 className="font-medium">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto max-w-4xl rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground">
            <h2 className="text-3xl font-semibold tracking-tight">Ready for your first report?</h2>
            <p className="mx-auto mt-3 max-w-xl opacity-90">Create a free account and submit your first question.</p>
            <Link
              href="/register"
              className={buttonVariants({ variant: "secondary", size: "lg", className: "mt-6 h-11 px-5 text-base" })}
            >
              Create account
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-sm text-muted-foreground sm:px-6">
          <Brand className="text-sm" />
          <span>ResearchMate AI</span>
        </div>
      </footer>
    </div>
  );
}

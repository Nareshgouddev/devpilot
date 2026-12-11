import { Link } from "react-router-dom";
import {
  ArrowRight,
  Boxes,
  FileCode2,
  MessagesSquare,
  ShieldCheck,
  Zap,
} from "lucide-react";

import { GithubIcon } from "@/components/icons/github";

import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/logo";
import { useCurrentUser } from "@/hooks/use-auth";

const FEATURES = [
  {
    icon: Boxes,
    title: "Semantic code search",
    body: "Your repository is chunked and embedded into pgvector, so retrieval follows meaning rather than string matches.",
  },
  {
    icon: MessagesSquare,
    title: "Answers that stream",
    body: "Replies arrive token by token over Server-Sent Events — no spinner while a long explanation is composed.",
  },
  {
    icon: FileCode2,
    title: "Grounded in real files",
    body: "Every answer carries the source files it was built from, so you can verify the claim instead of trusting it.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    body: "GitHub tokens are encrypted at rest and scoped to your session. Your code is never shown to other users.",
  },
];

const STEPS = [
  { n: "01", title: "Connect GitHub", body: "Sign in and DevPilot syncs the repositories you can access." },
  { n: "02", title: "Index a repo", body: "Source files are filtered, chunked and embedded. Progress is live." },
  { n: "03", title: "Ask anything", body: "Ask how auth works or where a bug hides, and get cited answers." },
];

export function LandingRoute() {
  const { data: user } = useCurrentUser();

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Wordmark />
          <div className="flex items-center gap-2">
            <Button as="a" href="#how" variant="ghost" size="sm" className="hidden sm:inline-flex">
              How it works
            </Button>
            <Button as={Link} to={user ? "/dashboard" : "/login"} size="sm">
              {user ? "Open dashboard" : "Sign in"}
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,#000_40%,transparent_100%)]" />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[-18rem] size-[36rem] -translate-x-1/2 rounded-full opacity-25 blur-[120px]"
          style={{ background: "radial-gradient(circle,#7c6aff,transparent 68%)" }}
        />

        <div className="relative mx-auto max-w-4xl px-5 pb-20 pt-24 text-center sm:pt-32">
          <span className="animate-in-up inline-flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1 text-[12px] text-ink-muted ring-line">
            <span className="size-1.5 rounded-full bg-ok" />
            Retrieval-augmented, citation-backed
          </span>

          <h1 className="animate-in-up mt-6 text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
            <span className="text-gradient">Chat with your codebase</span>
            <br />
            like it wrote documentation.
          </h1>

          <p className="animate-in-up mx-auto mt-6 max-w-xl text-pretty text-[15px] leading-relaxed text-ink-muted sm:text-base">
            DevPilot indexes a GitHub repository into vector embeddings and answers
            questions about it with streamed, file-cited responses. Onboard to an
            unfamiliar project in minutes instead of weeks.
          </p>

          <div className="animate-in-up mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button as={Link} to={user ? "/dashboard" : "/login"} size="lg" className="w-full sm:w-auto">
              <GithubIcon className="size-4" />
              {user ? "Open dashboard" : "Continue with GitHub"}
            </Button>
            <Button as="a" href="#how" variant="outline" size="lg" className="w-full sm:w-auto">
              See how it works
            </Button>
          </div>

          <p className="mt-4 text-[12px] text-ink-faint">
            Free and self-hosted · Your keys, your database
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group rounded-2xl bg-surface p-6 ring-line transition-colors hover:bg-surface-2"
            >
              <div className="grid size-9 place-items-center rounded-xl bg-accent-soft ring-1 ring-accent/20">
                <Icon className="size-4 text-accent" />
              </div>
              <h3 className="mt-4 text-[15px] font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Three steps to a usable answer
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
            Indexing runs in the background. You can watch it progress and start
            asking the moment a repository is ready.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map(({ n, title, body }) => (
            <div key={n} className="relative rounded-2xl bg-surface p-6 ring-line">
              <span className="font-mono text-xs text-accent">{n}</span>
              <h3 className="mt-3 text-[15px] font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 overflow-hidden rounded-2xl bg-gradient-to-br from-accent-soft to-surface p-10 text-center ring-line">
          <Zap className="mx-auto size-6 text-accent" />
          <h3 className="mt-4 text-xl font-semibold tracking-tight">
            Point it at a repository you don't understand yet.
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
            That is where it earns its keep.
          </p>
          <Button as={Link} to={user ? "/dashboard" : "/login"} size="lg" className="mt-6">
            {user ? "Open dashboard" : "Get started"}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 py-7 text-[12px] text-ink-faint sm:flex-row">
          <Wordmark className="opacity-70" />
          <p>Spring Boot · pgvector · OpenAI · React</p>
        </div>
      </footer>
    </div>
  );
}

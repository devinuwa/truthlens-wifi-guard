import type { Metadata } from "next";
import { lessons } from "@/lib/lessons";

export const metadata: Metadata = {
  title: "Learn — TruthLens Wi-Fi Guard",
  description:
    "Short, plain lessons on staying safe on public and school Wi-Fi.",
};

export default function LearnPage() {
  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">Learn</h1>
        <p className="text-ink/70">
          Four short lessons. Each one takes about a minute, and each one
          will help you judge a network for yourself.
        </p>
        <nav aria-label="Lessons" className="flex flex-wrap gap-2 pt-1">
          {lessons.map((lesson, i) => (
            <a
              key={lesson.slug}
              href={`#${lesson.slug}`}
              className="rounded-full bg-guard/10 px-3 py-1.5 text-sm font-bold text-guard-dark"
            >
              {i + 1}. {lesson.title}
            </a>
          ))}
        </nav>
      </section>

      {lessons.map((lesson, i) => (
        <article
          key={lesson.slug}
          id={lesson.slug}
          className="scroll-mt-6 space-y-3 rounded-2xl border-2 border-ink/10 bg-white px-5 py-5"
        >
          <p className="text-xs font-extrabold uppercase tracking-widest text-guard">
            Lesson {i + 1} · {lesson.minutes}
          </p>
          <h2 className="text-2xl font-extrabold leading-snug">
            {lesson.title}
          </h2>
          {lesson.paragraphs.map((paragraph, j) => (
            <p key={j} className="leading-relaxed text-ink/85">
              {paragraph}
            </p>
          ))}
        </article>
      ))}
    </div>
  );
}

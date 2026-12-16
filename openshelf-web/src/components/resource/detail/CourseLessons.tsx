import type { Lesson } from '@/types';
import { ExternalLink } from 'lucide-react';

export function CourseLessons({ lessons }: { lessons: Lesson[] }) {
  return (
    <section id="lessons" aria-labelledby="lessons-heading" className="scroll-mt-20">
      <h2 id="lessons-heading" className="font-display text-2xl font-semibold mb-3">
        Course content
        <span className="ml-2 font-mono text-sm font-normal text-ink-2">
          {lessons.length} lessons
        </span>
      </h2>
      <ol className="border-t border-rule">
        {lessons.map((lesson, i) => (
          <li key={lesson.id} className="border-b border-rule">
            <a
              href={lesson.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-14 items-center gap-4 py-2"
            >
              <span className="w-8 shrink-0 font-mono text-sm text-ink-2 tabular">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="flex-1 font-semibold group-hover:underline underline-offset-3">
                {lesson.title}
              </span>
              {lesson.duration && (
                <span className="font-mono text-xs text-ink-2">{lesson.duration}</span>
              )}
              <ExternalLink className="size-4 text-ink-2" aria-hidden />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

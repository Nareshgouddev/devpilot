import { FileCode2 } from "lucide-react";

/** Source files the answer was grounded in, from the vector search. */
export function Citations({ citations }) {
  if (!citations?.length) return null;

  return (
    <div className="mt-3 border-t border-line pt-3">
      <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-ink-faint">
        Sources
      </p>
      <div className="flex flex-wrap gap-1.5">
        {citations.map((citation, i) => {
          const lines =
            citation.startLine != null && citation.endLine != null
              ? `:${citation.startLine}-${citation.endLine}`
              : "";
          return (
            <span
              key={`${citation.filePath}-${i}`}
              title={citation.filePath}
              className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-surface-3 px-2 py-1 font-mono text-[11px] text-ink-muted ring-1 ring-line"
            >
              <FileCode2 className="size-3 shrink-0 text-accent" />
              <span className="truncate">
                {citation.filePath}
                {lines}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

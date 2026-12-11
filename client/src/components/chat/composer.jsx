import { useEffect, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";

const MAX_HEIGHT = 200;

export function Composer({ onSend, onStop, streaming, disabled }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  // Grow with the content, then scroll.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, [value]);

  const submit = () => {
    const text = value.trim();
    if (!text || streaming || disabled) return;
    onSend(text);
    setValue("");
  };

  const onKeyDown = (event) => {
    // Enter sends; Shift+Enter makes a new line.
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div className="border-t border-line bg-canvas/85 px-4 py-3.5 backdrop-blur-xl sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-end gap-2 rounded-2xl bg-surface p-2 ring-line focus-within:shadow-[0_0_0_1px_#7c6aff66]">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            disabled={disabled}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={
              disabled ? "Waiting for indexing to finish…" : "Ask about this codebase…"
            }
            className="max-h-50 flex-1 resize-none bg-transparent px-2.5 py-2 text-[14px] leading-relaxed text-ink outline-none placeholder:text-ink-faint disabled:opacity-60"
          />
          {streaming ? (
            <Button variant="secondary" size="icon" onClick={onStop} title="Stop generating">
              <Square className="size-3.5 fill-current" />
            </Button>
          ) : (
            <Button
              size="icon"
              onClick={submit}
              disabled={!value.trim() || disabled}
              title="Send"
            >
              <ArrowUp className="size-4" />
            </Button>
          )}
        </div>
        <p className="mt-2 text-center text-[11px] text-ink-faint">
          Answers come only from indexed code. <kbd className="font-sans">Enter</kbd> to send,{" "}
          <kbd className="font-sans">Shift</kbd>+<kbd className="font-sans">Enter</kbd> for a new line.
        </p>
      </div>
    </div>
  );
}

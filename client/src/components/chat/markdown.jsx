import { memo, useState } from "react";
import { Check, Copy } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";



function CodeBlock({ children, ...props }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    const text = extractText(children);
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  return (
    <div className="group/code relative">
      <button
        onClick={copy}
        aria-label="Copy code"
        className="absolute right-2 top-2 z-10 rounded-md bg-surface-3/90 p-1.5 text-ink-faint opacity-0 ring-1 ring-line backdrop-blur transition-opacity hover:text-ink group-hover/code:opacity-100 focus-visible:opacity-100"
      >
        {copied ? <Check className="size-3 text-ok" /> : <Copy className="size-3" />}
      </button>
      <pre {...props}>{children}</pre>
    </div>
  );
}

/** Pull the raw string out of nested React children so copy works. */
function extractText(node) {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node.props?.children) return extractText(node.props.children);
  return "";
}

const COMPONENTS = {
  pre: CodeBlock,
  a: (props) => <a {...props} target="_blank" rel="noreferrer" />,
};

/**
 * Renders assistant markdown. Memoised because it re-renders on every
 * streamed token, and highlighting a long reply is not cheap.
 */
export const Markdown = memo(function Markdown({ children }) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          [rehypeHighlight, { detect: true, ignoreMissing: true }],
        ]}
        components={COMPONENTS}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
});

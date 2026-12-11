/** GitHub-ish language colours, with a deterministic fallback. */
const COLORS = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Java: "#b07219",
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Dart: "#00B4AB",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Vue: "#41b883",
  Svelte: "#ff3e00",
};

function fallbackColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return `hsl(${Math.abs(hash) % 360} 55% 60%)`;
}

export function LanguageDot({ language }) {
  if (!language) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
      <span
        className="size-2 rounded-full"
        style={{ background: COLORS[language] ?? fallbackColor(language) }}
      />
      {language}
    </span>
  );
}

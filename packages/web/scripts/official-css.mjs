#!/usr/bin/env node
// Scope styles from unregistered official snapshot packages to their own
// wrapper. The source package is still valid on its own; only the site copy is
// rewritten, so published package digests never depend on site internals.
import postcss from "postcss";

const blockedAtRules = new Set([
  "import",
  "font-face",
  "namespace",
  "page",
  "property",
  "counter-style",
]);
const allowedAtRules = new Set([
  "media",
  "supports",
  "layer",
  "container",
  "keyframes",
  "-webkit-keyframes",
]);

function selectors(input) {
  const out = [];
  let start = 0;
  let round = 0;
  let square = 0;
  let quote = "";
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quote) {
      if (char === quote && input[i - 1] !== "\\") quote = "";
    } else if (char === '"' || char === "'") quote = char;
    else if (char === "(") round += 1;
    else if (char === ")") round -= 1;
    else if (char === "[") square += 1;
    else if (char === "]") square -= 1;
    else if (char === "," && round === 0 && square === 0) {
      out.push(input.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(input.slice(start).trim());
  return out;
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function scopeOfficialCss(source, slug) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Error("Invalid official slug");
  const root = postcss.parse(source, { from: undefined });
  const scope = `[data-official-scope="${slug}"]`;
  const keyframes = new Map();
  root.walkAtRules((rule) => {
    const name = rule.name.toLowerCase();
    if (blockedAtRules.has(name) || !allowedAtRules.has(name))
      throw Error(`Official CSS ${slug}: @${rule.name} is not allowed`);
    if (name === "keyframes" || name === "-webkit-keyframes") {
      const original = rule.params.trim();
      if (!/^[A-Za-z_][A-Za-z0-9_-]*$/.test(original))
        throw Error(`Official CSS ${slug}: unsupported keyframes ${original}`);
      const next = `fc-${slug}-${original}`;
      keyframes.set(original, next);
      rule.params = next;
    }
  });
  root.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return;
    rule.selector = selectors(rule.selector)
      .map((selector) => {
        if (!selector) throw Error(`Official CSS ${slug}: empty selector`);
        if (/(^|[\s>+~,(])(html|body|:root)(?=$|[\s.#:[>+~),])/i.test(selector))
          throw Error(`Official CSS ${slug}: global selector ${selector}`);
        if (/:(global|host)\b/i.test(selector))
          throw Error(`Official CSS ${slug}: global pseudo ${selector}`);
        return `${scope} ${selector}`;
      })
      .join(",");
  });
  root.walkDecls((decl) => {
    const property = decl.prop.toLowerCase();
    const value = decl.value;
    if (property === "position" && /\bfixed\b/i.test(value))
      throw Error(`Official CSS ${slug}: fixed positioning is not allowed`);
    for (const match of value.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)) {
      const url = match[2].trim();
      if (/^data:image\//i.test(url)) continue;
      if (/^(?:[a-z][a-z0-9+.-]*:|\/|\\\\)/i.test(url) || url.includes(".."))
        throw Error(`Official CSS ${slug}: external or escaping asset ${url}`);
    }
    if (keyframes.size && (property === "animation" || property === "animation-name")) {
      for (const [from, to] of keyframes)
        decl.value = decl.value.replace(
          new RegExp(`(^|[\\s,])${escapeRegExp(from)}(?=[\\s,]|$)`, "g"),
          (_match, before) => before + to,
        );
    }
    decl.value = decl.value.replace(
      /(\d*\.?\d+)([sld]?v)(w|h|min|max)\b/gi,
      (_match, amount, _prefix, axis) => {
        const unit = axis.toLowerCase();
        return amount + (unit === "w" ? "cqw" : unit === "h" ? "cqh" : `cq${unit}`);
      },
    );
  });
  const css = root.toString();
  return {
    css,
    usesViewportUnits: /cq[w|h|min|max]/.test(css),
    keyframes: [...keyframes.values()],
  };
}

export function assertStylesScoped(css, slug) {
  const root = postcss.parse(css);
  root.walkRules((rule) => {
    if (rule.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return;
    for (const selector of selectors(rule.selector))
      if (!selector.startsWith(`[data-official-scope="${slug}"]`))
        throw Error(`Official CSS ${slug} has an unscoped selector: ${selector}`);
  });
}

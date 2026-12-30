/** @param {string} src @param {string} name */
export function matchesLogo(src, name) {
  // Treat Markdown as a label for bytes already selected by the user.
  if (!name || name === "." || name === ".." || /[/:\\?#]/.test(name)) return false;
  return src === name || src === `./${name}`;
}

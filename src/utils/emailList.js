// Splits pasted or typed text into candidate addresses: "a@x.com, b@y.com;
// Name <c@z.com>" gives ["a@x.com", "b@y.com", "c@z.com"]. Not validated.
export const parseEmailList = (text = "") => [
  ...new Set(
    text
      .split(/[,;\n]+/)
      .flatMap((part) => {
        const angled = part.match(/<([^>]+)>/);
        return angled ? [angled[1]] : part.split(/\s+/);
      })
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];

// True when pasted text holds more than one address, so it should be split.
export const looksLikeList = (text = "") =>
  /[,;\n<]/.test(text) || (text.match(/@/g) || []).length > 1;

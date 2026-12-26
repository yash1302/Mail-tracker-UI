import DOMPurify from "dompurify";

// Email HTML is written by whoever sends it, so everything rendered with
// dangerouslySetInnerHTML goes through here. Only formatting tags survive;
// the only attribute kept is href on links, and only web and mail links.
const FORMATTING_TAGS = ["p", "span", "strong", "b", "br", "ul", "ol", "li", "a", "em", "i", "u"];

const purifier = DOMPurify();

purifier.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }
});

export const sanitizeHtml = (html = "") =>
  purifier.sanitize(html, {
    ALLOWED_TAGS: FORMATTING_TAGS,
    ALLOWED_ATTR: ["href", "target", "rel"],
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:)/i,
  });

import { useEffect, useState } from "react";

// True while a text field has focus. On a phone that means the keyboard is up,
// and bottom chrome would ride on top of it (interactive-widget=resizes-content
// shrinks the layout viewport to the space above the keyboard).
const isTextField = (el) =>
  el?.isContentEditable ||
  el?.tagName === "TEXTAREA" ||
  (el?.tagName === "INPUT" && !/^(checkbox|radio|button|submit|reset|file|range|color|image)$/.test(el.type));

const useTyping = () => {
  const [typing, setTyping] = useState(() => isTextField(document.activeElement));
  useEffect(() => {
    const update = () => setTyping(isTextField(document.activeElement));
    // On focusout activeElement is still the old field; read it after the move.
    const onOut = () => setTimeout(update, 0);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", onOut);
    };
  }, []);
  return typing;
};

export default useTyping;

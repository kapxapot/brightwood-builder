import { useLayoutEffect, useRef } from "react";
import { inputClass } from "./styles";

export function AutoExpandingTextarea({ value, onChange, id, ariaLabel, placeholder, className = "" }: { value: string; onChange: (value: string) => void; id?: string; ariaLabel?: string; placeholder?: string; className?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const textarea = ref.current;
    if (!textarea) return;
    const resize = () => {
      textarea.style.height = "0px";
      const style = getComputedStyle(textarea);
      const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
      textarea.style.height = Math.max(38, textarea.scrollHeight + border) + "px";
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (textarea.parentElement) observer.observe(textarea.parentElement);
    return () => observer.disconnect();
  }, [value]);

  return <textarea
    ref={ref}
    id={id}
    aria-label={ariaLabel}
    placeholder={placeholder}
    rows={1}
    className={inputClass + " min-h-[38px] resize-none overflow-hidden " + className}
    value={value}
    onChange={event => onChange(event.target.value)}
  />;
}

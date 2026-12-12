import { useContext, useEffect, useId, useRef } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select";
import { EditorSelectContext } from "./editor-select-scope";

export type EditorOption = { value: string; label: string };

export function EditorSelect({ value, options, onValueChange, ariaLabel, className = "", placeholder, disabled = false }: {
  value: string;
  options: EditorOption[];
  onValueChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const scope = useContext(EditorSelectContext);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  if (!scope) throw new Error("EditorSelect must be inside EditorSelectScope.");
  const open = scope.openId === id;
  const setOpen = (nextOpen: boolean) => scope.setOpenId(current => nextOpen ? id : current === id ? null : current);
  const closeWhenFocusLeaves = () => requestAnimationFrame(() => {
    const active = document.activeElement;
    if (!triggerRef.current?.contains(active) && !contentRef.current?.contains(active)) setOpen(false);
  });

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && !triggerRef.current?.contains(target) && !contentRef.current?.contains(target)) {
        scope.setOpenId(current => current === id ? null : current);
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer, true);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer, true);
  }, [open, id, scope]);

  return <Select value={value} open={open} onOpenChange={setOpen} onValueChange={onValueChange} disabled={disabled}>
    <SelectTrigger ref={triggerRef} onBlur={closeWhenFocusLeaves} aria-label={ariaLabel} className={"h-[38px] cursor-pointer border-slate-300 bg-white pr-1 shadow-none focus:ring-2 focus:ring-purple-400 " + className}>
      <SelectValue placeholder={placeholder ? <span className="opacity-50">{placeholder}</span> : undefined} />
    </SelectTrigger>
    <SelectContent ref={contentRef} portalContainer={triggerRef.current?.closest<HTMLElement>("[role=dialog]")} onBlur={closeWhenFocusLeaves}>
      {options.map(option => <SelectItem key={option.value} value={option.value} hideIndicator className="cursor-pointer pr-2 hover:bg-slate-100 focus:bg-slate-100 data-[state=checked]:bg-purple-100 data-[state=checked]:hover:bg-purple-200 data-[state=checked]:focus:bg-purple-200">{option.label}</SelectItem>)}
    </SelectContent>
  </Select>;
}

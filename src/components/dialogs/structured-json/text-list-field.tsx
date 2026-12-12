import { useTranslation } from "react-i18next";
import { inputClass } from "./styles";
import { moved } from "./helpers";
import { AddButton } from "./add-button";
import { EditorSelect } from "./editor-select";
import { Field } from "./field";
import { MoveButtons } from "./move-buttons";
import { RemoveButton } from "./remove-button";

export function TextListField({ label, value, onChange, optional = false }: {
  label: string;
  value: string | string[] | undefined;
  onChange: (value: string | string[] | undefined) => void;
  optional?: boolean;
}) {
  const { t } = useTranslation();
  const mode = value === undefined ? "none" : Array.isArray(value) ? "list" : "single";
  return <div className="space-y-2"><Field label={label}><EditorSelect
    ariaLabel={label}
    value={mode}
    options={[
      ...(optional ? [{ value: "none", label: t("None") }] : []),
      { value: "single", label: t("One line") },
      { value: "list", label: t("Multiple lines") }
    ]}
    onValueChange={nextMode => onChange(nextMode === "none" ? undefined : nextMode === "list" ? value === undefined ? [] : Array.isArray(value) ? value : [value] : Array.isArray(value) ? (value[0] ?? "") : (value ?? ""))}
  /></Field>
    {mode === "single" && <input className={inputClass} value={value as string} onChange={event => onChange(event.target.value)} />}
    {mode === "list" && <div className="space-y-2">{(value as string[]).map((item, index) => <div className="flex flex-wrap gap-2" key={index}><input className={`${inputClass} min-w-32 flex-1`} aria-label={`${label} ${index + 1}`} value={item} onChange={event => onChange((value as string[]).map((current, i) => i === index ? event.target.value : current))} /><MoveButtons index={index} count={(value as string[]).length} onMove={direction => onChange(moved(value as string[], index, direction))} /><RemoveButton onClick={() => onChange((value as string[]).filter((_, i) => i !== index))} /></div>)}<AddButton onClick={() => onChange([...(value as string[]), ""])}>{t("Add line")}</AddButton></div>}
  </div>;
}

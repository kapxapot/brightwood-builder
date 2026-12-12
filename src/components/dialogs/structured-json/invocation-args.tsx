import { useTranslation } from "react-i18next";
import type { StateValue } from "@/entities/story-data";
import { inputClass } from "./styles";
import { moved } from "./helpers";
import { AddButton } from "./add-button";
import { EditorSelect } from "./editor-select";
import { MoveButtons } from "./move-buttons";
import { RemoveButton } from "./remove-button";

export function InvocationArgs({ value, onChange }: { value: StateValue[] | undefined; onChange: (value: StateValue[] | undefined) => void }) {
  const { t } = useTranslation();
  return <div className="space-y-2"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-700">{t("Arguments")}</span><AddButton onClick={() => onChange([...(value ?? []), ""])}>{t("Add argument")}</AddButton></div>
    {(value ?? []).map((arg, index) => <div className="flex flex-wrap items-center gap-2" key={index}>
      <EditorSelect
        className="w-28 shrink-0"
        ariaLabel={t("Arguments") + " " + (index + 1) + " " + t("Type")}
        value={typeof arg}
        options={[{ value: "string", label: t("Text") }, { value: "number", label: t("Number") }, { value: "boolean", label: t("Boolean") }]}
        onValueChange={nextType => {
          const defaults: Record<string, StateValue> = { string: "", number: 0, boolean: false };
          onChange((value ?? []).map((item, i) => i === index ? defaults[nextType] : item));
        }}
      />
      {typeof arg === "boolean" ? <EditorSelect
        className="min-w-32 flex-1"
        ariaLabel={t("Arguments") + " " + (index + 1)}
        value={String(arg)}
        options={[{ value: "true", label: t("True") }, { value: "false", label: t("False") }]}
        onValueChange={nextValue => onChange((value ?? []).map((item, i) => i === index ? nextValue === "true" : item))}
      />
        : <input className={typeof arg === "number" ? `${inputClass} min-w-32 flex-1 pr-1` : `${inputClass} min-w-32 flex-1`} aria-label={`${t("Arguments")} ${index + 1}`} type={typeof arg === "number" ? "number" : "text"} value={typeof arg === "number" && Number.isNaN(arg) ? "" : arg} onChange={event => onChange((value ?? []).map((item, i) => i === index ? typeof arg === "number" ? event.target.value === "" ? NaN : Number(event.target.value) : event.target.value : item))} />}
      <MoveButtons index={index} count={(value ?? []).length} onMove={direction => onChange(moved(value ?? [], index, direction))} />
      <RemoveButton onClick={() => onChange((value ?? []).filter((_, i) => i !== index))} />
    </div>)}
  </div>;
}

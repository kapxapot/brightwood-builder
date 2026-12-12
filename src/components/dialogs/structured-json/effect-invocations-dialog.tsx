import { useTranslation } from "react-i18next";
import type { EffectInvocation } from "@/entities/story-data";
import { effectInvocationsSchema } from "@/schemas/story-data-schema";
import { inputClass, cardClass } from "./styles";
import { moved } from "./helpers";
import { AddButton } from "./add-button";
import { EditorFrame } from "./editor-frame";
import { EditorSelect } from "./editor-select";
import { EmptyMessage } from "./empty-message";
import { Field } from "./field";
import { InvocationArgs } from "./invocation-args";
import { MoveButtons } from "./move-buttons";
import { RemoveButton } from "./remove-button";

export function EffectInvocationsDialog({ title, value, onSave, onClose }: {
  title: string;
  value: EffectInvocation[];
  onSave: (value: EffectInvocation[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return <EditorFrame title={title} description={t("Add effects in the order they should run. Use a statement or call a named effect with arguments.")} value={value} schema={effectInvocationsSchema} onSave={onSave} onClose={onClose} validate={items => items.some(item => typeof item === "object" && !item.name.trim()) ? "Every effect needs a name." : null} renderEditor={(items, setItems) => <>
    {items.length === 0 && <EmptyMessage>{t("No effects yet. Add one to get started.")}</EmptyMessage>}
    {items.map((item, index) => {
      const update = (next: EffectInvocation) => setItems(items.map((current, i) => i === index ? next : current));
      const isStatement = typeof item === "string";
      return <div className={cardClass} key={index}>
        <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm">{t("Effect")} {index + 1}</strong><div className="flex flex-wrap gap-1"><MoveButtons index={index} count={items.length} onMove={direction => setItems(moved(items, index, direction))} /><RemoveButton onClick={() => setItems(items.filter((_, i) => i !== index))} /></div></div>
        <Field label={t("Type")}><EditorSelect
          ariaLabel={t("Type")}
          value={isStatement ? "statement" : "call"}
          options={[{ value: "statement", label: t("Statement") }, { value: "call", label: t("Named effect") }]}
          onValueChange={nextType => update(nextType === "statement" ? "" : { name: "" })}
        /></Field>
        {isStatement ? <Field label={t("Statement")}><textarea className={`${inputClass} min-h-16 resize-y`} value={item} onChange={event => update(event.target.value)} /></Field>
          : <><Field label={t("Effect name")}><input className={inputClass} value={item.name} onChange={event => update({ ...item, name: event.target.value })} /></Field><InvocationArgs value={item.args} onChange={args => update({ ...item, args })} /></>}
      </div>;
    })}
    <AddButton onClick={() => setItems([...items, { name: "" }])}>{t("Add effect")}</AddButton>
  </>} />;
}

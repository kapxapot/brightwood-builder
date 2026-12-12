import { useTranslation } from "react-i18next";
import type { EffectDefinition } from "@/entities/story-data";
import { effectDefinitionsSchema } from "@/schemas/story-data-schema";
import { inputClass, cardClass } from "./styles";
import { moved } from "./helpers";
import { AddButton } from "./add-button";
import { EditorFrame } from "./editor-frame";
import { EmptyMessage } from "./empty-message";
import { Field } from "./field";
import { MoveButtons } from "./move-buttons";
import { RemoveButton } from "./remove-button";
import { TextListField } from "./text-list-field";

export function EffectDefinitionsDialog({ value, onSave, onClose }: {
  value: EffectDefinition[];
  onSave: (value: EffectDefinition[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  return <EditorFrame title={t("Effect definitions")} description={t("Define reusable effects and their statements.")} value={value} schema={effectDefinitionsSchema} onSave={onSave} onClose={onClose} validate={items => {
    const names = items.map(item => item.name.trim());
    return names.some(name => !name) ? "Every effect needs a name." : new Set(items.map(item => item.name)).size !== names.length ? "Effect names must be unique." : null;
  }} renderEditor={(items, setItems) => <>
    {items.length === 0 && <EmptyMessage>{t("No effects defined yet.")}</EmptyMessage>}
    {items.map((item, index) => {
      const update = (next: EffectDefinition) => setItems(items.map((current, i) => i === index ? next : current));
      return <div className={cardClass} key={index}>
        <div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-sm">{t("Effect")} {index + 1}</strong><div className="flex flex-wrap gap-1"><MoveButtons index={index} count={items.length} onMove={direction => setItems(moved(items, index, direction))} /><RemoveButton onClick={() => setItems(items.filter((_, i) => i !== index))} /></div></div>
        <Field label={t("Name")}><input className={inputClass} value={item.name} onChange={event => update({ ...item, name: event.target.value })} /></Field>
        <TextListField label={t("Arguments (variable names)")} value={item.args} optional onChange={args => update({ ...item, args })} />
        <TextListField label={t("Conditions")} value={item.conditions} optional onChange={conditions => update({ ...item, conditions })} />
        <TextListField label={t("Statements")} value={item.statements} onChange={statements => update({ ...item, statements: statements ?? "" })} />
      </div>;
    })}
    <AddButton onClick={() => setItems([...items, { name: "", statements: "" }])}>{t("Add effect")}</AddButton>
  </>} />;
}

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRightIcon, PlusIcon } from "@heroicons/react/24/outline";
import type { EffectDefinition } from "@/entities/story-data";
import { effectDefinitionsSchema } from "@/schemas/story-data-schema";
import { inputClass } from "./styles";
import { moved } from "./helpers";
import { AddButton } from "./add-button";
import { ClearableConditionField } from "./clearable-condition-field";
import { ArgumentTagsField } from "./argument-tags-field";
import { EditorFrame } from "./editor-frame";
import { EmptyMessage } from "./empty-message";
import { Field } from "./field";
import { MoveButtons } from "./move-buttons";
import { RemoveButton } from "./remove-button";
import { StatementListField } from "./statement-list-field";

export function EffectDefinitionsDialog({ value, onSave, onClose }: {
  value: EffectDefinition[];
  onSave: (value: EffectDefinition[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set());
  const listRef = useRef<HTMLDivElement>(null);

  function toggle(index: number) {
    setExpanded(current => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function move(items: EffectDefinition[], setItems: (value: EffectDefinition[]) => void, index: number, direction: -1 | 1) {
    setItems(moved(items, index, direction));
    setExpanded(current => {
      const next = new Set<number>();
      for (const openIndex of current) {
        if (openIndex === index) next.add(index + direction);
        else if (openIndex === index + direction) next.add(index);
        else next.add(openIndex);
      }
      return next;
    });
  }

  function remove(items: EffectDefinition[], setItems: (value: EffectDefinition[]) => void, index: number) {
    setItems(items.filter((_, i) => i !== index));
    setExpanded(current => new Set([...current].filter(openIndex => openIndex !== index).map(openIndex => openIndex > index ? openIndex - 1 : openIndex)));
  }

  function add(items: EffectDefinition[], setItems: (value: EffectDefinition[]) => void) {
    const newIndex = items.length;
    setItems([...items, { name: "", statements: [""] }]);
    setExpanded(current => new Set(current).add(newIndex));
    requestAnimationFrame(() => listRef.current?.querySelector<HTMLInputElement>('[data-effect-name="' + newIndex + '"]')?.focus());
  }

  return <EditorFrame
    title={t("Effect definitions")}
    description={t("Define reusable effects and their statements.")}
    value={value}
    schema={effectDefinitionsSchema}
    onSave={onSave}
    onClose={onClose}
    validate={items => {
      const names = items.map(item => item.name.trim());
      if (names.some(name => !name)) return "Every effect needs a name.";
      if (new Set(items.map(item => item.name)).size !== names.length) return "Effect names must be unique.";
      return items.some(item => {
        const statements = Array.isArray(item.statements) ? item.statements : [item.statements];
        return statements.length === 0 || statements.some(statement => !statement.trim());
      }) ? "Each effect needs at least one non-empty statement." : null;
    }}
    renderEditor={(items, setItems) => <div ref={listRef} className="space-y-3">
      {items.length === 0 && <EmptyMessage>{t("No effects defined yet.")}</EmptyMessage>}
      {items.map((item, index) => {
        const update = (next: EffectDefinition) => setItems(items.map((current, i) => i === index ? next : current));
        const isExpanded = expanded.has(index);
        return <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1" key={index}>
          <div className="flex items-center justify-between gap-2">
            <button type="button" className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400" aria-expanded={isExpanded} onClick={() => toggle(index)}>
              <ChevronRightIcon aria-hidden="true" className={"size-4 shrink-0 text-slate-500 transition-transform " + (isExpanded ? "rotate-90" : "")} />
              <span className="truncate text-sm font-semibold">{item.name.trim() || t("Unnamed effect")}</span>
            </button>
            <div className="flex shrink-0 gap-1">
              <MoveButtons index={index} count={items.length} onMove={direction => move(items, setItems, index, direction)} />
              <RemoveButton onClick={() => remove(items, setItems, index)} />
            </div>
          </div>
          {isExpanded && <div className="space-y-3 pb-2 pt-2">
            <Field label={t("Name")}><input data-effect-name={index} className={inputClass} value={item.name} onChange={event => update({ ...item, name: event.target.value })} /></Field>
            <ArgumentTagsField value={item.args} onChange={args => update({ ...item, args })} />
            <ClearableConditionField value={item.conditions ?? ""} onChange={condition => update({ ...item, conditions: condition || undefined })} />
            <StatementListField value={item.statements} onChange={statements => update({ ...item, statements })} />
          </div>}
        </div>;
      })}
    </div>}
    renderFooterAction={(items, setItems) => <AddButton onClick={() => add(items, setItems)}><PlusIcon aria-hidden="true" className="mr-2 size-4" />{t("Add effect")}</AddButton>}
  />;
}

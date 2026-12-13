import { useRef, useState } from "react";
import { useReactFlow } from "reactflow";
import { useTranslation } from "react-i18next";
import { ChevronRightIcon, PlusIcon } from "@heroicons/react/24/outline";
import type { EffectDefinition } from "@/entities/story-data";
import type { GraphNode } from "@/entities/story-node";
import { getStoryCodeContext } from "@/lib/story-code-context";
import { effectDefinitionsSchema } from "@/schemas/story-data-schema";
import { getConditionExpressionError, getIdentifierSyntaxError, getStatementValidationError } from "@/lib/story-state";
import { inputClass } from "./styles";
import { AddButton } from "./add-button";
import { ClearableConditionField } from "./clearable-condition-field";
import { ArgumentTagsField } from "./argument-tags-field";
import { EditorFrame } from "./editor-frame";
import { Field } from "./field";
import { RemoveButton } from "./remove-button";
import { StatementListField } from "./statement-list-field";

export function EffectDefinitionsDialog({ value, onSave, onClose }: {
  value: EffectDefinition[];
  onSave: (value: EffectDefinition[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { getNodes } = useReactFlow<GraphNode>();
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set(value.length === 0 ? [0] : []));
  const listRef = useRef<HTMLDivElement>(null);

  function toggle(index: number) {
    setExpanded(current => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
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
    value={value.length ? [...value].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" })) : [{ name: "", statements: [""] }]}
    initialFocusSelector={value.length === 0 ? "[data-effect-name]" : undefined}
    schema={effectDefinitionsSchema}
    onSave={onSave}
    onClose={onClose}
    validate={items => {
      if (items.length === 0) return "At least one item is required.";
      const names = items.map(item => item.name.trim());
      if (names.some(name => !name)) return "Every effect needs a name.";
      if (new Set(items.map(item => item.name)).size !== names.length) return "Effect names must be unique.";
      const { state, storyData } = getStoryCodeContext(getNodes(), { effects: items });
      for (const item of items) {
        const nameError = getIdentifierSyntaxError(item.name);
        if (nameError) return `${item.name}: ${nameError}`;
        const parameters = item.args === undefined ? [] : Array.isArray(item.args) ? item.args : [item.args];
        for (const [index, parameter] of parameters.entries()) {
          const parameterError = getIdentifierSyntaxError(parameter);
          if (parameterError) return `${item.name}, ${t("Parameter")} ${index + 1}: ${parameterError}`;
        }
        if (new Set(parameters).size !== parameters.length) return item.name + ": Parameter names must be unique.";
        const conflictingParameter = parameters.find(parameter => Object.hasOwn(state, parameter));
        if (conflictingParameter) return item.name + ": Parameter \"" + conflictingParameter + "\" conflicts with a story variable.";
        if (item.conditions?.trim()) {
          const syntaxError = getConditionExpressionError(item.conditions, state, storyData, parameters);
          if (syntaxError) return `${item.name}: ${syntaxError}`;
        }
        const statements = Array.isArray(item.statements) ? item.statements : [item.statements];
        if (statements.length === 0 || statements.some(statement => !statement.trim())) {
          return "Each effect needs at least one non-empty statement.";
        }
        for (const [index, statement] of statements.entries()) {
          const syntaxError = getStatementValidationError(statement, state, storyData, parameters);
          if (syntaxError) return `${item.name}, ${t("Statement")} ${index + 1}: ${syntaxError}`;
        }
      }
      return null;
    }}
    renderEditor={(items, setItems) => <div ref={listRef} className="space-y-3">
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
              <RemoveButton onClick={() => remove(items, setItems, index)} disabledReason={items.length === 1 ? t("At least one item is required.") : undefined} />
            </div>
          </div>
          {isExpanded && <div className="space-y-3 pb-2 pt-2">
            <Field label={t("Name")}><input data-effect-name={index} className={inputClass} value={item.name} placeholder={t("e.g. heal")} onChange={event => update({ ...item, name: event.target.value })} /></Field>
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

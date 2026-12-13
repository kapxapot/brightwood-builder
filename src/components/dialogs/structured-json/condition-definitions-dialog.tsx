import { useRef, useState } from "react";
import { useReactFlow } from "reactflow";
import { useTranslation } from "react-i18next";
import { PlusIcon } from "@heroicons/react/24/outline";
import { conditionDefinitionsSchema } from "@/schemas/story-data-schema";
import type { GraphNode } from "@/entities/story-node";
import { getStoryCodeContext } from "@/lib/story-code-context";
import { getJsonEditorErrorMessage } from "@/lib/json-editor";
import { getConditionExpressionError, getIdentifierSyntaxError } from "@/lib/story-state";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../ui/dialog";
import { Button } from "../../ui/button";
import { cardClass, inputClass } from "./styles";
import { duplicateName } from "./helpers";
import { AddButton } from "./add-button";
import { AutoExpandingTextarea } from "./auto-expanding-textarea";
import { DeleteIconButton } from "./delete-icon-button";
import { Field } from "./field";

export function ConditionDefinitionsDialog({ value, onSave, onClose }: {
  value: Record<string, string>;
  onSave: (value: Record<string, string>) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { getNodes } = useReactFlow<GraphNode>();
  const [rows, setRows] = useState(() => {
    const existing = Object.entries(value).map(([name, expression]) => ({ name, expression }));
    return existing.length ? existing : [{ name: "", expression: "" }];
  });
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  function addCondition() {
    setRows(current => [...current, { name: "", expression: "" }]);
    requestAnimationFrame(() => {
      const list = listRef.current;
      if (!list) return;
      list.scrollTop = list.scrollHeight;
      const names = list.querySelectorAll<HTMLInputElement>("[data-condition-name]");
      names[names.length - 1]?.focus();
    });
  }

  function save() {
    if (rows.length === 0) { setError(t("At least one item is required.")); return; }
    const nameError = duplicateName(rows.map(row => [row.name, row.expression]));
    if (nameError) { setError(t(nameError)); return; }
    for (const row of rows) {
      const syntaxError = getIdentifierSyntaxError(row.name);
      if (syntaxError) { setError(`${row.name}: ${syntaxError}`); return; }
    }
    if (rows.some(row => !row.expression.trim())) { setError(t("Every condition needs an expression.")); return; }
    const { state, storyData } = getStoryCodeContext(getNodes(), { conditions: Object.fromEntries(rows.map(row => [row.name, row.expression])) });
    for (const row of rows) {
      const syntaxError = getConditionExpressionError(row.expression, state, storyData);
      if (syntaxError) { setError(`${row.name}: ${syntaxError}`); return; }
    }
    try { onSave(conditionDefinitionsSchema.parse(Object.fromEntries(rows.map(row => [row.name, row.expression])))); onClose(); }
    catch (nextError) { setError(getJsonEditorErrorMessage(nextError)); }
  }

  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
    <DialogContent className="flex max-h-[min(85vh,800px)] w-[calc(100vw-2rem)] max-w-2xl flex-col gap-4 p-5 sm:p-6" onOpenAutoFocus={event => { if (Object.keys(value).length === 0) { event.preventDefault(); listRef.current?.querySelector<HTMLInputElement>("[data-condition-name]")?.focus(); } }} onPointerDown={event => event.stopPropagation()}>
      <DialogHeader className="pr-7"><DialogTitle>{t("Condition definitions")}</DialogTitle><DialogDescription>{t("Give each condition a name and an expression to reuse in the story.")}</DialogDescription></DialogHeader>
      <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {rows.map((row, index) => <div className={cardClass} key={index}>
          <div className="grid grid-cols-[minmax(0,1fr)_2.25rem] items-start gap-3 sm:grid-cols-[minmax(0,.9fr)_minmax(0,1.6fr)_2.25rem]">
            <Field label={t("Condition name")}>
              <input data-condition-name className={inputClass} value={row.name} placeholder={t("e.g. isAlive")} onChange={event => { setRows(current => current.map((item, i) => i === index ? { ...item, name: event.target.value } : item)); setError(null); }} />
            </Field>
            <div className="col-span-2 sm:col-span-1">
              <Field label={t("Expression")}>
                <AutoExpandingTextarea value={row.expression} placeholder={t("e.g. health > 0")} onChange={expression => { setRows(current => current.map((item, i) => i === index ? { ...item, expression } : item)); setError(null); }} />
              </Field>
            </div>
            <div className="row-start-1 col-start-2 mt-6 sm:row-auto sm:col-auto">
              <DeleteIconButton onClick={() => setRows(current => current.filter((_, i) => i !== index))} disabledReason={rows.length === 1 ? t("At least one item is required.") : undefined} />
            </div>
          </div>
        </div>)}
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <DialogFooter className="flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <AddButton onClick={addCondition}><PlusIcon aria-hidden="true" className="mr-2 size-4" />{t("Add condition")}</AddButton>
        <div className="flex justify-end gap-2">
          <Button variant="outline" className="cursor-pointer" onClick={onClose}>{t("Cancel")}</Button>
          <Button className="cursor-pointer" onClick={save}>{t("Save")}</Button>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>;
}

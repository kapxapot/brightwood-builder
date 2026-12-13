import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PlusIcon } from "@heroicons/react/24/outline";
import type { InitValue } from "@/entities/story-data";
import { stateInitSchema } from "@/schemas/story-data-schema";
import { getJsonEditorErrorMessage } from "@/lib/json-editor";
import { getIdentifierSyntaxError } from "@/lib/story-state";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../ui/dialog";
import { Button } from "../../ui/button";
import { inputClass, cardClass } from "./styles";
import { duplicateName } from "./helpers";
import { AddButton } from "./add-button";
import { DeleteIconButton } from "./delete-icon-button";
import { EditorSelectScope } from "./editor-select-scope";
import { EditorSelect } from "./editor-select";
import { Field } from "./field";

type StateRow = { name: string; value: InitValue };

function referenceChainReaches(rows: StateRow[], startName: string, targetName: string) {
  const seen = new Set<string>();
  let name = startName;
  while (name && !seen.has(name)) {
    if (name === targetName) return true;
    seen.add(name);
    const row = rows.find(item => item.name === name);
    name = row && typeof row.value === "object" ? row.value.ref : "";
  }
  return false;
}

export function InitialStateDialog({ value, onSave, onClose }: {
  value: Record<string, InitValue>;
  onSave: (value: Record<string, InitValue>) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [rows, setRows] = useState<StateRow[]>(() => {
    const existing = Object.entries(value)
      .map(([name, item]) => ({ name, value: item }))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
    return existing.length ? existing : [{ name: "", value: "" }];
  });
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  function addVariable() {
    setRows(current => [...current, { name: "", value: "" }]);
    requestAnimationFrame(() => {
      const list = listRef.current;
      if (!list) return;
      list.scrollTop = list.scrollHeight;
      const names = list.querySelectorAll<HTMLInputElement>("[data-variable-name]");
      names[names.length - 1]?.focus();
    });
  }
  function save() {
    if (rows.length === 0) { setError(t("At least one item is required.")); return; }
    const nameError = duplicateName(rows.map(row => [row.name, row.value]));
    if (nameError) { setError(t(nameError)); return; }
    for (const row of rows) {
      const syntaxError = getIdentifierSyntaxError(row.name);
      if (syntaxError) { setError(`${row.name}: ${syntaxError}`); return; }
    }
    if (rows.some(row => typeof row.value === "string" && !row.value.trim())) { setError(t("Every variable needs a value.")); return; }
    const invalidReference = rows.some((row, index) => {
      if (typeof row.value !== "object") return false;
      const referenceName = row.value.ref;
      return !rows.some((other, otherIndex) => otherIndex !== index && other.name === referenceName);
    });
    if (invalidReference) { setError(t("Choose another variable to reference.")); return; }
    if (rows.some(row => typeof row.value === "object" && referenceChainReaches(rows, row.value.ref, row.name))) {
      setError(t("Variable references cannot form a cycle."));
      return;
    }
    try {
      onSave(stateInitSchema.parse(Object.fromEntries(rows.map(row => [row.name, row.value]))));
      onClose();
    } catch (nextError) { setError(getJsonEditorErrorMessage(nextError)); }
  }
  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="flex max-h-[min(85vh,800px)] w-[calc(100vw-2rem)] max-w-2xl flex-col gap-4 p-5 sm:p-6" onOpenAutoFocus={event => { if (Object.keys(value).length === 0) { event.preventDefault(); listRef.current?.querySelector<HTMLInputElement>("[data-variable-name]")?.focus(); } }} onPointerDown={event => event.stopPropagation()}>
        <DialogHeader className="pr-7"><DialogTitle>{t("Initial state")}</DialogTitle><DialogDescription>{t("Set the variables available when the story begins.")}</DialogDescription></DialogHeader>
        <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          <EditorSelectScope>
          {rows.map((row, index) => {
            const kind = typeof row.value === "object" ? "reference" : typeof row.value;
            const update = (next: StateRow) => { setRows(current => current.map((item, i) => i === index ? next : item)); setError(null); };
            const updateName = (name: string) => {
              setRows(current => current.map((item, i) => {
                const next = i === index ? { ...item, name } : item;
                return row.name && typeof next.value === "object" && next.value.ref === row.name
                  ? { ...next, value: { ref: name } }
                  : next;
              }));
              setError(null);
            };
            const referenceOptions = [...new Set(rows.filter((_, i) => i !== index).map(item => item.name).filter(name => name.trim()))]
              .filter(name => !referenceChainReaches(rows, name, row.name))
              .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }))
              .map(name => ({ value: name, label: name }));
            const isReferenced = !!row.name && rows.some(item => typeof item.value === "object" && item.value.ref === row.name);
            return <div className={cardClass} key={index}>
              <div className="grid grid-cols-[minmax(0,1fr)_2.25rem] items-end gap-3 sm:grid-cols-[minmax(0,1.1fr)_minmax(120px,.7fr)_minmax(0,1fr)_2.25rem]">
                <Field label={t("Variable name")}>
                  <input data-variable-name className={inputClass} value={row.name} onChange={event => updateName(event.target.value)} placeholder={t("e.g. playerName")} />
                </Field>
                <div className="col-span-2 sm:col-span-1">
                  <Field label={t("Type")}>
                    <EditorSelect
                      ariaLabel={t("Type")}
                      value={kind}
                      options={[
                        { value: "string", label: t("Text") },
                        { value: "number", label: t("Number") },
                        { value: "boolean", label: t("Boolean") },
                        { value: "reference", label: t("Reference") }
                      ]}
                      onValueChange={nextKind => {
                        const defaults: Record<string, InitValue> = { string: "", number: 0, boolean: false, reference: { ref: "" } };
                        update({ ...row, value: defaults[nextKind] });
                      }}
                    />
                  </Field>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <Field label={kind === "reference" ? t("Referenced variable") : t("Value")}>
                    {kind === "boolean" ? <EditorSelect
                      ariaLabel={t("Value")}
                      value={String(row.value)}
                      options={[{ value: "true", label: t("True") }, { value: "false", label: t("False") }]}
                      onValueChange={nextValue => update({ ...row, value: nextValue === "true" })}
                    /> : kind === "reference" ? <>
                      <EditorSelect
                        ariaLabel={t("Referenced variable")}
                        value={referenceOptions.some(option => option.value === (row.value as { ref: string }).ref) ? (row.value as { ref: string }).ref : ""}
                        options={referenceOptions}
                        onValueChange={nextValue => update({ ...row, value: { ref: nextValue } })}
                        placeholder={t("Select variable")}
                        disabled={referenceOptions.length === 0}
                      />
                      {referenceOptions.length === 0 && <span className="mt-1 block text-xs text-slate-500">{t("Add another variable to reference.")}</span>}
                    </> : <input className={kind === "number" ? `${inputClass} pr-1` : inputClass} type={kind === "number" ? "number" : "text"} value={kind === "number" && Number.isNaN(row.value) ? "" : String(row.value)} placeholder={kind === "number" ? t("e.g. 10") : t("e.g. traveler")} onChange={event => update({ ...row, value: kind === "number" ? event.target.value === "" ? NaN : Number(event.target.value) : event.target.value })} />}
                  </Field>
                </div>
                <div className="row-start-1 col-start-2 self-end sm:row-auto sm:col-auto">
                  <DeleteIconButton
                    onClick={() => setRows(current => current.filter((_, i) => i !== index))}
                    disabledReason={rows.length === 1 ? t("At least one item is required.") : isReferenced ? t("Referenced variables cannot be deleted.") : undefined}
                  />
                </div>
              </div>
            </div>;
          })}
          </EditorSelectScope>
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <DialogFooter className="flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <AddButton onClick={addVariable}><PlusIcon aria-hidden="true" className="mr-2 size-4" />{t("Add variable")}</AddButton>
          <div className="flex justify-end gap-2">
            <Button variant="outline" className="cursor-pointer" onClick={onClose}>{t("Cancel")}</Button>
            <Button className="cursor-pointer" onClick={save}>{t("Save")}</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

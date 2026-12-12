import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline";
import type { ZodType } from "zod";
import type { EffectDefinition, EffectInvocation, InitValue, StateValue } from "@/entities/story-data";
import {
  conditionDefinitionsSchema,
  effectDefinitionsSchema,
  effectInvocationsSchema,
  stateInitSchema
} from "@/schemas/story-data-schema";
import { getJsonEditorErrorMessage } from "@/lib/json-editor";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import Tooltip from "../core/tooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const inputClass = "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400";
const cardClass = "space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3";

type FrameProps<T> = {
  title: string;
  description: string;
  value: T;
  schema: ZodType<T>;
  onSave: (value: T) => void;
  onClose: () => void;
  renderEditor: (value: T, setValue: (value: T) => void) => React.ReactNode;
  validate?: (value: T) => string | null;
};

function EditorFrame<T>({ title, description, value, schema, onSave, onClose, renderEditor, validate }: FrameProps<T>) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);

  function save() {
    try {
      const validationError = validate?.(draft);
      if (validationError) {
        setError(t(validationError));
        return;
      }
      onSave(schema.parse(draft));
      onClose();
    } catch (nextError) {
      setError(getJsonEditorErrorMessage(nextError));
    }
  }

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="flex max-h-[min(85vh,800px)] w-[calc(100vw-2rem)] max-w-2xl flex-col gap-4 p-5 sm:p-6" onPointerDown={event => event.stopPropagation()}>
        <DialogHeader className="pr-7">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          <EditorSelectScope>{renderEditor(draft, nextValue => { setDraft(nextValue); setError(null); })}</EditorSelectScope>
        </div>
        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <DialogFooter className="gap-2 border-t pt-4">
          <Button type="button" variant="outline" className="cursor-pointer" onClick={onClose}>{t("Cancel")}</Button>
          <Button type="button" className="cursor-pointer" onClick={save}>{t("Save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <Button type="button" variant="outline" className="cursor-pointer" onClick={onClick}>{children}</Button>;
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  return <Button type="button" variant="ghost" className="shrink-0 cursor-pointer text-red-700" onClick={onClick}>{t("Delete")}</Button>;
}

function MoveButtons({ index, count, onMove }: { index: number; count: number; onMove: (direction: -1 | 1) => void }) {
  const { t } = useTranslation();
  return <div className="flex gap-1">
    <Button type="button" variant="outline" size="sm" className="cursor-pointer disabled:cursor-not-allowed" disabled={index === 0} onClick={() => onMove(-1)} aria-label={t("Move up")}>{t("Up")}</Button>
    <Button type="button" variant="outline" size="sm" className="cursor-pointer disabled:cursor-not-allowed" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={t("Move down")}>{t("Down")}</Button>
  </div>;
}

function moved<T>(items: T[], index: number, direction: -1 | 1) {
  const next = [...items];
  [next[index], next[index + direction]] = [next[index + direction], next[index]];
  return next;
}

type EditorOption = { value: string; label: string };
type EditorSelectState = { openId: string | null; setOpenId: React.Dispatch<React.SetStateAction<string | null>> };
const EditorSelectContext = createContext<EditorSelectState | null>(null);

function EditorSelectScope({ children }: { children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return <EditorSelectContext.Provider value={{ openId, setOpenId }}>{children}</EditorSelectContext.Provider>;
}

function EditorSelect({ value, options, onValueChange, ariaLabel, className = "", placeholder, disabled = false }: {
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block space-y-1 text-sm"><span className="font-medium text-slate-700">{label}</span>{children}</label>;
}

function EmptyMessage({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">{children}</p>;
}

function duplicateName(rows: [string, unknown][]) {
  const names = rows.map(([name]) => name);
  if (names.some(name => !name.trim())) return "Every item needs a name.";
  if (new Set(names).size !== names.length) return "Names must be unique.";
  return null;
}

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
  const [rows, setRows] = useState<StateRow[]>(Object.entries(value).map(([name, item]) => ({ name, value: item })));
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
    const nameError = duplicateName(rows.map(row => [row.name, row.value]));
    if (nameError) { setError(t(nameError)); return; }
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
      <DialogContent className="flex max-h-[min(85vh,800px)] w-[calc(100vw-2rem)] max-w-2xl flex-col gap-4 p-5 sm:p-6" onPointerDown={event => event.stopPropagation()}>
        <DialogHeader className="pr-7"><DialogTitle>{t("Initial state")}</DialogTitle><DialogDescription>{t("Set the variables available when the story begins.")}</DialogDescription></DialogHeader>
        <div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          <EditorSelectScope>
          {rows.length === 0 && <EmptyMessage>{t("No initial variables yet.")}</EmptyMessage>}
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
                <Field label={t("Variable")}>
                  <input data-variable-name className={inputClass} value={row.name} onChange={event => updateName(event.target.value)} placeholder={t("e.g. health")} />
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
                    </> : <input className={kind === "number" ? `${inputClass} pr-1` : inputClass} type={kind === "number" ? "number" : "text"} value={kind === "number" && Number.isNaN(row.value) ? "" : String(row.value)} onChange={event => update({ ...row, value: kind === "number" ? event.target.value === "" ? NaN : Number(event.target.value) : event.target.value })} />}
                  </Field>
                </div>
                <div className="row-start-1 col-start-2 self-end sm:row-auto sm:col-auto">
                  <Tooltip tooltip={isReferenced ? t("Referenced variables cannot be deleted.") : t("Delete")} side="top">
                    <span className={isReferenced ? "inline-flex cursor-not-allowed" : "inline-flex"}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className={isReferenced ? "text-slate-400" : "cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700"}
                        disabled={isReferenced}
                        onClick={() => setRows(current => current.filter((_, i) => i !== index))}
                        aria-label={isReferenced ? t("Referenced variables cannot be deleted.") : t("Delete")}
                      >
                        <TrashIcon aria-hidden="true" className="h-5 w-5" />
                      </Button>
                    </span>
                  </Tooltip>
                </div>
              </div>
            </div>;
          })}
          </EditorSelectScope>
        </div>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <DialogFooter className="flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
          <AddButton onClick={addVariable}><PlusIcon aria-hidden="true" className="mr-2 h-4 w-4" />{t("Add variable")}</AddButton>
          <div className="flex justify-end gap-2">
            <Button variant="outline" className="cursor-pointer" onClick={onClose}>{t("Cancel")}</Button>
            <Button className="cursor-pointer" onClick={save}>{t("Save")}</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ConditionDefinitionsDialog({ value, onSave, onClose }: {
  value: Record<string, string>;
  onSave: (value: Record<string, string>) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const [rows, setRows] = useState(Object.entries(value).map(([name, expression]) => ({ name, expression })));
  const [error, setError] = useState<string | null>(null);
  function save() {
    const nameError = duplicateName(rows.map(row => [row.name, row.expression]));
    if (nameError) { setError(t(nameError)); return; }
    try { onSave(conditionDefinitionsSchema.parse(Object.fromEntries(rows.map(row => [row.name, row.expression])))); onClose(); }
    catch (nextError) { setError(getJsonEditorErrorMessage(nextError)); }
  }
  return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="flex max-h-[min(85vh,800px)] w-[calc(100vw-2rem)] max-w-2xl flex-col gap-4 p-5 sm:p-6" onPointerDown={event => event.stopPropagation()}>
    <DialogHeader className="pr-7"><DialogTitle>{t("Condition definitions")}</DialogTitle><DialogDescription>{t("Give each condition a name and an expression to reuse in the story.")}</DialogDescription></DialogHeader>
    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">{rows.length === 0 && <EmptyMessage>{t("No conditions yet.")}</EmptyMessage>}
      {rows.map((row, index) => <div className={cardClass} key={index}><div className="flex justify-between gap-2"><strong className="text-sm">{t("Condition")} {index + 1}</strong><RemoveButton onClick={() => setRows(current => current.filter((_, i) => i !== index))} /></div>
        <Field label={t("Name")}><input className={inputClass} value={row.name} onChange={event => { setRows(current => current.map((item, i) => i === index ? { ...item, name: event.target.value } : item)); setError(null); }} /></Field>
        <Field label={t("Expression")}><textarea className={`${inputClass} min-h-16 resize-y`} value={row.expression} onChange={event => setRows(current => current.map((item, i) => i === index ? { ...item, expression: event.target.value } : item))} /></Field>
      </div>)}<AddButton onClick={() => setRows(current => [...current, { name: "", expression: "" }])}>{t("Add condition")}</AddButton>
    </div>{error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <DialogFooter className="gap-2 border-t pt-4"><Button variant="outline" className="cursor-pointer" onClick={onClose}>{t("Cancel")}</Button><Button className="cursor-pointer" onClick={save}>{t("Save")}</Button></DialogFooter>
  </DialogContent></Dialog>;
}

function TextListField({ label, value, onChange, optional = false }: {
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

function InvocationArgs({ value, onChange }: { value: StateValue[] | undefined; onChange: (value: StateValue[] | undefined) => void }) {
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

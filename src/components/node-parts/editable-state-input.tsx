import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { EffectDefinition, InitValue } from "@/entities/story-data";
import { cn } from "@/lib/utils";
import { ConditionDefinitionsDialog, EffectDefinitionsDialog, InitialStateDialog } from "../dialogs/structured-json-dialog";
import { Edit } from "../core/icons";

type Props<T> = {
  label: string;
  emptyLabel: string;
  value: T | undefined;
  defaultValue: T;
  kind: "initial" | "conditions" | "definitions";
  readonly?: boolean;
  summaryFormatter: (value: T) => string;
  onValueChanged: (value: T | undefined) => void;
  onEditStarted?: () => void;
  onEditFinished?: () => void;
};

export default function EditableStateInput<T>({
  label, emptyLabel, value, defaultValue, kind, readonly = false,
  summaryFormatter, onValueChanged, onEditStarted, onEditFinished
}: Props<T>) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const hasValue = value !== undefined && (Array.isArray(value) ? value.length > 0 : typeof value === "object" && value !== null ? Object.keys(value).length > 0 : true);

  function open() {
    if (readonly) return;
    setEditing(true);
    onEditStarted?.();
  }

  function close() {
    setEditing(false);
    onEditFinished?.();
  }

  function save(nextValue: T) {
    const empty = Array.isArray(nextValue) ? nextValue.length === 0 : typeof nextValue === "object" && nextValue !== null && Object.keys(nextValue).length === 0;
    onValueChanged(empty ? undefined : nextValue);
  }

  return <div className="relative group text-sm">
    {hasValue && <span className="ml-0.5 text-xs font-bold opacity-50">{label}</span>}
    <button type="button" disabled={readonly} className={cn("flex w-full items-center justify-between gap-2 rounded-lg border border-dashed border-black/20 bg-white/50 px-2 py-1 text-left disabled:cursor-default", !readonly && "cursor-pointer hover:bg-white") } onClick={open} aria-label={`${t("Edit")} ${label}`}>
      <span className={cn("whitespace-pre-line break-words", !hasValue && "opacity-30")}>{hasValue ? summaryFormatter(value as T) : emptyLabel}</span>
      {!readonly && <Edit />}
    </button>
    {editing && kind === "initial" && <InitialStateDialog value={(value ?? defaultValue) as Record<string, InitValue>} onSave={next => save(next as T)} onClose={close} />}
    {editing && kind === "conditions" && <ConditionDefinitionsDialog value={(value ?? defaultValue) as Record<string, string>} onSave={next => save(next as T)} onClose={close} />}
    {editing && kind === "definitions" && <EffectDefinitionsDialog value={(value ?? defaultValue) as EffectDefinition[]} onSave={next => save(next as T)} onClose={close} />}
  </div>;
}

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ZodType } from "zod";
import { getJsonEditorErrorMessage } from "@/lib/json-editor";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../ui/dialog";
import { Button } from "../../ui/button";
import { EditorSelectScope } from "./editor-select-scope";

export type FrameProps<T> = {
  title: string;
  description: string;
  value: T;
  schema: ZodType<T>;
  onSave: (value: T) => void;
  onClose: () => void;
  renderEditor: (value: T, setValue: (value: T) => void) => React.ReactNode;
  renderFooterAction?: (value: T, setValue: (value: T) => void) => React.ReactNode;
  validate?: (value: T) => string | null;
  initialFocusSelector?: string;
};

export function EditorFrame<T>({ title, description, value, schema, onSave, onClose, renderEditor, renderFooterAction, validate, initialFocusSelector }: FrameProps<T>) {
  const { t } = useTranslation();
  const contentRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const updateDraft = (nextValue: T) => { setDraft(nextValue); setError(null); };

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
      <DialogContent ref={contentRef} className="flex max-h-[min(85vh,800px)] w-[calc(100vw-2rem)] max-w-2xl flex-col gap-4 p-5 sm:p-6" onOpenAutoFocus={event => { if (initialFocusSelector) { event.preventDefault(); contentRef.current?.querySelector<HTMLElement>(initialFocusSelector)?.focus(); } }} onPointerDown={event => event.stopPropagation()}>
        <DialogHeader className="pr-7">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-1">
          <EditorSelectScope>{renderEditor(draft, updateDraft)}</EditorSelectScope>
        </div>
        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <DialogFooter className={renderFooterAction ? "flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between" : "gap-2 border-t pt-4"}>
          {renderFooterAction?.(draft, updateDraft)}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" className="cursor-pointer" onClick={onClose}>{t("Cancel")}</Button>
            <Button type="button" className="cursor-pointer" onClick={save}>{t("Save")}</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

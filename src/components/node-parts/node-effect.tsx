import { forwardRef, useImperativeHandle, useState } from "react";
import { useTranslation } from "react-i18next";
import type { EffectInvocation } from "../../entities/story-data";
import { EffectInvocationsDialog } from "../dialogs/structured-json-dialog";
import Button from "../core/button";
import { Delete, Edit } from "../core/icons";
import EffectLines from "./effect-lines";

type Props = {
  effects?: EffectInvocation[];
  expanded?: boolean;
  readonly?: boolean;
  updateEffects: (effects: EffectInvocation[] | undefined) => void;
  onEditStarted: () => void;
  onEditFinished: () => void;
};

export type NodeEffectHandle = { startEdit: () => void };

const NodeEffect = forwardRef<NodeEffectHandle, Props>(function NodeEffect({
  effects, expanded = true, readonly = false, updateEffects, onEditStarted, onEditFinished
}, ref) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const hasValue = !!effects?.length;

  function startEdit() {
    if (readonly) return;
    setEditing(true);
    onEditStarted();
  }

  function close() {
    setEditing(false);
    onEditFinished();
  }

  useImperativeHandle(ref, () => ({ startEdit }));

  return <>
    {hasValue && <div className="relative group text-sm">
      <EffectLines effects={effects} expanded={expanded} />
      {!readonly && <div className="absolute right-0 top-0 hidden gap-1 group-hover:flex">
        <Button size="small" className="cursor-pointer" onClick={startEdit} aria-label={`${t("Edit")} ${t("entryEffects")}`}><Edit /></Button>
        <Button size="small" className="cursor-pointer" onClick={() => updateEffects(undefined)} aria-label={`${t("Delete")} ${t("entryEffects")}`}><Delete /></Button>
      </div>}
    </div>}
    {editing && <EffectInvocationsDialog title={t("entryEffects")} value={effects ?? []} onSave={next => updateEffects(next.length ? next : undefined)} onClose={close} />}
  </>;
});

export default NodeEffect;

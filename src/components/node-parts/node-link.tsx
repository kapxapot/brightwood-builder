import { Reorder, useDragControls } from "framer-motion";
import { useReactFlow } from "reactflow";
import { useEffect, useRef, useState } from "react";
import type { Link } from "../../entities/story-node";
import NodeRef from "./node-ref";
import Button from "../core/button";
import { autoHeight, focus } from "../../lib/ref-operations";
import { weights } from "../../lib/constants";
import HandleOut from "./handle-out";
import WeightDices from "./weight-dices";
import { Delete, DragHandle, Edit } from "../core/icons";
import { TextInputLabel } from "../core/text-input-label";
import { useTranslation } from "react-i18next";
import type { EffectInvocation } from "@/entities/story-data";
import { EffectInvocationsDialog } from "../dialogs/structured-json-dialog";
import EffectLines from "./effect-lines";
import { getConditionExpressionError } from "@/lib/story-state";
import { getStoryCodeContext } from "@/lib/story-code-context";
import type { GraphNode } from "@/entities/story-node";
import ConditionLine from "./condition-line";
import { cn } from "@/lib/utils";
import type { ReorderListItem } from "@/lib/reorder-items";

type Props = {
  value: ReorderListItem<Link>;
  link: Link;
  index: number;
  expanded?: boolean;
  totalWeight: number;
  deletable: boolean;
  readonly?: boolean;
  interactionsDisabled?: boolean;
  reorderable?: boolean;
  updateLink: (updatedLink: Link) => void;
  deleteLink: () => void;
  onReorderStart: () => void;
  onReorderEnd: () => void;
  onEditStarted: () => void;
  onEditFinished: () => void;
}

export default function NodeLink({
  value,
  link,
  index,
  expanded = true,
  totalWeight,
  deletable,
  readonly,
  interactionsDisabled = false,
  reorderable = false,
  updateLink,
  deleteLink,
  onReorderStart,
  onReorderEnd,
  onEditStarted,
  onEditFinished
}: Props) {
  const { t } = useTranslation();
  const { getNodes } = useReactFlow<GraphNode>();

  const initialWeight = link.weight || weights.default;
  const noWeight = !link.weight;

  const [weight, setWeight] = useState(initialWeight);
  const [condition, setCondition] = useState(link.condition ?? "");
  const [conditionError, setConditionError] = useState<string | null>(null);
  const [effectsValue, setEffectsValue] = useState<EffectInvocation[] | undefined>(link.effects);
  const [effectsOpen, setEffectsOpen] = useState(false);
  const [editing, setEditing] = useState(noWeight);
  const [dragging, setDragging] = useState(false);
  const dragControls = useDragControls();

  const inputRef = useRef<HTMLInputElement>(null);

  const weightPercent = Math.round(link.weight / totalWeight * 100);

  function startEdit() {
    if (readonly) {
      return;
    }

    setWeight(initialWeight);
    setCondition(link.condition ?? "");
    setConditionError(null);
    setEffectsValue(link.effects);

    setEditing(true);
    onEditStarted();

    focus(inputRef);
  }

  function cancelEdit() {
    setEditing(false);
    onEditFinished();

    if (link.weight > 0) {
      setWeight(link.weight);
    } else {
      deleteLink();
    }
  }

  function commitEdit() {
    const { state, storyData } = getStoryCodeContext(getNodes());
    const syntaxError = condition.trim() ? getConditionExpressionError(condition.trim(), state, storyData) : null;
    if (syntaxError) { setConditionError(syntaxError); return; }
    setEditing(false);
    onEditFinished();
    updateLink({ ...link, weight, condition: condition.trim() || undefined, effects: effectsValue });
  }

  function updateWeight(event: React.ChangeEvent<HTMLInputElement>) {
    setWeight(
      Number(event.currentTarget.value)
    );
  }

  function updateCondition(event: React.ChangeEvent<HTMLInputElement>) {
    setCondition(event.currentTarget.value);
    setConditionError(null);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
    dragControls.start(event);
  }

  function handleDragStart() {
    setDragging(true);
    onReorderStart();
  }

  function handleDragEnd() {
    setDragging(false);
    onReorderEnd();
  }

  useEffect(() => {
    if (noWeight) {
      startEdit();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => autoHeight(inputRef), [weight]);

  const isInvalidWeight = (weight: number) => weight <= weights.min || weight > weights.max;
  const hoverEnabled = !interactionsDisabled && !dragging;
  const layoutTransition = dragging || interactionsDisabled
    ? {
        type: "spring",
        stiffness: 500,
        damping: 40
      }
    : {
        duration: 0
      };

  return (
    <Reorder.Item
      as="div"
      value={value}
      drag={reorderable && !editing ? "y" : false}
      dragControls={dragControls}
      dragListener={false}
      layout="position"
      transition={{ layout: layoutTransition }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      whileDrag={{
        scale: 1.01,
        zIndex: 20
      }}
      className={cn(
        "relative -mr-2 bg-gradient-to-r from-transparent to-yellow-300 py-1 text-sm",
        hoverEnabled ? "group" : "",
        dragging ? "z-10" : ""
      )}
    >
      <div>
        {/* edit */}
        {editing &&
          <div className="my-1 mr-2 rounded-lg border border-black border-opacity-20 border-dashed bg-white p-1">
            <TextInputLabel>
              {t("Link weight")}
            </TextInputLabel>
            <input
              type="number"
              defaultValue={weight}
              onChange={updateWeight}
              className="w-full rounded-md border border-slate-400 px-1.5 py-1"
              ref={inputRef}
              min={weights.min}
              max={weights.max}
            />
            {!!weight && (
              <div className="mt-1">
                <WeightDices weight={weight} />
              </div>
            )}
            <div className="mt-1">
              <TextInputLabel>
                {t("Condition")}
              </TextInputLabel>
              <input
                type="text"
                defaultValue={condition}
                placeholder={t("e.g. health > 0")}
                onChange={updateCondition}
                aria-invalid={!!conditionError}
                className="mb-1 w-full rounded-md border border-slate-400 px-1.5 py-1"
              />
              {conditionError && <p role="alert" className="mb-1 mt-2 text-xs text-red-600">{conditionError}</p>}
              <div className="space-y-1">
                <span className="text-xs font-bold opacity-50">{t("Effects")}</span>
                <Button className="w-full cursor-pointer justify-between" onClick={() => setEffectsOpen(true)}>
                  {effectsValue?.length ?? 0} {t(effectsValue?.length === 1 ? "effect" : "effects")}
                  <Edit />
                </Button>
              </div>
            </div>
            <div className="mt-2 flex gap-2">
              <Button
                onClick={commitEdit}
                disabled={isInvalidWeight(weight)}
              >
                {t("Save")}
              </Button>
              <Button onClick={cancelEdit}>
                {t("Cancel")}
              </Button>
            </div>
          </div>
        }
        {/* view */}
        {!editing &&
          <div className={cn("relative flex items-center gap-2 pr-2", dragging ? "opacity-70" : "")}>
            {reorderable && (
              <div className="absolute right-full top-0 flex h-full w-5 items-center pr-0.5">
                <button
                  type="button"
                  aria-label={t("Drag")}
                  className={cn(
                    "nodrag nopan shrink-0 cursor-grab items-center rounded-md border border-slate-300 bg-slate-200 py-0.5 text-slate-400 transition active:cursor-grabbing",
                    hoverEnabled ? "opacity-0 hover:text-slate-700 group-hover:opacity-100" : "opacity-0",
                    dragging ? "opacity-100 text-slate-700" : ""
                  )}
                  onClick={event => event.stopPropagation()}
                  onPointerDown={handlePointerDown}
                >
                  <DragHandle />
                </button>
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1">
                <WeightDices weight={link.weight} />
                <span>{weightPercent}%</span>
              </div>

              <ConditionLine condition={link.condition} className="opacity-70" />

              <EffectLines
                effects={link.effects}
                expanded={expanded}
                className="opacity-70"
              />
            </div>

            <div className="shrink-0">
              <NodeRef id={link.id} />
            </div>
          </div>
        }
        {!noWeight &&
          <HandleOut
            id={String(index)}
            connected={!!link.id}
          />
        }
      </div>
      {!editing && !readonly && hoverEnabled &&
        <div className="absolute inset-y-0 right-2 hidden items-center group-hover:flex">
          <div className="flex items-center gap-1">
            {deletable &&
              <Button
                size="small"
                onClick={deleteLink}
              >
                <Delete />
              </Button>
            }

            <Button
              size="small"
              onClick={startEdit}
            >
              <Edit />
            </Button>

            <NodeRef id={link.id} className="opacity-100" />
          </div>
        </div>
      }
      {effectsOpen && <EffectInvocationsDialog title={t("Effects")} value={effectsValue ?? []} onSave={next => setEffectsValue(next.length ? next : undefined)} onClose={() => setEffectsOpen(false)} />}
    </Reorder.Item>
  );
}

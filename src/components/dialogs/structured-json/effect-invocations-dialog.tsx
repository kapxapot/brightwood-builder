import { useRef } from "react";
import { useReactFlow } from "reactflow";
import { useTranslation } from "react-i18next";
import { PlusIcon } from "@heroicons/react/24/outline";
import type { EffectInvocation } from "@/entities/story-data";
import type { GraphNode } from "@/entities/story-node";
import { getStoryCodeContext } from "@/lib/story-code-context";
import { effectInvocationsSchema } from "@/schemas/story-data-schema";
import { getEffectInvocationValidationError } from "@/lib/story-state";
import { moved } from "./helpers";
import { AddButton } from "./add-button";
import { AutoExpandingTextarea } from "./auto-expanding-textarea";
import { DeleteIconButton } from "./delete-icon-button";
import { EditorFrame } from "./editor-frame";
import { MoveButtons } from "./move-buttons";

export function EffectInvocationsDialog({ title, value, onSave, onClose }: {
  title: string;
  value: EffectInvocation[];
  onSave: (value: EffectInvocation[]) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { getNodes } = useReactFlow<GraphNode>();
  const listRef = useRef<HTMLDivElement>(null);

  function add(items: EffectInvocation[], setItems: (value: EffectInvocation[]) => void) {
    setItems([...items, ""]);
    requestAnimationFrame(() => {
      const fields = listRef.current?.querySelectorAll<HTMLTextAreaElement>("textarea");
      fields?.[fields.length - 1]?.focus();
    });
  }

  return <EditorFrame
    title={title}
    description={t("Add one effect statement or call per row, in the order they should run.")}
    value={value.length ? value : [""]}
    initialFocusSelector={value.length === 0 ? "textarea" : undefined}
    schema={effectInvocationsSchema}
    onSave={onSave}
    onClose={onClose}
    validate={items => {
      if (items.length === 0) return "At least one item is required.";
      const { state, storyData } = getStoryCodeContext(getNodes());
      for (const [index, item] of items.entries()) {
        if (!item.trim()) return "Effect entries must not be empty.";
        const syntaxError = getEffectInvocationValidationError(item, state, storyData);
        if (syntaxError) return `${t("Effect")} ${index + 1}: ${syntaxError}`;
      }
      return null;
    }}
    renderEditor={(items, setItems) => <div ref={listRef} className="space-y-2">
      {items.map((item, index) => <div className="flex items-center gap-2" key={index}>
        <AutoExpandingTextarea
          className="block min-w-0 flex-1"
          ariaLabel={t("Effect") + " " + (index + 1)}
          placeholder={t("e.g. heal(2)")}
          value={item}
          onChange={next => setItems(items.map((current, i) => i === index ? next : current))}
        />
        <MoveButtons index={index} count={items.length} onMove={direction => setItems(moved(items, index, direction))} />
        <DeleteIconButton onClick={() => setItems(items.filter((_, i) => i !== index))} disabledReason={items.length === 1 ? t("At least one item is required.") : undefined} />
      </div>)}
    </div>}
    renderFooterAction={(items, setItems) => <AddButton onClick={() => add(items, setItems)}><PlusIcon aria-hidden="true" className="mr-2 size-4" />{t("Add effect")}</AddButton>}
  />;
}

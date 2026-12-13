import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { PlusIcon } from "@heroicons/react/24/outline";
import { inputClass } from "./styles";
import { moved } from "./helpers";
import { AddButton } from "./add-button";
import { DeleteIconButton } from "./delete-icon-button";
import { MoveButtons } from "./move-buttons";

export function StatementListField({ value, onChange }: {
  value: string | string[];
  onChange: (value: string | string[]) => void;
}) {
  const { t } = useTranslation();
  const listRef = useRef<HTMLDivElement>(null);
  const items = Array.isArray(value) ? value : [value];

  function add() {
    onChange([...items, ""]);
    requestAnimationFrame(() => {
      const inputs = listRef.current?.querySelectorAll<HTMLInputElement>("[data-statement-item]");
      if (inputs) inputs[inputs.length - 1]?.focus();
    });
  }

  return <div className="space-y-2">
    <span className="block text-sm font-medium text-slate-700">{t("Statements")}</span>
    <div ref={listRef} className="space-y-2">
      {items.map((item, index) => <div className="flex items-center gap-2" key={index}>
        <input data-statement-item className={inputClass + " min-w-0 flex-1"} aria-label={t("Statement") + " " + (index + 1)} value={item} placeholder={t("e.g. health = health + amount")} onChange={event => onChange(items.map((current, i) => i === index ? event.target.value : current))} />
        <MoveButtons index={index} count={items.length} onMove={direction => onChange(moved(items, index, direction))} />
        <DeleteIconButton onClick={() => onChange(items.filter((_, i) => i !== index))} disabledReason={items.length === 1 ? t("Each effect needs at least one statement.") : undefined} />
      </div>)}
    </div>
    <AddButton onClick={add}><PlusIcon aria-hidden="true" className="mr-2 size-4" />{t("Add statement")}</AddButton>
  </div>;
}

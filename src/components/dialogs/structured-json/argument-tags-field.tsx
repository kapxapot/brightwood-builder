import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Tooltip from "../../core/tooltip";

export function ArgumentTagsField({ value, onChange }: {
  value: string | string[] | undefined;
  onChange: (value: string | string[] | undefined) => void;
}) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const items = value === undefined || value === "" ? [] : Array.isArray(value) ? value : [value];

  function add() {
    onChange([...items, ""]);
    requestAnimationFrame(() => {
      const inputs = containerRef.current?.querySelectorAll<HTMLInputElement>("[data-argument-tag]");
      if (inputs) inputs[inputs.length - 1]?.focus();
    });
  }

  function remove(index: number) {
    const next = items.filter((_, i) => i !== index);
    onChange(next.length ? next : undefined);
  }

  return <div className="space-y-2">
    <span className="block text-sm font-medium text-slate-700">{t("Parameters")}</span>
    <div ref={containerRef} className="flex flex-wrap items-center gap-2">
      {items.map((item, index) => <span key={index} className="inline-flex h-9 max-w-full items-center gap-1 rounded-full border border-slate-300 bg-white pl-2 pr-1.5 focus-within:ring-2 focus-within:ring-purple-400">
        <input
          data-argument-tag
          placeholder={t("e.g. amount")}
          className="w-auto min-w-[4ch] max-w-[20rem] shrink-0 bg-transparent pb-1 pl-1 text-sm placeholder:text-slate-400 outline-none [field-sizing:content]"
          value={item}
          aria-label={t("Parameter") + " " + (index + 1)}
          onChange={event => onChange(items.map((current, i) => i === index ? event.target.value : current))}
          onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); add(); } }}
        />
        <Tooltip tooltip={t("Delete")} side="top">
          <button type="button" className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => remove(index)} aria-label={t("Delete") + " " + t("Parameter") + " " + (index + 1)}>
            <XMarkIcon aria-hidden="true" className="size-4" />
          </button>
        </Tooltip>
      </span>)}
      <button type="button" className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-dashed border-slate-300 bg-white px-3 text-sm text-slate-700 hover:bg-slate-100" onClick={add}>
        <PlusIcon aria-hidden="true" className="size-4" />{t("Add parameter")}
      </button>
    </div>
  </div>;
}

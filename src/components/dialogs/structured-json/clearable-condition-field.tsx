import { useId } from "react";
import { useTranslation } from "react-i18next";
import { XMarkIcon } from "@heroicons/react/24/outline";
import Tooltip from "../../core/tooltip";
import { AutoExpandingTextarea } from "./auto-expanding-textarea";

export function ClearableConditionField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { t } = useTranslation();
  const id = useId();

  return <div className="space-y-1 text-sm">
    <label htmlFor={id} className="block font-medium text-slate-700">{t("Condition")}</label>
    <div className="relative">
      <AutoExpandingTextarea id={id} className={"block" + (value ? " pr-10" : "")} value={value} placeholder={t("e.g. health > 0")} onChange={onChange} />
      {value && <div className="absolute right-1 top-1/2 -translate-y-1/2">
        <Tooltip tooltip={t("Clear condition")} side="top">
          <button type="button" className="flex size-7 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700" onClick={() => onChange("")} aria-label={t("Clear condition")}>
            <XMarkIcon aria-hidden="true" className="size-4" />
          </button>
        </Tooltip>
      </div>}
    </div>
  </div>;
}

import { useTranslation } from "react-i18next";
import { TrashIcon } from "@heroicons/react/24/outline";
import Tooltip from "../../core/tooltip";
import { Button } from "../../ui/button";

export function DeleteIconButton({ onClick, disabledReason }: { onClick: () => void; disabledReason?: string }) {
  const { t } = useTranslation();
  const disabled = !!disabledReason;
  return <Tooltip tooltip={disabledReason ?? t("Delete")} side="top">
    <span className={disabled ? "inline-flex cursor-not-allowed" : "inline-flex"}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={disabled ? "text-slate-400" : "cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700"}
        disabled={disabled}
        onClick={onClick}
        aria-label={disabledReason ?? t("Delete")}
      >
        <TrashIcon aria-hidden="true" className="h-5 w-5" />
      </Button>
    </span>
  </Tooltip>;
}

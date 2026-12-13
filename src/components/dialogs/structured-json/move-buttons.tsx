import { useTranslation } from "react-i18next";
import { ArrowDownIcon, ArrowUpIcon } from "@heroicons/react/24/outline";
import Tooltip from "../../core/tooltip";
import { Button } from "../../ui/button";

export function MoveButtons({ index, count, onMove }: { index: number; count: number; onMove: (direction: -1 | 1) => void }) {
  const { t } = useTranslation();
  const canMoveUp = index > 0;
  const canMoveDown = index < count - 1;
  return <div className="flex gap-1">
    <Tooltip tooltip={t("Move up")} side="top">
      <span className={canMoveUp ? "inline-flex" : "inline-flex cursor-not-allowed"}>
        <Button type="button" variant="ghost" size="icon" className={canMoveUp ? "cursor-pointer text-slate-600 hover:bg-slate-200" : "text-slate-400"} disabled={!canMoveUp} onClick={() => onMove(-1)} aria-label={t("Move up")}>
          <ArrowUpIcon aria-hidden="true" className="size-4" />
        </Button>
      </span>
    </Tooltip>
    <Tooltip tooltip={t("Move down")} side="top">
      <span className={canMoveDown ? "inline-flex" : "inline-flex cursor-not-allowed"}>
        <Button type="button" variant="ghost" size="icon" className={canMoveDown ? "cursor-pointer text-slate-600 hover:bg-slate-200" : "text-slate-400"} disabled={!canMoveDown} onClick={() => onMove(1)} aria-label={t("Move down")}>
          <ArrowDownIcon aria-hidden="true" className="size-4" />
        </Button>
      </span>
    </Tooltip>
  </div>;
}

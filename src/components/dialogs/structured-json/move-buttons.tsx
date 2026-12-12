import { useTranslation } from "react-i18next";
import { Button } from "../../ui/button";

export function MoveButtons({ index, count, onMove }: { index: number; count: number; onMove: (direction: -1 | 1) => void }) {
  const { t } = useTranslation();
  return <div className="flex gap-1">
    <Button type="button" variant="outline" size="sm" className="cursor-pointer disabled:cursor-not-allowed" disabled={index === 0} onClick={() => onMove(-1)} aria-label={t("Move up")}>{t("Up")}</Button>
    <Button type="button" variant="outline" size="sm" className="cursor-pointer disabled:cursor-not-allowed" disabled={index === count - 1} onClick={() => onMove(1)} aria-label={t("Move down")}>{t("Down")}</Button>
  </div>;
}

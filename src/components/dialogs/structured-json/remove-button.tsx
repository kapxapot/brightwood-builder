import { useTranslation } from "react-i18next";
import { Button } from "../../ui/button";

export function RemoveButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  return <Button type="button" variant="ghost" className="shrink-0 cursor-pointer text-red-700" onClick={onClick}>{t("Delete")}</Button>;
}

import { DeleteIconButton } from "./delete-icon-button";

export function RemoveButton({ onClick }: { onClick: () => void }) {
  return <DeleteIconButton onClick={onClick} />;
}

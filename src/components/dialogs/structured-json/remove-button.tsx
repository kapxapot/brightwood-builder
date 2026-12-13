import { DeleteIconButton } from "./delete-icon-button";

export function RemoveButton({ onClick, disabledReason }: { onClick: () => void; disabledReason?: string }) {
  return <DeleteIconButton onClick={onClick} disabledReason={disabledReason} />;
}

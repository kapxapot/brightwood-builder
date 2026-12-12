import { Button } from "../../ui/button";

export function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <Button type="button" variant="outline" className="cursor-pointer" onClick={onClick}>{children}</Button>;
}

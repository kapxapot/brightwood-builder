export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block space-y-1 text-sm"><span className="font-medium text-slate-700">{label}</span>{children}</label>;
}

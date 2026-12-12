import { createContext, useState } from "react";

export type EditorSelectState = { openId: string | null; setOpenId: React.Dispatch<React.SetStateAction<string | null>> };

export const EditorSelectContext = createContext<EditorSelectState | null>(null);

export function EditorSelectScope({ children }: { children: React.ReactNode }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return <EditorSelectContext.Provider value={{ openId, setOpenId }}>{children}</EditorSelectContext.Provider>;
}

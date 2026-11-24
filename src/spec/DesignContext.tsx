// The design the viewer is showing. Components read it with useDesign() instead of
// importing a module-level house, so switching designs never mixes their data.
import { createContext, type ReactNode, useContext } from "react";
import type { Design } from "./design";

const DesignContext = createContext<Design | null>(null);

export function DesignProvider({ design, children }: { design: Design; children: ReactNode }) {
  return <DesignContext.Provider value={design}>{children}</DesignContext.Provider>;
}

export function useDesign(): Design {
  const design = useContext(DesignContext);
  if (!design) throw new Error("useDesign() needs a <DesignProvider>");
  return design;
}

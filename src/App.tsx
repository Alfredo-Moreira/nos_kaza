// Landing page or viewer, chosen by the `design` URL parameter (route.ts).
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { designName } from "./i18n/labels";
import { Landing, type Notice } from "./landing/Landing";
import { useDesignParam } from "./route";
import type { Design } from "./spec/design";
import { canOpen, findEntry, loadDesign } from "./spec/designs";
import { Viewer } from "./viewer/Viewer";

/** Loads one design's spec (its own chunk), then shows it. */
function DesignRoute({ id }: { id: string }) {
  const { t } = useTranslation();
  const [state, setState] = useState<{ design?: Design; failed?: boolean }>({});
  useEffect(() => {
    let alive = true;
    loadDesign(id).then(
      (design) => alive && setState({ design }),
      (error: unknown) => {
        console.error(error);
        if (alive) setState({ failed: true });
      },
    );
    return () => { alive = false; };
  }, [id]);
  if (state.failed) return <Landing notice={{ kind: "failed", name: designName(t, findEntry(id) ?? { id, name: null }), id }} />;
  if (!state.design) return <div className="loading app-loading">{t("app.loading")}</div>;
  return <Viewer design={state.design} />;
}

export default function App() {
  const { t } = useTranslation();
  const id = useDesignParam();
  const openable = canOpen(id);

  useEffect(() => {
    if (!openable) document.title = t("app.title");
  }, [openable, t]);

  if (id && openable) return <DesignRoute key={id} id={id} />;
  let notice: Notice | undefined;
  if (id) {
    const entry = findEntry(id);
    notice = entry ? { kind: "draft", name: designName(t, entry), id } : { kind: "unknown", name: id };
  }
  return <Landing notice={notice} />;
}

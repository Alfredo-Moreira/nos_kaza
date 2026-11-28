// The guided tour's panel: where the tour is ("5 of 31"), the stop's caption (the design,
// a floor's rooms, or a room's facts), and Back / Pause / Next. While it plays, a bar fills
// over the stop's time and the tour moves on by itself; the last stop waits.
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { designName, designSummary } from "../i18n/labels";
import type { Design } from "../spec/design";
import type { DesignCounts } from "../spec/types";
import { OtherRooms, Tally } from "./RoomCounts";
import { RoomFacts } from "./RoomInfo";
import { type Stop, stopSeconds } from "./tour";

interface Props {
  design: Design;
  counts: DesignCounts;
  stops: Stop[];
  index: number;
  playing: boolean;
  label: (levelKey: string) => string;
  onIndex: (index: number) => void;
  onPlaying: (playing: boolean) => void;
  onEnd: () => void;
}

/** Counts the stop's time while playing (kept across a pause), fills the bar, and calls
 * `onDone` when the time is up. A new stop starts from zero. */
function useStopClock(stop: number, seconds: number, playing: boolean, onDone: () => void, bar: RefObject<HTMLElement | null>) {
  const elapsed = useRef(0);
  const done = useRef(onDone);
  done.current = onDone;
  const paint = () => {
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, elapsed.current / seconds)})`;
  };
  useLayoutEffect(() => {
    elapsed.current = 0;
  }, [stop]);
  useEffect(() => {
    paint();
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      elapsed.current += (now - last) / 1000;
      last = now;
      paint();
      if (elapsed.current >= seconds) done.current();
      else frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stop, seconds, playing]);
}

function Caption({ design, counts, stop, label }: { design: Design; counts: DesignCounts; stop: Stop; label: (k: string) => string }) {
  const { t } = useTranslation();
  const name = designName(t, design.meta);
  switch (stop.kind) {
    case "house":
      return (
        <>
          <h2>{name}</h2>
          {designSummary(t, design.meta) && <p>{designSummary(t, design.meta)}</p>}
          <Tally tally={counts} className="rooms-line" />
          <p className="tour-note">{t("tour.intro")}</p>
        </>
      );
    case "floor": {
      const floor = counts.floors.find((f) => f.level === stop.level);
      return (
        <>
          <h2>{label(stop.level)}</h2>
          {floor && <Tally tally={floor} className="rooms-line" />}
          {floor && <OtherRooms floor={floor} />}
        </>
      );
    }
    case "room":
      return (
        <>
          <h2>{t(`rooms.${stop.room}`)}</h2>
          <RoomFacts design={design} levelKey={stop.level} roomId={stop.room} levelName={label(stop.level)} />
        </>
      );
    case "end":
      return (
        <>
          <h2>{t("tour.outroTitle", { name })}</h2>
          <p>{t("tour.outro")}</p>
        </>
      );
  }
}

export function TourPanel({ design, counts, stops, index, playing, label, onIndex, onPlaying, onEnd }: Props) {
  const { t } = useTranslation();
  const stop = stops[index];
  const last = index === stops.length - 1;
  const bar = useRef<HTMLElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  // the stop's time follows how much its caption says
  const [seconds, setSeconds] = useState(8);
  useLayoutEffect(() => {
    const words = caption.current?.innerText.trim().split(/\s+/).length ?? 0;
    setSeconds(stopSeconds(stop, words));
  }, [stop, t]);
  useStopClock(index, seconds, playing && !last, () => onIndex(index + 1), bar);

  return (
    <section className="stage-sheet tour-panel" aria-label={t("tour.title")}>
      <div className="tour-progress" aria-hidden="true"><i ref={bar} /></div>
      <div className="stage-sheet-head">
        <p className="tour-step">{t("tour.step", { n: index + 1, total: stops.length })}</p>
        <button type="button" className="stage-sheet-close" onClick={onEnd} aria-label={t("tour.end")} />
      </div>
      <div className="tour-caption" ref={caption} aria-live="polite">
        <Caption design={design} counts={counts} stop={stop} label={label} />
      </div>
      <div className="tour-controls">
        <button type="button" className="action" onClick={() => onIndex(index - 1)} disabled={index === 0}>{t("tour.back")}</button>
        {last ? (
          <button type="button" className="action tour-main" onClick={() => { onIndex(0); onPlaying(true); }}>{t("tour.again")}</button>
        ) : (
          <button type="button" className="action tour-main" onClick={() => onPlaying(!playing)}>{t(playing ? "tour.pause" : "tour.play")}</button>
        )}
        <button type="button" className="action" onClick={() => onIndex(index + 1)} disabled={last}>{t("tour.next")}</button>
      </div>
    </section>
  );
}

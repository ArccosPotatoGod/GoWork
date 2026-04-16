import { getHourHeight } from "./utils";

interface NightOverlayProps {
  nightStart: number;
  nightEnd: number;
}

export default function NightOverlay({ nightStart, nightEnd }: NightOverlayProps) {
  const hourHeight = getHourHeight();
  const isCrossDay = nightStart > nightEnd;

  if (isCrossDay) {
    const topHeight = nightEnd * hourHeight;
    const bottomTop = nightStart * hourHeight;
    const bottomHeight = (24 - nightStart) * hourHeight;

    return (
      <>
        <div className="night-overlay night-overlay-inner-bottom" style={{ top: 0, height: `${topHeight}px` }} />
        <div className="night-overlay night-overlay-inner-top" style={{ top: `${bottomTop}px`, height: `${bottomHeight}px` }} />
        <div className="night-stars night-stars-inner-bottom" style={{ top: 0, height: `${topHeight}px` }} />
        <div className="night-stars night-stars-inner-top" style={{ top: `${bottomTop}px`, height: `${bottomHeight}px` }} />
      </>
    );
  }

  const top = nightStart * hourHeight;
  const height = (nightEnd - nightStart) * hourHeight;

  return (
    <>
      <div className="night-overlay" style={{ top: `${top}px`, height: `${height}px` }} />
      <div className="night-stars" style={{ top: `${top}px`, height: `${height}px` }} />
    </>
  );
}
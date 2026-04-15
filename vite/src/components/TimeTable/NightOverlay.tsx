interface NightOverlayProps {
  nightStart: number;
  nightEnd: number;
}

export default function NightOverlay({ nightStart, nightEnd }: NightOverlayProps) {
  const isCrossDay = nightStart > nightEnd;
  const HOUR_H = 40;
  const TOTAL_HOURS = 26;

  if (isCrossDay) {
    const topHeight = nightEnd * HOUR_H;
    const bottomTop = nightStart * HOUR_H;
    const bottomHeight = (TOTAL_HOURS - nightStart) * HOUR_H;

    return (
      <>
        {/* Night color layer */}
        <div className="night-overlay night-overlay-inner-bottom" style={{ top: 0, height: `${topHeight}px` }} />
        <div className="night-overlay night-overlay-inner-top" style={{ top: `${bottomTop}px`, height: `${bottomHeight}px` }} />
        {/* Stars layer - above night color */}
        <div className="night-stars night-stars-inner-bottom" style={{ top: 0, height: `${topHeight}px` }} />
        <div className="night-stars night-stars-inner-top" style={{ top: `${bottomTop}px`, height: `${bottomHeight}px` }} />
      </>
    );
  }

  const top = nightStart * HOUR_H;
  const height = (nightEnd - nightStart) * HOUR_H;

  return (
    <>
      {/* Night color layer */}
      <div className="night-overlay" style={{ top: `${top}px`, height: `${height}px` }} />
      {/* Stars layer - above night color */}
      <div className="night-stars" style={{ top: `${top}px`, height: `${height}px` }} />
    </>
  );
}
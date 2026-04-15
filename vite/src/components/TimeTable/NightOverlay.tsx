interface NightOverlayProps {
  nightStart: number;
  nightEnd: number;
}

export default function NightOverlay({ nightStart, nightEnd }: NightOverlayProps) {
  const isCrossDay = nightStart > nightEnd;
  const HOUR_H = 40;
  const TOTAL_HOURS = 26;

  if (isCrossDay) {
    // Top segment: from 0 to nightEnd
    const topHeight = nightEnd * HOUR_H;
    // Bottom segment: from nightStart to end
    const bottomTop = nightStart * HOUR_H;
    const bottomHeight = (TOTAL_HOURS - nightStart) * HOUR_H;

    return (
      <>
        <div
          className="night-overlay night-overlay-inner-bottom"
          style={{ top: 0, height: `${topHeight}px` }}
        />
        <div
          className="night-overlay night-overlay-inner-top"
          style={{ top: `${bottomTop}px`, height: `${bottomHeight}px` }}
        />
      </>
    );
  }

  // Single continuous segment
  const top = nightStart * HOUR_H;
  const height = (nightEnd - nightStart) * HOUR_H;

  return (
    <div
      className="night-overlay"
      style={{ top: `${top}px`, height: `${height}px` }}
    />
  );
}
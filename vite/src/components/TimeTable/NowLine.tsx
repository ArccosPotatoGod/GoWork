import { useEffect, useState, useRef } from "react";
import { HOUR_HEIGHT } from "./utils";

interface NowLineProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export default function NowLine({ containerRef }: NowLineProps) {
  const [nowTop, setNowTop] = useState<number | null>(null);
  const hasScrolled = useRef(false);

  useEffect(() => {
    const updateNowLine = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const top = (hours * 60 + minutes) * (HOUR_HEIGHT / 60);
      setNowTop(top);
    };

    updateNowLine();
    const interval = setInterval(updateNowLine, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (nowTop === null || !containerRef || !containerRef.current || hasScrolled.current) return;

    const container = containerRef.current;
    const containerHeight = container.clientHeight;
    const scrollTarget = nowTop - containerHeight / 2 + HOUR_HEIGHT / 2;
    container.scrollTo({
      top: Math.max(0, scrollTarget),
      behavior: "smooth",
    });
    hasScrolled.current = true;
  }, [nowTop, containerRef]);

  if (nowTop === null) return null;

  return (
    <div
      className="now-line"
      style={{ top: `${nowTop}px` }}
    >
      <div className="now-line-dot" />
    </div>
  );
}

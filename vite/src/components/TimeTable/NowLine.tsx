import { useEffect, useState } from "react";
import { useConfig } from "../../model/config/context";

interface NowLineProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export default function NowLine({ containerRef }: NowLineProps) {
  const { config } = useConfig();
  const hourHeight = config.hourHeight ?? 41;
  const [nowTop, setNowTop] = useState<number | null>(null);

  const totalHeight = 24 * hourHeight;

  useEffect(() => {
    const updateNowLine = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const top = (hours * 60 + minutes) * (hourHeight / 60);
      setNowTop(top);
    };

    updateNowLine();
    const interval = setInterval(updateNowLine, 60000);

    return () => clearInterval(interval);
  }, [hourHeight]);

  useEffect(() => {
    if (nowTop === null || !containerRef || !containerRef.current) return;

    const timer = setTimeout(() => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const containerHeight = container.clientHeight;

      const maxScroll = totalHeight - containerHeight;
      let scrollTarget = nowTop - containerHeight / 2 + hourHeight / 2;

      if (scrollTarget < 0) {
        scrollTarget = 0;
      } else if (scrollTarget > maxScroll) {
        scrollTarget = maxScroll;
      }

      container.scrollTo({
        top: scrollTarget,
        behavior: "smooth",
      });
    }, 100);

    return () => clearTimeout(timer);
  }, [nowTop, containerRef, totalHeight, hourHeight]);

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
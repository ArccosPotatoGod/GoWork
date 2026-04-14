import { useEffect, useState } from "react";
import { HOUR_HEIGHT } from "./utils";

interface NowLineProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const TOTAL_HEIGHT = 24 * HOUR_HEIGHT; // 984px

export default function NowLine({ containerRef }: NowLineProps) {
  const [nowTop, setNowTop] = useState<number | null>(null);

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

    // 延迟滚动，确保容器已完全渲染
    const timer = setTimeout(() => {
      console.log(nowTop, containerRef, containerRef?.current||null);
      if (nowTop === null || !containerRef || !containerRef.current) return;
      if (!containerRef.current) return;

      const container = containerRef.current;
      const containerHeight = container.clientHeight;

      // 计算可滚动的最大位置
      const maxScroll = TOTAL_HEIGHT - containerHeight;

      // 计算居中目标位置
      let scrollTarget = nowTop - containerHeight / 2 + HOUR_HEIGHT / 2;

      // 边界处理：时间太早（靠顶部）无法居中时，滚动到顶部
      if (scrollTarget < 0) {
        scrollTarget = 0;
      }
      // 边界处理：时间太晚（靠底部）无法居中时，滚动到底部
      else if (scrollTarget > maxScroll) {
        scrollTarget = maxScroll;
      }

      container.scrollTo({
        top: scrollTarget,
        behavior: "smooth",
      });
    }, 100);

    return () => clearTimeout(timer);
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

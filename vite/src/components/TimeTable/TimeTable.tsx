import { useState, useMemo, useEffect, useRef } from "react";
import { useMissionList, useMissionDispatch } from "../MissionList/MissionList";
import { Mission, ShortTermTimeProps } from "../../types";
import "./TimeTable.css";
import { getWeekDates, getWeekLabel, snapToHalfHour, HOUR_HEIGHT } from "./utils";
import WeekView from "./WeekView";
import NavigationBar from "./NavigationBar";
import DraggableCardClone from "./DraggableCardClone";

interface DropPreviewData {
  date: Date;
  hour: number;
  minute: number;
  top: number;
  cardHeight: number;
}

export default function TimeTable() {
  const { missions } = useMissionList();
  const { dispatch } = useMissionDispatch();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [reschedulePreview, setReschedulePreview] = useState<DropPreviewData | null>(null);
  const [draggingCard, setDraggingCard] = useState<{
    mission: Mission;
    cardEl: HTMLDivElement;
    x: number;
    y: number;
    cardWidth: number;
    cardHeight: number;
  } | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // 同步滚动 header 和 timeline
  const handleTimelineScroll = () => {
    const header = document.querySelector(".days-header-row") as HTMLElement;
    if (header && scrollContainerRef.current) {
      header.scrollLeft = scrollContainerRef.current.scrollLeft;
    }
  };

  // 根据鼠标坐标计算预览线位置
  const calcPreview = (clientX: number, clientY: number, cardHeight: number) => {
    const target = document.elementFromPoint(clientX, clientY);
    const timeline = target?.closest(".day-timeline") as HTMLElement | null;
    if (!timeline) return null;

    const PX_PER_MINUTE = HOUR_HEIGHT / 60;

    const rect = timeline.getBoundingClientRect();
    const scrollTop = timeline.scrollTop;
    const dragImageTop = clientY - rect.top;
    const y = dragImageTop + scrollTop;
    const totalMinutes = Math.round(y / PX_PER_MINUTE);
    const rawMinute = totalMinutes % 60;
    const hour = Math.floor(totalMinutes / 60);
    const snapped = snapToHalfHour(rawMinute);

    let displayMinute: number;
    let displayHour: number;
    let top: number;

    if (snapped === -1) {
      displayMinute = rawMinute;
      displayHour = hour;
      top = totalMinutes * PX_PER_MINUTE;
    } else if (snapped === 60) {
      displayMinute = 0;
      displayHour = hour + 1;
      top = (hour + 1) * 60 * PX_PER_MINUTE;
    } else {
      displayMinute = snapped;
      displayHour = hour;
      top = (hour * 60 + snapped) * PX_PER_MINUTE;
    }

    const dayColumn = timeline.closest(".day-column");
    const dateAttr = dayColumn?.getAttribute("data-date");
    const date = dateAttr ? new Date(dateAttr) : new Date();

    return { date, hour: displayHour, minute: displayMinute, top, cardHeight };
  };

  // 全局指针事件处理拖拽
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!draggingCard) return;

      setDraggingCard((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));

      const preview = calcPreview(e.clientX, e.clientY, draggingCard.cardHeight);
      setReschedulePreview(preview);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!draggingCard) return;

      const target = document.elementFromPoint(e.clientX, e.clientY);
      const timeline = target?.closest(".day-timeline");
      if (timeline) {
        const rect = timeline.getBoundingClientRect();
        const dragImageTop = e.clientY - draggingCard.cardHeight / 2;
        const y = dragImageTop - rect.top;
        const totalMinutes = Math.floor(y);
        const rawMinute = totalMinutes % 60;
        const hour = Math.floor(totalMinutes / 60);
        const snapped = snapToHalfHour(rawMinute);

        let minute = rawMinute;
        let finalHour = hour;
        if (snapped !== -1) {
          if (snapped === 60) {
            minute = 0;
            finalHour = hour + 1;
          } else {
            minute = snapped;
          }
        }

        const dayColumn = timeline.closest(".day-column");
        const dateAttr = dayColumn?.getAttribute("data-date");
        const date = dateAttr ? new Date(dateAttr) : new Date();

        const dropTime = new Date(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          finalHour,
          minute,
          0,
          0
        );
        const tp = draggingCard.mission.timeProps as ShortTermTimeProps;

        dispatch({
          type: "UPDATE",
          payload: {
            ...draggingCard.mission,
            timeProps: {
              ...tp,
              expectedStartTime: dropTime,
              startTimeSet: true,
            },
          },
        });
      }

      setDraggingCard(null);
      setReschedulePreview(null);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [draggingCard, dispatch]);

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);
  const weekLabel = useMemo(() => getWeekLabel(weekDates), [weekDates]);

  const shorttermMissions = useMemo(
    () =>
      missions.filter(
        (m) =>
          m.type === "shortterm" &&
          !m.completed &&
          (m.timeProps as ShortTermTimeProps).startTimeSet &&
          !missions.some((sub) => sub.parentId === m.id)
      ),
    [missions]
  );

  const longtermMissions = useMemo(
    () =>
      missions.filter(
        (m) =>
          m.type === "longterm" &&
          !m.completed &&
          !missions.some((sub) => sub.parentId === m.id)
      ),
    [missions]
  );

  const unscheduledTasks = useMemo(
    () =>
      missions.filter(
        (m) =>
          m.type === "shortterm" &&
          !m.completed &&
          !(m.timeProps as ShortTermTimeProps).startTimeSet &&
          !missions.some((sub) => sub.parentId === m.id)
      ),
    [missions]
  );

  const goToPrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => setCurrentDate(new Date());

  const handlePointerDown = (e: React.PointerEvent, mission: Mission, cardEl: HTMLDivElement) => {
    e.preventDefault();
    e.stopPropagation();
    cardEl.setPointerCapture(e.pointerId);

    const rect = cardEl.getBoundingClientRect();
    const cardWidth = rect.width;
    const cardHeight = rect.height;

    setDraggingCard({ mission, cardEl, x: e.clientX, y: e.clientY, cardWidth, cardHeight });
    setReschedulePreview(calcPreview(e.clientX, e.clientY, cardHeight));
  };

  return (
    <div className="timetable-container">
      <NavigationBar
        weekLabel={weekLabel}
        onPrevWeek={goToPrevWeek}
        onNextWeek={goToNextWeek}
        onToday={goToToday}
      />

      <div className="timetable-content">
        <WeekView
          missions={missions}
          currentDate={currentDate}
          shorttermMissions={shorttermMissions}
          longtermMissions={longtermMissions}
          unscheduledTasks={unscheduledTasks}
          reschedulePreview={reschedulePreview}
          draggingCard={draggingCard}
          scrollContainerRef={scrollContainerRef}
          onTimelineScroll={handleTimelineScroll}
          onPointerDown={handlePointerDown}
        />
      </div>

      {draggingCard && (
        <DraggableCardClone
          mission={draggingCard.mission}
          missions={missions}
          x={draggingCard.x}
          y={draggingCard.y}
          cardWidth={draggingCard.cardWidth}
          cardHeight={draggingCard.cardHeight}
        />
      )}
    </div>
  );
}
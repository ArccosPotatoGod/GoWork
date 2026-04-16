import { useState, useMemo, useEffect, useRef } from "react";
import { useMissionList, useMissionDispatch } from "../../model/mission/context";
import { Mission, ShortProps } from "../../model/types";
import "./TimeTable.css";
import { getWeekDates, getWeekLabel, snapToHalfHour, getHourHeight } from "./utils";
import WeekView from "./WeekView";
import NavigationBar, { ViewMode } from "./NavigationBar";
import DraggableCardClone from "./DraggableCardClone";
import FourQuadrantsView from "./FourQuadrantsView";
import ConfirmDialog from "../ConfirmDialog";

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
  const [view, setView] = useState<ViewMode>("week");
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
  const [pendingDragUpdate, setPendingDragUpdate] = useState<{ mission: Mission; newStartTime: Date } | null>(null);
  const [isOverUnscheduled, setIsOverUnscheduled] = useState(false);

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

    const PX_PER_MINUTE = getHourHeight() / 60;

    const rect = timeline.getBoundingClientRect();
    const scrollTop = timeline.scrollTop;
    const dragImageTop = clientY - cardHeight / 2 - rect.top;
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

      // Check if over unscheduled list
      const target = document.elementFromPoint(e.clientX, e.clientY);
      const unscheduled = target?.closest(".unscheduled-list");
      setIsOverUnscheduled(!!unscheduled);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!draggingCard) return;

      const preview = calcPreview(e.clientX, e.clientY, draggingCard.cardHeight);

      if (preview) {
        const dropTime = new Date(
          preview.date.getFullYear(),
          preview.date.getMonth(),
          preview.date.getDate(),
          preview.hour,
          preview.minute,
          0,
          0
        );
        const tp = draggingCard.mission.timeProps as ShortProps;
        const expectedEndTime = new Date(dropTime.getTime() + tp.expectedDuration * 60 * 1000);

        if (expectedEndTime > tp.dueDate) {
          // Show warning — user must confirm deadline adjustment
          const adjustedDueDate = new Date(expectedEndTime.getTime() + 60 * 60 * 1000);
          setPendingDragUpdate({
            mission: {
              ...draggingCard.mission,
              timeProps: { ...tp, expectedStartTime: dropTime, startTimeSet: true, dueDate: adjustedDueDate },
            },
            newStartTime: dropTime,
          });
          setDraggingCard(null);
          setReschedulePreview(null);
          return;
        }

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
      } else {
        // Dropped on unscheduled list → revert to unscheduled
        const target = document.elementFromPoint(e.clientX, e.clientY);
        const unscheduled = target?.closest(".unscheduled-list");
        if (unscheduled) {
          const tp = draggingCard.mission.timeProps as ShortProps;
          if (tp.startTimeSet) {
            dispatch({
              type: "UPDATE",
              payload: {
                ...draggingCard.mission,
                timeProps: {
                  ...tp,
                  expectedStartTime: undefined,
                  startTimeSet: false,
                },
              },
            });
          }
        }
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

  const handleDragConfirm = () => {
    if (pendingDragUpdate) {
      dispatch({ type: "UPDATE", payload: pendingDragUpdate.mission });
    }
    setPendingDragUpdate(null);
  };

  const handleDragCancel = () => {
    setPendingDragUpdate(null);
  };

  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);
  const weekLabel = useMemo(() => getWeekLabel(weekDates), [weekDates]);

  const shorttermMissions = useMemo(
    () =>
      missions.filter(
        (m) =>
          m.type === "shortterm" &&
          (m.timeProps as ShortProps).startTimeSet
      ),
    [missions]
  );

  const longtermMissions = useMemo(
    () =>
      missions.filter(
        (m) =>
          m.type === "longterm" &&
          !m.completed
      ),
    [missions]
  );

  const unscheduledTasks = useMemo(
    () => {
      const tasks = missions.filter(
        (m) =>
          m.type === "shortterm" &&
          !(m.timeProps as ShortProps).startTimeSet
      );
      return [...tasks].sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        const aDue = (a.timeProps as ShortProps).dueDate;
        const bDue = (b.timeProps as ShortProps).dueDate;
        return new Date(aDue).getTime() - new Date(bDue).getTime();
      });
    },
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
        view={view}
        onViewChange={setView}
      />

      <div className="timetable-content">
        {view === "week" ? (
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
          isOverUnscheduled={isOverUnscheduled}
        />
        ) : (
          <FourQuadrantsView missions={missions} />
        )}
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

      {pendingDragUpdate && (
        <ConfirmDialog
          isOpen={true}
          title="截止日期早于预计完成时间"
          message="拖拽后的预计完成时间将晚于截止日期。是否将截止日期延长至预计完成时间后的一小时？"
          confirmText="是"
          cancelText="否"
          onConfirm={handleDragConfirm}
          onCancel={handleDragCancel}
        />
      )}
    </div>
  );
}
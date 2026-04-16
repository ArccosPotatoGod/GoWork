import { useState, useMemo } from "react";
import { Mission, ShortProps } from "../../model/types";
import { ChevronDown, ChevronRight } from "lucide-react";

interface FourQuadrantsViewProps {
  missions: Mission[];
}

const PRIORITY_LABELS: Record<number, string> = {
  1: "重要且紧急",
  2: "重要但不紧急",
  3: "紧急但不重要",
  4: "不重要不紧急",
};

export default function FourQuadrantsView({ missions }: FourQuadrantsViewProps) {
  // Show all non-completed tasks with priority (including those with subtasks)
  const tasksByPriority = useMemo(() => {
    const grouped: Record<number, Mission[]> = { 1: [], 2: [], 3: [], 4: [] };
    missions
      .filter((m) => !m.completed && !(m.type === "shortterm" && (m.timeProps as ShortProps).parentId))
      .forEach((m) => {
        const p = m.priority;
        if (grouped[p]) {
          grouped[p].push(m);
        }
      });
    return grouped;
  }, [missions]);

  return (
    <div className="four-quadrants">
      <div className="quadrant-grid">
        {[1, 2, 3, 4].map((priority) => (
          <Quadrant
            key={priority}
            priority={priority}
            tasks={tasksByPriority[priority]}
            allMissions={missions}
          />
        ))}
      </div>
    </div>
  );
}

interface QuadrantProps {
  priority: number;
  tasks: Mission[];
  allMissions: Mission[];
}

function Quadrant({ priority, tasks, allMissions }: QuadrantProps) {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());

  const toggleExpand = (taskId: string) => {
    setExpandedTasks((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  };

  return (
    <div className={`quadrant priority-${priority}`}>
      <div className="quadrant-header">
        <span className="quadrant-title">{PRIORITY_LABELS[priority]}</span>
        <span className="quadrant-count">{tasks.length}</span>
      </div>
      <div className="quadrant-body">
        {tasks.length === 0 ? (
          <div className="quadrant-empty">暂无任务</div>
        ) : (
          tasks.map((task) => {
            const subtasks = allMissions.filter((m) => m.type === "shortterm" && (m.timeProps as ShortProps).parentId === task.id);
            const hasSubtasks = subtasks.length > 0;
            const isExpanded = expandedTasks.has(task.id);

            return (
              <div key={task.id} className="quadrant-task-item">
                <div className="quadrant-task-row">
                  {hasSubtasks && (
                    <button
                      className="expand-btn"
                      onClick={() => toggleExpand(task.id)}
                    >
                      {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                  )}
                  <span className={`priority-dot priority-${task.priority}`} />
                  <span className="task-name">{task.title}</span>
                </div>
                {hasSubtasks && isExpanded && (
                  <div className="subtask-list">
                    {subtasks.map((sub) => (
                      <div key={sub.id} className="subtask-row">
                        <span className={`priority-dot priority-${sub.priority}`} />
                        <span className="task-name">{sub.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

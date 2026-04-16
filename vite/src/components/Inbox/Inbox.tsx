import { useState, useMemo } from "react";
import { useIdeaList, useIdeaDispatch } from "../../model/idea/context";
import { useMissionDispatch } from "../../model/mission/context";
import { useCategoryList } from "../../model/category/context";
import { Idea, Mission, ShortProps, Priority } from "../../model/types";
import { Lightbulb, Trash2, Plus, CheckCircle, X, Check } from "lucide-react";
import Dropdown from "../utils/Dropdown";
import { formatDateTime, parseDate } from "../Missions/utils";
import "./Inbox.css";

interface ConvertingIdea {
  idea: Idea;
  dueDate: string;
  expectedDuration: number;
  priority: Priority;
  categoryId: string | null;
}

export default function Inbox() {
  const { ideas } = useIdeaList();
  const { dispatch: ideaDispatch } = useIdeaDispatch();
  const { dispatch: missionDispatch } = useMissionDispatch();
  const { categories } = useCategoryList();
  const [newTitle, setNewTitle] = useState("");
  const [converting, setConverting] = useState<ConvertingIdea | null>(null);

  const handleAddIdea = () => {
    if (!newTitle.trim()) return;
    const idea: Idea = {
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      content: "",
      createdDate: new Date(),
      categoryId: null,
      completed: false,
    };
    ideaDispatch({ type: "ADD", payload: idea });
    setNewTitle("");
  };

  const handleDeleteIdea = (id: string) => {
    ideaDispatch({ type: "REMOVE", payload: id });
  };

  const handleToggleIdea = (id: string) => {
    ideaDispatch({ type: "TOGGLE_IDEA", payload: id });
  };

  const sortedIdeas = useMemo(() => {
    return [...ideas].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      // 未完成的按创建时间倒序（最新的在前），完成的按创建时间正序（最早的在最前）
      const dateA = new Date(a.createdDate).getTime();
      const dateB = new Date(b.createdDate).getTime();
      return a.completed ? dateA - dateB : dateB - dateA;
    });
  }, [ideas]);

  const handleStartConvert = (idea: Idea) => {
    setConverting({
      idea,
      dueDate: formatDateTime(new Date(Date.now() + 24 * 60 * 60 * 1000)),
      expectedDuration: 60,
      priority: 2,
      categoryId: idea.categoryId,
    });
  };

  const handleConfirmConvert = () => {
    if (!converting) return;
    const now = new Date();
    const timeProps: ShortProps = {
      parentId: null,
      dueDate: parseDate(converting.dueDate) || new Date(),
      expectedDuration: converting.expectedDuration,
      reminderMinutes: 30,
    };
    const mission: Mission = {
      id: crypto.randomUUID(),
      title: converting.idea.title,
      description: converting.idea.content || null,
      createdDate: now,
      type: "shortterm",
      timeProps,
      completed: false,
      priority: converting.priority,
      categoryId: converting.categoryId,
    };
    missionDispatch({ type: "ADD", payload: mission });
    ideaDispatch({ type: "REMOVE", payload: converting.idea.id });
    setConverting(null);
  };

  const handleCancelConvert = () => {
    setConverting(null);
  };

  return (
    <div className="inbox-container">
      <div className="inbox-header">
        <h1><Lightbulb size={24} /> 收件箱</h1>
        <p>记录想法，稍后转化为任务</p>
      </div>

      {/* Quick add */}
      <div className="idea-input-section">
        <div className="idea-input-row">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="记录一个想法..."
            className="idea-input"
            onKeyDown={(e) => e.key === "Enter" && handleAddIdea()}
          />
          <button className="idea-add-btn" onClick={handleAddIdea} aria-label="添加想法">
            <Plus size={20} />
          </button>
        </div>
      </div>

      {/* Ideas list */}
      <div className="ideas-list">
        {sortedIdeas.length === 0 ? (
          <div className="ideas-empty">
            <Lightbulb size={40} strokeWidth={1.5} />
            <p>暂无想法</p>
            <span>在上方输入框记录你的想法</span>
          </div>
        ) : (
          sortedIdeas.map((idea) => (
            <div key={idea.id} className={`idea-card ${idea.completed ? "completed" : ""}`}>
              {converting?.idea.id === idea.id ? (
                /* Convert form */
                <div className="idea-convert-form">
                  <div className="convert-title">{idea.title}</div>
                  <div className="convert-fields">
                    <div className="form-group">
                      <label>截止日期</label>
                      <input
                        type="datetime-local"
                        value={converting.dueDate}
                        onChange={(e) => setConverting({ ...converting, dueDate: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label>预计时长（分钟）</label>
                      <input
                        type="number"
                        value={converting.expectedDuration}
                        onChange={(e) => setConverting({ ...converting, expectedDuration: parseInt(e.target.value, 10) || 60 })}
                        min="1"
                      />
                    </div>
                    <div className="form-group">
                      <label>优先级</label>
                      <Dropdown
                        value={converting.priority}
                        options={[
                          { value: 1, label: "重要且紧急", bgColor: "var(--color-priority-1-light)", color: "var(--color-priority-1-text)" },
                          { value: 2, label: "重要但不紧急", bgColor: "var(--color-priority-2-light)", color: "var(--color-priority-2-text)" },
                          { value: 3, label: "紧急但不重要", bgColor: "var(--color-priority-3-light)", color: "var(--color-priority-3-text)" },
                          { value: 4, label: "不重要不紧急", bgColor: "var(--color-priority-4-light)", color: "var(--color-priority-4-text)" },
                        ]}
                        onChange={(val) => setConverting({ ...converting, priority: val as Priority })}
                      />
                    </div>
                    <div className="form-group">
                      <label>分类</label>
                      <Dropdown
                        value={converting.categoryId ?? "__none__"}
                        options={[
                          { value: "__none__", label: "默认" },
                          ...categories.map((cat) => ({ value: cat.id, label: `${cat.emoji} ${cat.name}` })),
                        ]}
                        onChange={(val) => setConverting({ ...converting, categoryId: val === "__none__" ? null : val })}
                      />
                    </div>
                  </div>
                  <div className="convert-actions">
                    <button className="btn-cancel" onClick={handleCancelConvert}>
                      <X size={16} /> 取消
                    </button>
                    <button className="btn-confirm" onClick={handleConfirmConvert}>
                      <CheckCircle size={16} /> 确认
                    </button>
                  </div>
                </div>
              ) : (
                /* Normal card */
                <>
                  <button
                    className={`idea-checkbox ${idea.completed ? "checked" : ""}`}
                    onClick={() => handleToggleIdea(idea.id)}
                    aria-label={idea.completed ? "取消完成" : "标记完成"}
                  >
                    {idea.completed && <Check size={14} />}
                  </button>
                  <div className="idea-info">
                    <div className="idea-title">{idea.title}</div>
                    <div className="idea-meta">
                      {idea.createdDate instanceof Date
                        ? idea.createdDate.toLocaleDateString()
                        : new Date(idea.createdDate).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="idea-actions">
                    <button
                      className="action-btn convert"
                      onClick={() => handleStartConvert(idea)}
                      title="转化为任务"
                    >
                      <CheckCircle size={16} />
                    </button>
                    <button
                      className="action-btn delete"
                      onClick={() => handleDeleteIdea(idea.id)}
                      title="删除"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

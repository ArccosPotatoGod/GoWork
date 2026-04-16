import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Download, Upload, Trash2, Info, Palette, FilePlus, FileDown, Monitor, Clock } from "lucide-react";
import { useMissionList } from "../../model/mission/context";
import { useTheme } from "../Theme/ThemeProvider";
import { useConfig } from "../../model/config/context";
import ConfirmDialog from "../ConfirmDialog";
import Dropdown from "../utils/Dropdown";
import "./Settings.css";

export default function SettingsPage() {
  const { missions, reload } = useMissionList();
  const { themes, currentTheme, switchTheme } = useTheme();
  const { config, updateConfig } = useConfig();
  const [message, setMessage] = useState("");
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [version, setVersion] = useState("0.4.0-alpha");

  useEffect(() => {
    if (window.electronAPI?.getVersion) {
      window.electronAPI.getVersion().then((v) => {
        if (v) setVersion(v);
      });
    }
  }, []);

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  const handleExport = async () => {
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.loadMissions();
        if (result.success) {
          const blob = new Blob([JSON.stringify(result.data, null, 2)], {
            type: "application/json",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `missions-backup-${new Date().toISOString().split("T")[0]}.json`;
          a.click();
          URL.revokeObjectURL(url);
          showMessage("导出成功");
        }
      } else {
        // Web fallback - export from current state
        const blob = new Blob([JSON.stringify(missions, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `missions-backup-${new Date().toISOString().split("T")[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showMessage("导出成功");
      }
    } catch (err) {
      showMessage("导出失败");
    }
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (Array.isArray(data)) {
          if (window.electronAPI) {
            await window.electronAPI.saveMissions(data);
          } else {
            localStorage.setItem("todolist-missions", JSON.stringify(data));
          }
          await reload();
          showMessage("导入成功");
        } else {
          showMessage("文件格式不正确");
        }
      } catch {
        showMessage("导入失败");
      }
    };
    input.click();
  };

  const handleClear = async () => {
    setShowClearConfirm(false);
    if (window.electronAPI) {
      await window.electronAPI.saveMissions([]);
    } else {
      localStorage.setItem("todolist-missions", JSON.stringify([]));
    }
    await reload();
    showMessage("已清空");
  };

  const handleExportTheme = async () => {
    if (!window.electronAPI) {
      showMessage("仅支持 Electron 版本");
      return;
    }
    try {
      const result = await window.electronAPI.loadTheme(currentTheme);
      if (result.success && result.data) {
        const blob = new Blob([result.data], { type: "text/css" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = currentTheme;
        a.click();
        URL.revokeObjectURL(url);
        showMessage("导出成功");
      }
    } catch {
      showMessage("导出失败");
    }
  };

  const handleImportTheme = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".css";
    input.onchange = async (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        // 生成文件名
        let filename = file.name;
        if (!filename.endsWith(".css")) {
          filename += ".css";
        }
        // 确保文件名唯一
        const existing = themes.find((t) => t.filename === filename);
        if (existing) {
          // 如果已存在，添加时间戳
          const timestamp = Date.now();
          filename = filename.replace(".css", `-${timestamp}.css`);
        }

        if (window.electronAPI) {
          const saveResult = await window.electronAPI.saveTheme(filename, text);
          if (saveResult.success) {
            showMessage("导入成功");
            // 刷新主题列表
            window.location.reload();
          } else {
            showMessage("保存失败");
          }
        }
      } catch {
        showMessage("导入失败");
      }
    };
    input.click();
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <SettingsIcon size={28} />
        <h1>设置</h1>
      </div>

      {message && <div className="toast">{message}</div>}

      <div className="settings-section">
        <h3>配置</h3>
        <div className="settings-list">
          <div className="settings-item">
            <div className="item-icon" style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
              <Monitor size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">关闭窗口时</span>
              <span className="item-desc">选择关闭按钮的行为</span>
            </div>
            <Dropdown
              value={config.closeBehavior ?? "ask"}
              options={[
                { value: "ask", label: "每次询问" },
                { value: "minimize-to-tray", label: "隐藏到托盘" },
                { value: "quit", label: "直接退出" },
              ]}
              onChange={(val) => updateConfig({ closeBehavior: val as "ask" | "minimize-to-tray" | "quit" })}
              style={{ minWidth: 120 }}
            />
          </div>

          <div className="settings-item">
            <div className="item-icon" style={{ background: "var(--color-accent-light)", color: "var(--color-accent)" }}>
              <Clock size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">小时高度</span>
              <span className="item-desc">时间表每小时的行高（像素）</span>
            </div>
            <Dropdown
              value={config.hourHeight ?? 41}
              options={[
                { value: 35, label: "35px（紧凑）" },
                { value: 41, label: "41px（标准）" },
                { value: 50, label: "50px（宽松）" },
                { value: 60, label: "60px（宽敞）" },
              ]}
              onChange={(val) => updateConfig({ hourHeight: val as number })}
              style={{ minWidth: 140 }}
            />
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h3>数据管理</h3>
        <div className="settings-list">
          <div className="settings-item" onClick={handleExport}>
            <div className="item-icon export">
              <Download size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">导出数据</span>
              <span className="item-desc">将任务列表导出为 JSON 文件</span>
            </div>
          </div>

          <div className="settings-item" onClick={handleImport}>
            <div className="item-icon import">
              <Upload size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">导入数据</span>
              <span className="item-desc">从 JSON 文件恢复任务列表</span>
            </div>
          </div>

          <div className="settings-item danger" onClick={() => setShowClearConfirm(true)}>
            <div className="item-icon">
              <Trash2 size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">清空数据</span>
              <span className="item-desc">删除所有任务，此操作不可恢复</span>
            </div>
          </div>
        </div>
      </div>

      <div className="settings-section">

        <h3 className="settings-subheader">主题管理</h3>

        <div className="settings-list">
          <div className="settings-item" onClick={handleImportTheme}>
            <div className="item-icon" style={{ background: "var(--color-info-light)", color: "var(--color-info)" }}>
              <FilePlus size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">导入主题</span>
              <span className="item-desc">从 CSS 文件导入新主题</span>
            </div>
          </div>
          <div className="settings-item" onClick={handleExportTheme}>
            <div className="item-icon" style={{ background: "var(--color-success-light)", color: "var(--color-success)" }}>
              <FileDown size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">导出当前主题</span>
              <span className="item-desc">将当前使用的主题导出为 CSS 文件</span>
            </div>
          </div>
        </div>

        <h3>主题</h3>

        <div className="settings-list">
          {themes.map((theme) => (
            <div
              key={theme.filename}
              className={`settings-item ${currentTheme === theme.filename ? "active" : ""}`}
              onClick={() => switchTheme(theme.filename)}
            >
              <div className="item-icon" style={{ background: "var(--color-primary-light)", color: "var(--color-primary)" }}>
                <Palette size={20} />
              </div>
              <div className="item-info">
                <span className="item-title">{theme.name}</span>
                <span className="item-desc">
                  {currentTheme === theme.filename ? "当前使用" : "点击切换"}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>

      <div className="settings-section">
        <h3>关于</h3>
        <div className="settings-list">
          <div className="settings-item">
            <div className="item-icon info">
              <Info size={20} />
            </div>
            <div className="item-info">
              <span className="item-title">GoWork</span>
              <span className="item-desc">{version}</span>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showClearConfirm}
        title="清空数据"
        message="确定要清空所有任务吗？此操作不可恢复。"
        confirmText="清空"
        cancelText="取消"
        onConfirm={handleClear}
        onCancel={() => setShowClearConfirm(false)}
        danger
      />
    </div>
  );
}
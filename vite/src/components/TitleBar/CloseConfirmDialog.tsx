import { useState } from "react";
import { Minus, X } from "lucide-react";
import "./CloseConfirmDialog.css";

interface CloseConfirmDialogProps {
  onHideToTray: () => void;
  onQuit: () => void;
  onClose: () => void;
}

export default function CloseConfirmDialog({ onHideToTray, onQuit, onClose }: CloseConfirmDialogProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleHideToTray = () => {
    if (window.electronAPI?.saveConfig) {
      window.electronAPI.saveConfig({ closeBehavior: dontShowAgain ? "minimize-to-tray" : "ask" });
    }
    onHideToTray();
  };

  const handleQuit = () => {
    if (window.electronAPI?.saveConfig) {
      window.electronAPI.saveConfig({ closeBehavior: dontShowAgain ? "quit" : "ask" });
    }
    onQuit();
  };

  return (
    <div className="close-dialog-overlay">
      <div className="close-dialog">
        <div className="close-dialog-header">
          <span>关闭确认</span>
          <button className="close-dialog-x" onClick={onClose} aria-label="关闭">
            <X size={16} />
          </button>
        </div>
        <div className="close-dialog-body">
          <p>关闭窗口时希望执行什么操作？</p>
          <div className="close-dialog-actions">
            <button className="action-btn tray" onClick={handleHideToTray}>
              <Minus size={16} />
              隐藏到托盘
            </button>
            <button className="action-btn quit" onClick={handleQuit}>
              <X size={16} />
              退出应用
            </button>
          </div>
          <label className="dont-show-again">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
            />
            不再显示此窗口
          </label>
        </div>
      </div>
    </div>
  );
}

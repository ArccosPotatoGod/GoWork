import { Minus, Square, X, Maximize2 } from "lucide-react";
import { useState, useEffect } from "react";
import "./TitleBar.css";

export default function TitleBar() {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const checkMaximized = async () => {
      if (window.electronAPI?.isMaximized) {
        const maximized = await window.electronAPI.isMaximized();
        setIsMaximized(maximized);
      }
    };
    checkMaximized();
  }, []);

  const handleMinimize = () => {
    window.electronAPI?.minimize();
  };

  const handleMaximize = () => {
    window.electronAPI?.maximize();
    setIsMaximized(!isMaximized);
  };

  const handleClose = () => {
    window.electronAPI?.close();
  };

  return (
    <div className="titlebar">
      <div className="titlebar-drag">
        <span className="titlebar-title">Todo</span>
      </div>
      <div className="titlebar-controls">
        <button className="titlebar-btn minimize" onClick={handleMinimize} title="最小化" aria-label="最小化">
          <Minus size={14} />
        </button>
        <button className="titlebar-btn maximize" onClick={handleMaximize} title={isMaximized ? "还原" : "最大化"} aria-label={isMaximized ? "还原" : "最大化"}>
          {isMaximized ? <Square size={12} /> : <Maximize2 size={12} />}
        </button>
        <button className="titlebar-btn close" onClick={handleClose} title="关闭" aria-label="关闭">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

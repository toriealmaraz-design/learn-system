import React from "react";
import "./tabs.css";

interface TabsProps {
  /** Currently selected tab */
  activeKey: string;
  /** List of tab labels */
  keys: string[];
  /** Called when tab changes */
  onSelect: (key: string) => void;
  /** Optional description shown below tabs */
  description?: React.ReactNode;
}

export function Tabs({
  activeKey,
  keys,
  onSelect,
  description,
}: TabsProps) {
  return (
    <div className="tabs">
      {keys.map((key) => (
        <button
          key={key}
          type="button"
          className={`tab-btn ${activeKey === key ? "tab-btn-active" : ""}`}
          onClick={() => onSelect(key)}
          aria-selected={activeKey === key}
        >
          {key}
        </button>
      ))}
      {description && <div className="tab-description">{description}</div>}
    </div>
  );
}
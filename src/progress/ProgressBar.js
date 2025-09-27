import React from "react";

function ProgressBar({ value }) {
  return (
    <div className="progress-bar-container">
      <div
        className="progress-bar-fill"
        style={{ width: `${Math.min(value, 100)}%` }}
      >
        {value}%
      </div>
    </div>
  );
}

export default ProgressBar;

import React from "react";

function ProgressHistory({ history }) {
  return (
    <div className="history">
      <h2>Progress History</h2>
      <ul>
        {history.map((entry) => (
          <li key={entry.id}>
            <strong>{entry.value}%</strong> - <em>{entry.date}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ProgressHistory;

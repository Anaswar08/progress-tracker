import React from "react";

function formatTime(seconds) {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${hrs}:${mins}:${secs}`;
}

function DailyBreakdown({ sessions }) {
  const today = new Date().toDateString();
  const dailySessions = sessions.filter(
    (s) => new Date(s.date).toDateString() === today
  );

  return (
    <div className="breakdown-card">
      <h3>Daily Breakdown</h3>
      {dailySessions.length === 0 && <p>No sessions today.</p>}
      {dailySessions.map((s) => (
        <div key={s.id} className="session-entry">
          <span>{formatTime(s.duration)}</span>
          <span>{new Date(s.date).toLocaleTimeString()}</span>
        </div>
      ))}
    </div>
  );
}

export default DailyBreakdown;

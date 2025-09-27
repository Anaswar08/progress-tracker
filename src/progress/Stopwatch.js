import React from "react";
import "./Stopwatch.css";

const Stopwatch = ({
  user,
  setUser,
  time,
  onStart,
  onPause,
  onStop,
}) => {
  return (
    <div>
      {/* User Selector */}
      <div className="user-select">
        <label>Select User</label>
        <select value={user} onChange={(e) => setUser(e.target.value)}>
          <option value="">Choose a user...</option>
          <option value="Hari">Hari</option>
          <option value="Anaswar">Anaswar</option>
        </select>
      </div>

      {/* Stopwatch display */}
      <div className="stopwatch-display">
        {new Date(time * 1000).toISOString().substr(11, 8)}
      </div>
      <div className="session-label">Current session</div>

      {/* Buttons */}
      <div className="stopwatch-buttons">
        <button className="btn btn-start" onClick={onStart}>▶ Start</button>
        <button className="btn btn-pause" onClick={onPause}>⏸ Pause</button>
        <button className="btn btn-stop" onClick={onStop}>⏹ Stop</button>
      </div>
    </div>
  );
};

export default Stopwatch;

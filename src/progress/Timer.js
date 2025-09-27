import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, Square } from "lucide-react"; // icons

function formatTime(seconds) {
  const hrs = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  return `${hrs}:${mins}:${secs}`;
}

function Timer({ onStop, sessions, selectedUser }) {
  const [running, setRunning] = useState(false);
  const [accumulatedTime, setAccumulatedTime] = useState(0); // total so far
  const [startTime, setStartTime] = useState(null); // current start time
  const [displayTime, setDisplayTime] = useState(0); // what shows on screen
  const intervalRef = useRef(null);

  // Update displayed time every second while running
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000);
        setDisplayTime(accumulatedTime + elapsed);
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [running, startTime, accumulatedTime]);

  const start = () => {
    if (!running) {
      setStartTime(Date.now());
      setRunning(true);
    }
  };

  const pause = () => {
    if (running) {
      const now = Date.now();
      const elapsed = Math.floor((now - startTime) / 1000);
      setAccumulatedTime((prev) => prev + elapsed);
      setRunning(false);
    }
  };

  const stop = () => {
    if (startTime || accumulatedTime > 0) {
      const now = Date.now();
      let total = accumulatedTime;
      if (running) {
        total += Math.floor((now - startTime) / 1000);
      }

      if (total > 0) {
        onStop(total); // send final duration to App.js / Firestore
      }
    }

    // Reset state
    setRunning(false);
    setAccumulatedTime(0);
    setStartTime(null);
    setDisplayTime(0);
  };

  return (
    <div className="timer-card">
      <div className="timer-body">
        <h2 className="timer-display">{formatTime(displayTime)}</h2>
        <p className="session-label">Current session ({selectedUser})</p>

        <div className="timer-buttons">
          <button className="btn btn-start" onClick={start}>
            <Play size={18} /> Start
          </button>
          <button className="btn btn-pause" onClick={pause}>
            <Pause size={18} /> Pause
          </button>
          <button className="btn btn-stop" onClick={stop}>
            <Square size={18} /> Stop
          </button>
        </div>

        <div className="session-log">
          <h3>Work History</h3>
          {sessions
            .filter(
              (s) =>
                new Date(s.date).toDateString() === new Date().toDateString()
            )
            .map((s) => (
              <div key={s.id} className="session-entry">
                <span>{formatTime(s.duration)}</span>
                <span>{new Date(s.date).toLocaleTimeString()}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default Timer;

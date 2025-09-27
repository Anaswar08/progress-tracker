import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, onSnapshot } from "firebase/firestore";
import "../Leaderboard.css";

// ✅ Format seconds → "Hh Mm"
function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

function Leaderboard() {
  const [weeklyTotals, setWeeklyTotals] = useState({});
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "sessions"), (snapshot) => {
      const sessions = snapshot.docs.map((doc) => doc.data());

      // ✅ Get start of this week (Monday)
      const now = new Date();
      const firstDayOfWeek = new Date(now);
      const day = firstDayOfWeek.getDay(); // 0 = Sun
      const diff = day === 0 ? 6 : day - 1; // shift to Mon
      firstDayOfWeek.setDate(now.getDate() - diff);
      firstDayOfWeek.setHours(0, 0, 0, 0);

      // ✅ Aggregate totals per user
      const totals = {};
      sessions.forEach((s) => {
        const sessionDate = new Date(s.date);
        if (sessionDate >= firstDayOfWeek) {
          if (!totals[s.user]) totals[s.user] = 0;
          totals[s.user] += s.duration;
        }
      });

      setWeeklyTotals(totals);
      setLastUpdated(new Date());
    });

    return () => unsub();
  }, []);

  // ✅ Convert totals into sorted leaderboard
  const leaderboard = Object.entries(weeklyTotals)
    .map(([user, seconds]) => ({ user, seconds }))
    .sort((a, b) => b.seconds - a.seconds);

  return (
    <div className="leaderboard-card">
      <h2>Work Hours Leaderboard</h2>
      <p>Total time worked this week</p>

      {leaderboard.map((entry, idx) => (
        <div key={entry.user} className="leaderboard-entry">
          <div className="rank">{idx + 1}</div>
          <div className="info">
            <div className="name">{entry.user}</div>
            <div className="hours">{formatDuration(entry.seconds)}</div>
          </div>
        </div>
      ))}

      <p className="updated">
        Updated:{" "}
        {lastUpdated
          ? lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : "Loading..."}
      </p>
    </div>
  );
}

export default Leaderboard;

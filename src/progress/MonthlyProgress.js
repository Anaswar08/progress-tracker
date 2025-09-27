import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import "../MonthlyProgress.css";

// ✅ Utility: Always format date in local time (YYYY-MM-DD)
function formatDateLocal(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function MonthlyProgress({ user }) {
  const [dailyTotals, setDailyTotals] = useState({});
  const [monthDays, setMonthDays] = useState(30);
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (!user) return;

    const totalDays = new Date(year, month + 1, 0).getDate();
    setMonthDays(totalDays);

    // 🔹 Listen to this user's sessions in Firestore
    const q = query(collection(db, "sessions"), where("user", "==", user));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessions = snapshot.docs.map((doc) => doc.data());

      // 🔹 Aggregate totals per day in LOCAL TIME
      const totals = {};
      sessions.forEach((s) => {
        const dayString = formatDateLocal(new Date(s.date));
        if (!totals[dayString]) totals[dayString] = 0;
        totals[dayString] += s.duration; // seconds
      });

      setDailyTotals(totals);
    });

    return () => unsubscribe();
  }, [user, month, year]);

  // 🔹 Generate calendar grid
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0=Sun, 6=Sat
  const todayString = formatDateLocal(new Date());
  const daysArray = [];

  // Empty cells before month start
  for (let i = 0; i < firstDayOfMonth; i++) {
    daysArray.push(<div key={`empty-${i}`} className="day-cell empty"></div>);
  }

  // Days of this month
  for (let day = 1; day <= monthDays; day++) {
    const dateString = formatDateLocal(new Date(year, month, day));
    const workedSeconds = dailyTotals[dateString] || 0;
    const workedHours = (workedSeconds / 3600).toFixed(1);

    let dayClass = "day-cell";
    if (dateString === todayString) {
      dayClass += " today"; // ✅ White highlight for today
    } else if (workedSeconds > 0) {
      dayClass += " worked"; // ✅ Grey highlight if worked
    }

    daysArray.push(
      <div
        key={day}
        className={dayClass}
        title={
          workedSeconds > 0
            ? `Worked ${workedHours} hrs`
            : dateString === todayString
            ? "Today"
            : "No work"
        }
      >
        {day}
      </div>
    );
  }

  return (
    <div className="monthly-card">
      <h3>
        {new Date(year, month).toLocaleString("default", { month: "long" })}{" "}
        {year}
      </h3>

      <div className="calendar-grid">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <div key={d} className="day-label">
            {d}
          </div>
        ))}
        {daysArray}
      </div>
    </div>
  );
}

export default MonthlyProgress;

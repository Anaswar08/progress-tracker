import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function WeeklyChart({ selectedUser }) {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    // 🔥 Real-time listener for Firestore sessions
    const unsub = onSnapshot(collection(db, "sessions"), (snapshot) => {
      const allSessions = snapshot.docs.map((doc) => doc.data());
      setSessions(allSessions);
    });
    return () => unsub();
  }, []);

  // Define days of the week
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // ---------- NEW LOGIC: Determine current week range ----------
  const now = new Date();
  const currentDay = now.getDay(); // 0=Sun ... 6=Sat
  const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay; // find Monday
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  // --------------------------------------------------------------

  // Aggregate weekly hours per user
  const userTotals = {}; // { userName: [Mon..Sun] }

  sessions.forEach((s) => {
    const sessionDate = new Date(s.date);
    // ✅ only count sessions within this week
    if (sessionDate >= monday && sessionDate <= sunday) {
      const day = sessionDate.getDay(); // 0=Sun, 6=Sat
      const idx = day === 0 ? 6 : day - 1; // shift to Mon-Sun
      const hours = s.duration / 3600;

      if (!userTotals[s.user]) userTotals[s.user] = Array(7).fill(0);
      userTotals[s.user][idx] += hours;
    }
  });

  // Color mapping
  const colorMap = {
    Anaswar: "#FFFFFF", // white
    Hari: "#ffffff4b",    // yellow
  };

  // Prepare datasets
  const datasets = Object.entries(userTotals).map(([user, data]) => {
    const color = colorMap[user] || "rgba(200,200,200,0.5)";
    return {
      label: user,
      data,
      fill: false,
      borderColor: color,
      backgroundColor: color,
      tension: 0.3,
      pointRadius: 5,
      pointBackgroundColor: color,
      pointBorderColor: color,
      pointBorderWidth: 2,
    };
  });

  const data = { labels: days, datasets };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        labels: { color: "#ffffff" },
      },
      title: {
        display: true,
        text: "Weekly Progress",
        color: "#ffffff",
        font: { size: 18, weight: "bold" },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${ctx.raw.toFixed(2)} hrs`,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: "#ffffff" },
        grid: { color: "rgba(255, 255, 255, 0.05)" },
      },
      y: {
        ticks: { color: "#ffffff" },
        grid: { color: "rgba(255, 255, 255, 0.05)" },
      },
    },
  };

  return (
    <div className="chart-card">
      <Line data={data} options={options} />
    </div>
  );
}

export default WeeklyChart;

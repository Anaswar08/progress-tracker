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
    // 🔥 Realtime listener for sessions collection
    const unsub = onSnapshot(collection(db, "sessions"), (snapshot) => {
      const allSessions = snapshot.docs.map((doc) => doc.data());
      setSessions(allSessions);
    });
    return () => unsub();
  }, []);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Aggregate hours per day per user
  const userTotals = {}; // { userName: [hMon, hTue, ...] }

  sessions.forEach((s) => {
    const day = new Date(s.date).getDay(); // 0=Sun, 6=Sat
    const idx = day === 0 ? 6 : day - 1; // shift to Mon-Sun
    const hours = s.duration / 3600;

    if (!userTotals[s.user]) userTotals[s.user] = Array(7).fill(0);
    userTotals[s.user][idx] += hours;
  });

  // ---------- QUICK FIX: explicit color mapping ----------
  // Anaswar -> white, Hari -> yellow, others -> dim grey
  const colorMap = {
    Anaswar: "#ffffffff", // white
    Hari: "#4824a1ff",    // yellow (matches your UI button color)
  };
  // ------------------------------------------------------

  // Build datasets; apply colors from colorMap (or fallback)
  const datasets = Object.entries(userTotals).map(([user, data]) => {
    const color = colorMap[user] || "rgba(200,200,200,0.5)"; // default dim grey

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

  const data = {
    labels: days,
    datasets,
  };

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

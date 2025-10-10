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
    const unsub = onSnapshot(collection(db, "sessions"), (snapshot) => {
      const allSessions = snapshot.docs.map((doc) => doc.data());
      setSessions(allSessions);
    });
    return () => unsub();
  }, []);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // ✅ Determine start (Mon) and end (Sun) of the current week
  const now = new Date();
  const currentDay = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() + diffToMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);
  endOfWeek.setHours(0, 0, 0, 0);

  // ✅ Prepare data arrays for both users
  const userData = Array(7).fill(0);
  const otherData = Array(7).fill(0);

  sessions.forEach((s) => {
    const sessionDate = new Date(s.date);
    if (sessionDate >= startOfWeek && sessionDate < endOfWeek) {
      const day = sessionDate.getDay(); // 0=Sun, 6=Sat
      const idx = day === 0 ? 6 : day - 1; // shift to Mon-Sun
      const hours = s.duration / 3600;

      if (s.user === selectedUser) {
        userData[idx] += hours;
      } else {
        otherData[idx] += hours;
      }
    }
  });

  const data = {
    labels: days,
    datasets: [
      {
        data: userData,
        borderColor: selectedUser === "Anaswar" ? "#ffffff" : "#ffffff84", // white if Anaswar, yellow if Hari
        backgroundColor: selectedUser === "Anaswar" ? "#ffffffff" : "#ffffff85",
        tension: 0.3,
        pointRadius: 5,
        pointBackgroundColor: selectedUser === "Anaswar" ? "#ffffff" : "#ffffff84",
        pointBorderColor: selectedUser === "Anaswar" ? "#ffffff" : "#ffffff84",
        pointBorderWidth: 2,
      },
      {
        data: otherData,
        borderColor: "rgba(255, 255, 255, 1)",
        backgroundColor: "rgba(255, 255, 255, 1)",
        tension: 0.3,
        pointRadius: 5,
        pointBackgroundColor: "rgba(255, 255, 255, 0.98)",
        pointBorderColor: "rgba(200,200,200,0.4)",
        pointBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: "Weekly Progress",
        color: "#ffffff",
        font: { size: 18, weight: "bold" },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.raw.toFixed(2)} hrs`,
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
        beginAtZero: true, // always start from 0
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

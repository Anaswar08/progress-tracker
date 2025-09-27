// App.js
import React, { useState, useEffect } from "react";
import Timer from "./progress/Timer";
import WeeklyChart from "./progress/WeeklyChart";
import DailyBreakdown from "./progress/DailyBreakdown";
import MonthlyProgress from "./progress/MonthlyProgress";
import Leaderboard from "./progress/Leaderboard";
import "./App.css";

// Firebase
import { db } from "./firebase";
import { collection, query, where, onSnapshot, addDoc } from "firebase/firestore";

function App() {
  const [selectedUser, setSelectedUser] = useState("Hari");
  const [userSessions, setUserSessions] = useState([]);

  // 🔹 Listen to sessions in Firestore for selected user
  useEffect(() => {
    if (!selectedUser) return;

    const q = query(
      collection(db, "sessions"),
      where("user", "==", selectedUser)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUserSessions(data);
    });

    return () => unsubscribe();
  }, [selectedUser]);

  // 🔹 Save session to Firestore
  const handleStop = async (duration) => {
    if (duration <= 0) return;

    await addDoc(collection(db, "sessions"), {
      user: selectedUser,
      duration,
      date: new Date().toISOString(),
    });
  };

  return (
    <div className="app-container">
      {/* Header */}
      <div className="section header-section">
        <h1 className="title">Work Progress Tracker</h1>
        <p className="subtitle">
          Track your daily work sessions and visualize your progress
        </p>

        <label className="label">Select User :</label>
        <select
          className="dropdown"
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
        >
          <option value="Hari">Hari</option>
          <option value="Anaswar">Anaswar</option>
        </select>
      </div>

      {/* Leaderboard */}
      <Leaderboard />


      {/* Timer */}
      <Timer
        onStop={handleStop}
        sessions={userSessions}
        selectedUser={selectedUser}
      />

      {/* Daily Breakdown */}
      <DailyBreakdown sessions={userSessions} />

      {/* Weekly Chart */}
      <WeeklyChart sessions={userSessions} />

      {/* Monthly Progress */}
      <MonthlyProgress user={selectedUser} />
    </div>
  );
}

export default App;

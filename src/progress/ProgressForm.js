import React, { useState } from "react";

function ProgressForm({ onAdd }) {
  const [input, setInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input || isNaN(input)) return;
    onAdd(input);
    setInput("");
  };

  return (
    <form onSubmit={handleSubmit} className="progress-form">
      <input
        type="number"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter progress %"
      />
      <button type="submit">Add</button>
    </form>
  );
}

export default ProgressForm;

import React, { useState } from "react";
import { addConversation } from "../services/api";

const ChatForm = ({ onAdd }) => {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [category, setCategory] = useState("General");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await addConversation({ prompt, response, category });
      if (onAdd) onAdd();
      setPrompt("");
      setResponse("");
      setCategory("General");
    } catch (error) {
      console.error("Error adding conversation:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-3">
      <input
        type="text"
        placeholder="Enter prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        required
        className="w-full border rounded p-2"
      />
      <textarea
        placeholder="Enter response"
        value={response}
        onChange={(e) => setResponse(e.target.value)}
        required
        className="w-full border rounded p-2"
      />
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full border rounded p-2"
      >
        <option value="General">General</option>
        <option value="Coding">Coding</option>
        <option value="Education">Education</option>
        <option value="Career">Career</option>
      </select>
      <button
        type="submit"
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        Add Conversation
      </button>
    </form>
  );
};

export default ChatForm;

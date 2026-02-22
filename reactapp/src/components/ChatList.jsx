import React from "react";
import { deleteConversation } from "../services/api";

const ChatList = ({ conversations, onDelete }) => {
  if (!conversations || conversations.length === 0) {
    return <p className="text-center text-gray-500">No conversations found.</p>;
  }

  return (
    <div className="space-y-3 p-4">
      {conversations.map((chat) => (
        <div
          key={chat.id}
          className="border p-3 rounded shadow-sm bg-white"
        >
          <p className="font-bold">{chat.prompt}</p>
          <p>{chat.response}</p>
          <p className="text-sm text-gray-500">
            Category: {chat.category} | Time: {new Date(chat.timestamp).toLocaleString()}
          </p>
          <button
            onClick={() => onDelete(chat.id)}
            className="bg-red-500 text-white px-3 py-1 rounded mt-2"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
};

export default ChatList;

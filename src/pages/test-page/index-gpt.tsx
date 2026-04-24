import { useEffect, useRef, useState } from "react";

export default function ChatPage() {
  const [messages, setMessages] = useState<string[]>([
    "Hey 👋",
    "This is a clean chat UI",
    "Feels like mobile right?",
  ]);
  const [input, setInput] = useState("");

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, input]);
    setInput("");
  };

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex h-dvh flex-col bg-gray-50">
      {/* Header */}
      <div className="border-b bg-white p-4 font-semibold">Chat</div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.map((msg, i) => (
          <div key={i} className="max-w-[75%] rounded-xl bg-white px-4 py-2 shadow">
            {msg}
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="sticky bottom-0 border-t bg-white p-3">
        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-full border px-4 py-2 outline-none"
          />

          <button onClick={sendMessage} className="rounded-full bg-black px-4 py-2 text-white">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

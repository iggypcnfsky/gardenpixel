"use client";

import React, { useRef, useState } from "react";
import FloatingPanel from "./FloatingPanel";
import { MessageSquare } from "lucide-react";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export default function ChatDock() {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: "m0",
    role: "assistant",
    content: "Hi! I’m your GardenPixel assistant. Ask me about companion plants or design tips.",
  }]);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  function handleSend() {
    const text = input.trim();
    if (!text) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
  }

  return (
    <FloatingPanel
      title="Assistant"
      icon={<MessageSquare size={16} />}
      initial={{
        x: typeof window !== "undefined" ? Math.max(24, Math.floor((window.innerWidth - 560) / 2)) : 24,
        y: typeof window !== "undefined" ? window.innerHeight - 260 : 500,
        width: 560,
        height: 220,
      }}
      minSize={{ width: 360, height: 160 }}
      contentClassName="p-3 space-y-2"
    >
      <div className="max-h-full overflow-auto space-y-2">
        {messages.map((m) => (
          <div key={m.id} className={m.role === "assistant" ? "text-sm opacity-80" : "text-sm"}>
            <span className="font-medium mr-1">{m.role === "assistant" ? "AI:" : "You:"}</span>
            <span>{m.content}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 pt-2 border-t">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="Ask about companion plants, layout ideas, etc."
          className="flex-1 bg-transparent outline-none px-3 py-2 rounded-md border"
        />
        <button
          onClick={handleSend}
          className="rounded-md border px-3 py-1.5 text-sm hover:bg-foreground/5"
        >
          Send
        </button>
      </div>
    </FloatingPanel>
  );
}



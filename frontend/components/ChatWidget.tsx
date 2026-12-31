"use client";

import { useState, type FormEvent } from "react";
import { api } from "../lib/api";

type Message = { from: "user" | "bot"; text: string };

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Halo! Tanyakan apa saja tentang task." },
  ]);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    setMessages((m) => [...m, { from: "user", text }]);
    setInput("");
    setLoading(true);
    let reply: string;
    try {
      reply = (await api("/chat", { method: "POST", body: JSON.stringify({ message: text }) })).reply;
    } catch (err) {
      reply = (err as Error).message;
    }
    setMessages((m) => [...m, { from: "bot", text: reply }]);
    setLoading(false);
  }

  return (
    <div className="fixed bottom-5 right-5 z-20 flex flex-col items-end gap-3">
      {open && (
        <div className="flex h-96 w-80 flex-col rounded-2xl border border-neutral-200 bg-white p-3 shadow-2xl">
          <p className="mb-2 font-bold">MoonTask Assistant</p>
          <div className="flex-1 space-y-2 overflow-y-auto">
            {messages.map((m, i) => (
              <p key={i} className={`whitespace-pre-wrap rounded-xl p-2 text-sm ${m.from === "user" ? "ml-8 bg-[#1563ff] text-white" : "mr-8 bg-neutral-100"}`}>
                {m.text}
              </p>
            ))}
            {loading && <p className="text-xs text-neutral-400">Sedang menjawab...</p>}
          </div>
          <form onSubmit={send} className="mt-2 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} placeholder="Tulis pertanyaan"
              className="min-w-0 flex-1 rounded-full border border-neutral-200 px-3 py-2 text-sm" />
            <button disabled={loading} className="rounded-full bg-[#1563ff] px-4 text-sm font-bold text-white disabled:opacity-50">Kirim</button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(!open)} className="rounded-full bg-[#1563ff] px-5 py-3 text-sm font-bold text-white shadow-lg">
        {open ? "Tutup" : "Tanya AI"}
      </button>
    </div>
  );
}
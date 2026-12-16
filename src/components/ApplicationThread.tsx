"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Message } from "@/types/database";

interface ApplicationThreadProps {
  applicationId: string;
  currentUserId: string;
}

export function ApplicationThread({
  applicationId,
  currentUserId,
}: ApplicationThreadProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function loadMessages() {
    const supabase = createClient();
    const { data } = await supabase
      .from("messages")
      .select("*, sender:profiles(full_name)")
      .eq("application_id", applicationId)
      .order("created_at", { ascending: true });
    if (data) setMessages(data as Message[]);
  }

  useEffect(() => {
    loadMessages();
  }, [applicationId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    const supabase = createClient();
    await supabase.from("messages").insert({
      application_id: applicationId,
      sender_id: currentUserId,
      content: text.trim(),
    });
    setText("");
    setSending(false);
    await loadMessages();
  }

  return (
    <div className="mt-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
      <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p className="text-xs text-slate-400">No messages yet. Start the conversation below.</p>
        ) : (
          messages.map((m) => {
            const isMe = m.sender_id === currentUserId;
            return (
              <div
                key={m.id}
                className={`flex flex-col ${
                  isMe ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-1.5 text-xs ${
                    isMe
                      ? "bg-[#065f46] text-white"
                      : "bg-white border border-stone-200 text-slate-800"
                  }`}
                >
                  <div className="text-[10px] opacity-75 mb-0.5">
                    {isMe ? "You" : m.sender?.full_name || "Counterparty"}
                  </div>
                  {m.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={handleSend} className="mt-2.5 flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message or counter-offer..."
          className="flex-1 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs focus:border-[#065f46] focus:outline-none"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="inline-flex items-center gap-1 rounded-lg bg-[#065f46] px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-50 cursor-pointer"
        >
          <Send className="h-3 w-3" />
          Send
        </button>
      </form>
    </div>
  );
}

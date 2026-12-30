import { useState, type FormEvent } from "react";
import { Info, Send, Trash2 } from "lucide-react";
import {
  getAssistantAnswerKey,
  type AssistantAnswerKey,
} from "../lib/assistant";
import type { Translations } from "../i18n/translations";

interface FarmingAssistantPageProps {
  t: Translations;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text?: string;
  answerKey?: AssistantAnswerKey | "welcome";
}

export function FarmingAssistantPage({ t }: FarmingAssistantPageProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "initial-welcome",
      role: "assistant",
      answerKey: "welcome",
    },
  ]);
  const [input, setInput] = useState("");

  function sendMessage(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;

    const answerKey = getAssistantAnswerKey(trimmed);
    const nowId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setMessages((prev) => [
      ...prev,
      { id: `${nowId}-u`, role: "user", text: trimmed },
      { id: `${nowId}-a`, role: "assistant", answerKey },
    ]);
    setInput("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  function resolveMessageText(msg: ChatMessage): string {
    if (msg.role === "user") return msg.text || "";
    if (msg.answerKey === "welcome") return t.assistant.welcomeMessage;
    if (msg.answerKey) return t.assistant.answers[msg.answerKey];
    return msg.text || "";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-[#174d2b]">
            {t.assistant.title}
          </h2>
          <p className="text-sm text-[#546b5c]">{t.assistant.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setMessages([])}
          className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border border-[#d1e1d4] bg-white hover:bg-[#f2f8f3] text-sm font-medium text-[#355240] cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>{t.assistant.clearChat}</span>
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-[#eef6f0] border border-[#cfe2d4] px-4 py-3 text-sm text-[#2a4a36]">
        <Info className="w-5 h-5 text-[#176236] shrink-0 mt-0.5" aria-hidden="true" />
        <p>{t.assistant.offlineNote}</p>
      </div>

      {/* Chat Panel */}
      <div className="bg-white border border-[#dce9df] rounded-2xl flex flex-col min-h-[420px] max-h-[600px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.length === 0 ? (
            <p className="text-sm text-[#617869] text-center py-12">
              {t.assistant.emptyState}
            </p>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isUser
                        ? "bg-[#176236] text-white"
                        : "bg-[#eef6f0] text-[#1c3826] border border-[#dce9df]"
                    }`}
                  >
                    {resolveMessageText(msg)}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quick prompts */}
        <div className="px-4 py-2.5 border-t border-[#ebf2ed] flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#607769]">
            {t.assistant.quickPromptsLabel}
          </span>
          {t.assistant.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="text-xs px-2.5 py-1 rounded-md bg-[#f2f8f3] hover:bg-[#e1f1e5] text-[#175731] font-medium transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-4 border-t border-[#e5efe7] flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistant.placeholder}
            aria-label={t.assistant.placeholder}
            className="flex-1 h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-sm text-[#14231a] placeholder:text-[#788f80]"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="inline-flex items-center gap-1.5 px-4 h-11 rounded-lg bg-[#176236] hover:bg-[#124d2b] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">{t.assistant.sendButton}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

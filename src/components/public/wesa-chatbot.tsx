"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  MessageSquareText,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm the WESA Assistant. Ask me anything about our Study Abroad counseling, University Admissions, Tourist / Visitor Visas, supported countries, courses, or office contact details.",
};

const STARTER_QUESTIONS = [
  "What services do you offer?",
  "Countries & visa options",
  "Popular course streams",
  "Contact details & address",
] as const;

export function WesaChatbot() {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(0);

  function createMessageId(prefix: string): string {
    nextIdRef.current += 1;
    return `${prefix}-${nextIdRef.current}`;
  }

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [isOpen, messages, isSending]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: createMessageId("user"),
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setIsSending(true);

    try {
      const apiPayloadMessages = nextHistory
        .filter((msg) => msg.id !== "welcome")
        .slice(-10)
        .map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

      const { data } = await apiRequest<{ reply: string }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({ messages: apiPayloadMessages }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("assistant"),
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      const fallbackText =
        error instanceof Error
          ? error.message
          : "Unable to connect right now. Please contact us at +91 9946135007 or connect@wesainternational.com.";

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId("error"),
          role: "assistant",
          content: fallbackText,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function handleReset() {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
  }

  return (
    <>
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 16, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.96 }
            }
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="WESA Assistant Chatbot"
            className="fixed right-4 bottom-21 z-[60] flex h-[min(520px,calc(100svh-6.75rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-[#DCE5F2] bg-white shadow-[0_24px_60px_-12px_rgba(11,30,74,0.28)] sm:right-6 sm:bottom-23 sm:w-[390px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#0043A7] to-[#002B70] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                  <Bot className="h-5 w-5 text-white" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-extrabold tracking-tight text-white">
                    WESA Assistant
                  </p>
                  <p className="text-[11px] font-medium text-blue-100">
                    Study Abroad &amp; Tourist Visa Guide
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Clear conversation"
                  aria-label="Clear conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-blue-100 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-blue-100 transition-colors hover:bg-white/15 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC]/70 p-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex",
                      isUser ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap sm:text-[13px]",
                        isUser
                          ? "rounded-br-sm bg-[#0043A7] font-medium text-white shadow-xs"
                          : "rounded-bl-sm border border-[#DCE5F2] bg-white font-medium text-[#0B1E4A] shadow-2xs"
                      )}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}

              {/* Starter Question Chips */}
              {messages.length === 1 && !isSending ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STARTER_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-full border border-[#0043A7]/25 bg-white px-3 py-1.5 text-[11px] font-bold text-[#0043A7] shadow-2xs transition-colors hover:border-[#0043A7] hover:bg-[#0043A7] hover:text-white cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              ) : null}

              {/* Typing Indicator */}
              {isSending ? (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#DCE5F2] bg-white px-4 py-3 shadow-2xs">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#0043A7] [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#0043A7] [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#0043A7]" />
                  </div>
                </div>
              ) : null}

              <div ref={messagesEndRef} />
            </div>

            {/* Footer CTA + Input Form */}
            <div className="border-t border-[#E2E8F0] bg-white p-3">
              <div className="mb-2 flex items-center justify-between px-1 text-[11px]">
                <span className="font-medium text-[#64748B]">
                  Ready to apply?
                </span>
                <Link
                  href="/#contact"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1 font-bold text-[#0043A7] hover:text-[#002B70]"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={1000}
                  placeholder="Ask about services, visas, or contact..."
                  disabled={isSending}
                  className="h-10 flex-1 rounded-full border border-[#DCE5F2] bg-[#F8FAFC] px-4 text-xs font-medium text-[#0B1E4A] placeholder:text-[#64748B] focus:border-[#0043A7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0043A7]/15 sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={isSending || !input.trim()}
                  aria-label="Send message"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0043A7] text-white shadow-xs transition-colors hover:bg-[#002B70] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Floating Chatbot Launcher Button */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close WESA Assistant" : "Open WESA Assistant"}
        aria-expanded={isOpen}
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, delay: 0.2 }}
        whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
        className="fixed right-5 bottom-5 z-50 inline-flex h-13 items-center gap-2 rounded-full bg-gradient-to-r from-[#0043A7] to-[#1D4ED8] px-4 text-white shadow-[0_12px_28px_-4px_rgba(0,67,167,0.55)] ring-2 ring-white transition-colors hover:from-[#002B70] hover:to-[#0043A7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0043A7] focus-visible:ring-offset-2 sm:right-6 sm:bottom-6 sm:h-14 sm:px-5 cursor-pointer"
      >
        {isOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageSquareText className="h-5 w-5" aria-hidden="true" />
        )}
        <span className="text-xs font-extrabold tracking-wide sm:text-sm">
          {isOpen ? "Close" : "Ask WESA"}
        </span>
      </motion.button>
    </>
  );
}

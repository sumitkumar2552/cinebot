"use client";

import ReactMarkdown from "react-markdown";

import { useState, useRef, useEffect } from "react";
import { Send, Film, Popcorn, Clapperboard } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Best Christopher Nolan films ranked?",
  "Recommend a mind-bending thriller",
  "What makes Parasite so special?",
  "Hidden gems from world cinema",
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text?: string) => {
    const content = text || input.trim();
    if (!content || loading) return;

    const newMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      setMessages([...newMessages, { role: "assistant", content: data.message }]);
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Projector jammed! Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-[#e8e0d0] flex flex-col" style={{ fontFamily: "'Playfair Display', serif" }}>
      {/* Film grain overlay */}
      <div className="grain-overlay" />

      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-[#ffffff0f] backdrop-blur-sm sticky top-0 z-10 bg-[#0a0a0aCC]">
        <button
          onClick={() => { setMessages([]); setInput(""); }}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity duration-200 cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-[#e8c84a] flex items-center justify-center shadow-[0_0_18px_#e8c84a66]">
            <Clapperboard size={18} className="text-black" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-widest text-[#e8c84a] uppercase" style={{ letterSpacing: "0.25em" }}>
              CineBot
            </h1>
            <p className="text-[10px] text-[#ffffff44] tracking-widest uppercase">Your cinephile companion</p>
          </div>
        </button>

        <div className="flex items-center gap-2 text-[#ffffff33] text-xs tracking-widest uppercase">
          <Film size={13} />
          <span>Est. 1895</span>
        </div>
      </header>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-3xl w-full mx-auto flex flex-col">
        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-16 animate-fadeIn">
            {/* Hero */}
            <div className="mb-6 relative">
              <div className="w-24 h-24 rounded-full bg-[#1a1a1a] border border-[#ffffff11] flex items-center justify-center shadow-[0_0_40px_#e8c84a22]">
                <Popcorn size={40} className="text-[#e8c84a]" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#e8c84a] animate-ping opacity-60" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-3 text-white leading-tight">
              Lights. Camera.<br />
              <span className="text-[#e8c84a]">Ask anything.</span>
            </h2>
            <p className="text-[#ffffff55] text-sm max-w-md leading-relaxed mb-10">
              From Kubrick to Kurosawa, cult classics to box office hits — your encyclopedic movie companion is ready.
            </p>

            {/* Suggestion chips */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="suggestion-chip text-left text-sm px-4 py-3 rounded-xl border border-[#ffffff11] bg-[#141414] hover:border-[#e8c84a55] hover:bg-[#1c1a12] text-[#ffffff88] hover:text-[#e8e0d0] transition-all duration-200"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-3 animate-slideUp ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold
                    ${msg.role === "user"
                      ? "bg-[#e8c84a] text-black"
                      : "bg-[#1e1e1e] border border-[#ffffff11] text-[#e8c84a]"
                    }`}
                >
                  {msg.role === "user" ? "U" : <Film size={14} />}
                </div>

                {/* Bubble */}
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed
                    ${msg.role === "user"
                      ? "bg-[#e8c84a] text-black rounded-tr-sm font-medium"
                      : "bg-[#141414] border border-[#ffffff0a] text-[#e8e0d0] rounded-tl-sm prose-cinema"
                    }`}
                  style={{ fontFamily: msg.role === "assistant" ? "'Lora', serif" : "inherit" }}
                >
                  {(msg.content === "Projector jammed! Try again." || msg.content === "Reel error! Try again.") ? (
                    <div className="flex items-center gap-2 text-[#ff6b6b]">
                      <span>🎞️</span>
                      <span>Projector jammed! Try again.</span>
                    </div>
                  ) : (
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  )}
                </div>
              </div>
            ))}



            {/* Loading state */}
            {loading && (
              <div className="flex gap-3 animate-slideUp">
                <div className="w-8 h-8 rounded-full bg-[#1e1e1e] border border-[#ffffff11] flex items-center justify-center text-[#e8c84a]">
                  <Film size={14} />
                </div>
                <div className="bg-[#141414] border border-[#ffffff0a] rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#e8c84a] animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-[#e8c84a] animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-[#e8c84a] animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span className="text-xs text-[#ffffff33] italic">Rolling film...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="sticky bottom-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0aee] to-transparent pt-4 pb-6 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-3 bg-[#141414] border border-[#ffffff11] rounded-2xl px-4 py-3 focus-within:border-[#e8c84a44] transition-colors duration-200 shadow-[0_0_30px_#00000088]">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about any film, director, genre..."
              className="flex-1 bg-transparent resize-none outline-none text-sm text-[#e8e0d0] placeholder:text-[#ffffff33] max-h-32 leading-relaxed"
              style={{ fontFamily: "'Lora', serif" }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl bg-[#e8c84a] flex items-center justify-center flex-shrink-0 disabled:opacity-30 hover:bg-[#f0d060] transition-all duration-150 hover:scale-105 active:scale-95"
            >
              <Send size={15} className="text-black" />
            </button>
          </div>
          <p className="text-center text-[10px] text-[#ffffff22] mt-2 tracking-widest uppercase">
            CineBot may misquote box office numbers. Verify important facts.
          </p>
        </div>
      </div>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Lora:ital,wght@0,400;0,500;1,400&display=swap');

        * { box-sizing: border-box; }
        body { margin: 0; background: #0a0a0a; }

        .grain-overlay {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 100;
          opacity: 0.035;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          background-repeat: repeat;
          background-size: 128px;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate-fadeIn { animation: fadeIn 0.5s ease forwards; }
        .animate-slideUp { animation: slideUp 0.3s ease forwards; }

        textarea { scrollbar-width: none; }
        textarea::-webkit-scrollbar { display: none; }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #ffffff11; border-radius: 2px; }
      `}</style>
    </main>
  );
}

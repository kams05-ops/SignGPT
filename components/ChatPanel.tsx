"use client";
import { useState, useRef, forwardRef, useImperativeHandle, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface Props {
  onAIResponse: (text: string) => void;
}

const ChatPanel = forwardRef<{ sendMessage: (t: string) => void }, Props>(
  ({ onAIResponse }, ref) => {
    const [messages, setMessages] = useState<Message[]>([
      {
        role: "assistant",
        content: "Hello! I am ready to help. Start signing or type below.",
      },
    ]);
    const [loading, setLoading] = useState(false);
    const [typedInput, setTypedInput] = useState("");
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async (text: string) => {
      if (!text.trim()) return;

      const userMsg: Message = { role: "user", content: text };
      const newMessages = [...messages, userMsg];
      setMessages(newMessages);
      setLoading(true);
      setMessages([...newMessages, { role: "assistant", content: "" }]);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: text,
            history: messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
        });

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let aiText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          aiText += decoder.decode(value);
          setMessages([
            ...newMessages,
            { role: "assistant", content: aiText },
          ]);
          bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }

        onAIResponse(aiText);
      } catch (err) {
        setMessages([
          ...newMessages,
          {
            role: "assistant",
            content: "Sorry, something went wrong. Please try again.",
          },
        ]);
      } finally {
        setLoading(false);
      }
    };

    useImperativeHandle(ref, () => ({ sendMessage }));

    const handleTypedSend = () => {
      if (!typedInput.trim()) return;
      sendMessage(typedInput);
      setTypedInput("");
    };

    return (
      <div className="flex flex-col h-full bg-[#141414]">

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-2 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* Avatar chip for assistant */}
              {msg.role === "assistant" && (
                <div className="w-6 h-6 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center shrink-0 mt-1">
                  <span className="text-[9px] font-bold text-blue-400">A</span>
                </div>
              )}

              <div
                className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : "bg-[#1e1e1e] text-white/80 rounded-bl-sm border border-white/[0.06]"
                }`}
              >
                {msg.content || (
                  <span className="flex items-center gap-1.5 text-white/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-white/30 animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </span>
                )}
              </div>

              {/* Avatar chip for user */}
              {msg.role === "user" && (
                <div className="w-6 h-6 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0 mt-1">
                  <span className="text-[9px] font-bold text-purple-400">U</span>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <p className="text-[11px] text-white/20 text-center animate-pulse">
              Aria is signing the reply...
            </p>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input bar */}
        <div className="shrink-0 p-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-2 bg-[#1e1e1e] rounded-xl px-4 py-2.5 border border-white/[0.06] focus-within:border-white/20 transition-colors">
            <input
              type="text"
              value={typedInput}
              onChange={(e) => setTypedInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleTypedSend()}
              placeholder="Type a message or sign to send..."
              className="flex-1 bg-transparent text-sm text-white outline-none placeholder-white/20 caret-white"
            />
            <button
              onClick={handleTypedSend}
              disabled={!typedInput.trim()}
              className="shrink-0 w-8 h-8 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
          <p className="text-[10px] text-white/15 text-center mt-2">
            Press Enter to send · or use sign detection above
          </p>
        </div>
      </div>
    );
  }
);

ChatPanel.displayName = "ChatPanel";
export default ChatPanel;
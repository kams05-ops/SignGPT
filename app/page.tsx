"use client";
import { useState, useRef } from "react";
import WebcamCapture from "@/components/WebcamCapture";
import GestureRecognizer from "@/components/GestureRecognizer";
import ChatPanel from "@/components/ChatPanel";
import AvatarPlayer from "@/components/AvatarPlayer";

export default function Home() {
  const [landmarks, setLandmarks] = useState<any>(null);
  const [aiResponse, setAiResponse] = useState("");
  const [activeTab, setActiveTab] = useState<"visual" | "chat">("visual");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const chatRef = useRef<{ sendMessage: (t: string) => void }>(null);

  return (
    <div className="flex h-screen bg-[#0f0f0f] text-white overflow-hidden">

      {/* LEFT SIDEBAR */}
      <div className={`
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0
        fixed lg:relative z-40
        w-56 h-full shrink-0 bg-[#141414]
        border-r border-white/[0.06]
        flex flex-col
        transition-transform duration-300
      `}>
        <div className="p-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-green-500/20 border border-green-500/30 flex items-center justify-center font-bold text-green-400 text-sm">
              S
            </div>
            <div>
              <p className="text-sm font-semibold">SignChat ISL</p>
              <p className="text-[11px] text-white/30">Indian Sign Language AI</p>
            </div>
          </div>
        </div>

        <div className="p-3">
          <button className="w-full flex items-center gap-2 text-sm text-white/50 hover:text-white hover:bg-white/[0.06] px-3 py-2.5 rounded-xl transition-colors border border-white/[0.06]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            New conversation
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          <p className="text-[10px] text-white/20 uppercase tracking-wider px-2 py-2">Today</p>
          {["Hello, how are you?", "Water please", "Thank you", "Help me please"].map((item, i) => (
            <button key={i} className="w-full text-left text-xs text-white/40 hover:text-white/80 hover:bg-white/[0.06] px-3 py-2.5 rounded-lg transition-colors truncate">
              {item}
            </button>
          ))}
        </div>

        <div className="p-3 border-t border-white/[0.06]">
          <div className="flex items-center gap-2 px-2">
            <div className="w-7 h-7 rounded-full bg-purple-500/30 flex items-center justify-center text-[11px] font-bold text-purple-300">U</div>
            <span className="text-xs text-white/40">User</span>
            <div className="ml-auto flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
              <span className="text-[10px] text-green-500/60">online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* MAIN CONTENT */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">

        {/* Top navbar */}
        <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-3 shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-white/40 hover:text-white p-1.5 rounded-lg hover:bg-white/[0.06] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>

          <span className="text-sm font-medium text-white/60">SignChat ISL</span>

          {/* Mobile tabs */}
          <div className="flex lg:hidden ml-auto bg-white/[0.06] rounded-xl p-1 gap-1">
            <button
              onClick={() => setActiveTab("visual")}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${activeTab === "visual" ? "bg-white/10 text-white" : "text-white/40"}`}
            >
              Sign
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${activeTab === "chat" ? "bg-white/10 text-white" : "text-white/40"}`}
            >
              Chat
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 ml-auto">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[11px] text-white/25">Groq · LLaMA 3.3</span>
          </div>
        </div>

        {/* BODY */}
        <div className="flex flex-1 overflow-hidden">

          {/* MIDDLE — Visual feed */}
          <div className={`
            ${activeTab === "visual" ? "flex" : "hidden"}
            lg:flex
            flex-col flex-1 border-r border-white/[0.06] overflow-hidden min-w-0
          `}>
            <div className="px-4 py-2.5 border-b border-white/[0.06] shrink-0">
              <span className="text-[11px] text-white/30 uppercase tracking-wider">
                Visual feed
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">

              {/* Webcam */}
              <div className="bg-[#141414] rounded-2xl border border-white/[0.06] overflow-hidden shrink-0">
                <div className="px-3 py-2 border-b border-white/[0.06] flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[11px] text-white/40 uppercase tracking-wider">
                    Your signing
                  </span>
                </div>
                <div className="w-full" style={{ height: "260px" }}>
                  <WebcamCapture onLandmarks={setLandmarks} />
                </div>
              </div>

              {/* Avatar */}
              <div className="bg-[#141414] rounded-2xl border border-white/[0.06] overflow-hidden shrink-0">
                <div className="px-3 py-2 border-b border-white/[0.06] flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  <span className="text-[11px] text-white/40 uppercase tracking-wider">
                    Aria · ISL avatar
                  </span>
                </div>
                <div className="w-full" style={{ height: "420px" }}>
                  <AvatarPlayer text={aiResponse} />
                </div>
              </div>

              {/* Sign detector — MOBILE ONLY (shown in visual tab) */}
              <div className="lg:hidden bg-[#141414] rounded-2xl border border-white/[0.06] overflow-hidden shrink-0">
                <div className="px-3 py-2 border-b border-white/[0.06] flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-400"></div>
                  <span className="text-[11px] text-white/40 uppercase tracking-wider">
                    Sign detection
                  </span>
                </div>
                <GestureRecognizer
                  landmarks={landmarks}
                  onSentenceReady={(text) => chatRef.current?.sendMessage(text)}
                />
              </div>

            </div>
          </div>

          {/* RIGHT — Chat panel */}
          <div className={`
            ${activeTab === "chat" ? "flex" : "hidden"}
            lg:flex
            flex-col flex-1 overflow-hidden min-w-0
          `}>
            <div className="px-4 py-2.5 border-b border-white/[0.06] shrink-0">
              <span className="text-[11px] text-white/30 uppercase tracking-wider">
                Chat
              </span>
            </div>

            {/* Chat messages */}
            <div className="flex-1 overflow-hidden flex flex-col">
              <ChatPanel
                ref={chatRef}
                onAIResponse={setAiResponse}
              />
            </div>

            {/* Sign detector — DESKTOP ONLY (shown in chat panel) */}
            <div className="hidden lg:block shrink-0 border-t border-white/[0.06]">
              <GestureRecognizer
                landmarks={landmarks}
                onSentenceReady={(text) => chatRef.current?.sendMessage(text)}
              />
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
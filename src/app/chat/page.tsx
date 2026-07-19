"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { 
  MessageSquare,
  Send,
  User,
  ArrowLeft,
  MapPin
} from "lucide-react";
import Navigation from "@/components/Navigation";

interface Message {
  id: string;
  sender: "user" | "neighbor";
  text: string;
  time: string;
  timestamp?: number;
}

const PARTNERS_META: Record<string, { distance: string; item: string; avatarBg: string }> = {
  "陳先生": { distance: "150m", item: "衝擊電鑽", avatarBg: "bg-amber-100 text-amber-700" },
  "林媽媽": { distance: "300m", item: "恐龍立體繪本", avatarBg: "bg-emerald-100 text-emerald-700" },
  "王同學": { distance: "450m", item: "公路單車", avatarBg: "bg-blue-100 text-blue-700" },
  "吳先生": { distance: "200m", item: "單人沙發", avatarBg: "bg-purple-100 text-purple-700" }
};

export default function ChatScreen() {
  const [activePartner, setActivePartner] = useState<string | null>(null);
  const [chatHistories, setChatHistories] = useState<Record<string, Message[]>>({});
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Initialize and load persistent chats from LocalStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("greencycle_passport_chats");
      let currentChats = stored ? JSON.parse(stored) : {};
      setChatHistories(currentChats);
    }
  }, []);

  // Listen to URL search parameter changes dynamically to support jumping even if already on the page
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleUrlChange = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const partnerParam = urlParams.get("partner");
        if (partnerParam) {
          // Dynamically register missing neighbors in the lookup
          if (!PARTNERS_META[partnerParam]) {
            PARTNERS_META[partnerParam] = {
              distance: "社區鄰里",
              item: "共享討論",
              avatarBg: "bg-emerald-50 text-[#3D694F]"
            };
          }

          const stored = localStorage.getItem("greencycle_passport_chats");
          let currentChats = stored ? JSON.parse(stored) : {};

          // If conversation doesn't exist, initialize a new thread (blank/empty as requested)
          if (!currentChats[partnerParam]) {
            currentChats[partnerParam] = [];
            localStorage.setItem("greencycle_passport_chats", JSON.stringify(currentChats));
            setChatHistories(currentChats);
          }
          setActivePartner(partnerParam);
          
          // Clear query param from URL so URL remains clean
          const newUrl = window.location.pathname;
          window.history.replaceState({}, "", newUrl);
        }
      };
      
      handleUrlChange();
      window.addEventListener("popstate", handleUrlChange);
      const interval = setInterval(handleUrlChange, 200);

      return () => {
        window.removeEventListener("popstate", handleUrlChange);
        clearInterval(interval);
      };
    }
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [activePartner, chatHistories]);

  const saveChats = (newHistories: Record<string, Message[]>) => {
    setChatHistories(newHistories);
    localStorage.setItem("greencycle_passport_chats", JSON.stringify(newHistories));
  };

  // Send Message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activePartner) return;

    const timeString = new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" });
    const newMsg: Message = {
      id: Math.random().toString(36).substring(2),
      sender: "user",
      text: chatInput.trim(),
      time: timeString,
      timestamp: Date.now()
    };

    const updated = {
      ...chatHistories,
      [activePartner]: [...(chatHistories[activePartner] || []), newMsg]
    };
    saveChats(updated);
    setChatInput("");

    // Simulated reply after 1.5 seconds
    const partner = activePartner;
    setTimeout(() => {
      let replyText = "好的，那我們再保持聯絡！";
      if (partner === "陳先生") {
        replyText = "太感謝您了！出發前我會再發私訊跟您確認，祝您今天愉快！";
      } else if (partner === "林媽媽") {
        replyText = "沒問題，我先把書籍包裝好，明天晚上等您聯絡囉！";
      } else if (partner === "王同學") {
        replyText = "太棒了！非常感謝您的慷慨出借，我騎完一定會清潔乾淨並歸還的！";
      }

      const autoMsg: Message = {
        id: Math.random().toString(36).substring(2),
        sender: "neighbor",
        text: replyText,
        time: new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }),
        timestamp: Date.now()
      };

      const currentStored = localStorage.getItem("greencycle_passport_chats");
      const currentHistories = currentStored ? JSON.parse(currentStored) : updated;
      const finalUpdated = {
        ...currentHistories,
        [partner]: [...(currentHistories[partner] || []), autoMsg]
      };
      saveChats(finalUpdated);
    }, 1500);
  };

  // Filter and sort active partners by latest message time descending
  const activePartners = Object.keys(PARTNERS_META)
    .filter(name => (chatHistories[name] || []).length > 0 || name === activePartner)
    .sort((a, b) => {
      const lenA = (chatHistories[a] || []).length;
      const lenB = (chatHistories[b] || []).length;
      
      // If a chat is selected and has no messages, place it at the very top
      if (a === activePartner && lenA === 0) return -1;
      if (b === activePartner && lenB === 0) return 1;

      const historyA = chatHistories[a] || [];
      const historyB = chatHistories[b] || [];
      
      const lastMsgA = historyA[historyA.length - 1];
      const lastMsgB = historyB[historyB.length - 1];

      const timeA = lastMsgA?.timestamp || 0;
      const timeB = lastMsgB?.timestamp || 0;

      return timeB - timeA;
    });

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      {/* Navigation */}
      <Navigation>
        <Link 
          href="/sharing" 
          className="py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
        >
          <span>返回共享牆</span>
        </Link>
      </Navigation>

      {/* Mobile Top Header */}
      <header className="md:hidden border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="px-4 py-3.5 flex items-center gap-3">
          {activePartner && (
            <button 
              onClick={() => setActivePartner(null)} 
              className="p-1 rounded-lg bg-stone-100 border border-stone-200 text-stone-650 mr-1"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <span className="font-bold text-sm text-stone-855">
            {activePartner ? `與 ${activePartner} 的私訊` : "聊聊信箱"}
          </span>
        </div>
      </header>

      {/* Outer Wrapper Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24 lg:pb-8 flex-1 flex flex-col h-[calc(100vh-140px)]">
        
        {/* Split panel layout */}
        <div className="bg-white border border-stone-200/80 rounded-3xl overflow-hidden shadow-sm flex-1 flex h-full">
          
          {/* Left panel: Conversation List */}
          <div className={`w-full md:w-4/12 border-r border-stone-150 flex flex-col ${
            activePartner ? "hidden md:flex" : "flex"
          }`}>
            <div className="p-4 bg-stone-50 border-b border-stone-150 flex items-center gap-2">
              <MessageSquare className="w-4.5 h-4.5 text-[#3D694F]" />
              <h3 className="text-xs font-bold text-stone-700 uppercase tracking-wider">鄰里對話清單</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
              {activePartners.length > 0 ? (
                activePartners.map((name) => {
                  const meta = PARTNERS_META[name];
                  const history = chatHistories[name] || [];
                  const lastMsg = history[history.length - 1];

                  return (
                    <button
                      key={name}
                      onClick={() => setActivePartner(name)}
                      className={`w-full p-4 flex items-start gap-3 text-left transition-all ${
                        activePartner === name 
                          ? "bg-[#EAF2EC]/40 border-l-4 border-l-[#3D694F]" 
                          : "hover:bg-stone-50 border-l-4 border-l-transparent"
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-full ${meta.avatarBg} flex items-center justify-center font-bold text-xs shadow-inner flex-shrink-0`}>
                        <User className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-baseline">
                          <span className="font-bold text-xs text-stone-850">{name}</span>
                          <span className="text-[8px] text-stone-400 font-mono">{lastMsg?.time || ""}</span>
                        </div>
                        <div className="text-[9.5px] text-[#3D694F] font-bold mt-0.5">
                          📍 距離 {meta.distance} · 關於 {meta.item}
                        </div>
                        <p className="text-[10px] text-stone-500 truncate mt-1">
                          {lastMsg ? lastMsg.text : "尚未開始對話"}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="text-center p-8 space-y-2 text-stone-400">
                  <MessageSquare className="w-8 h-8 mx-auto opacity-30" />
                  <div className="text-xs font-semibold">目前無聊天紀錄</div>
                  <p className="text-[10px] text-stone-400 leading-normal max-w-[200px] mx-auto">
                    您可以前往「社區共享」分頁，點選發文卡片底部的「私訊聯絡」與鄰居發起第一則對話！
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right panel: Active Chat Stream */}
          <div className={`w-full md:w-8/12 flex flex-col bg-[#FAF9F6] ${
            !activePartner ? "hidden md:flex items-center justify-center text-center p-8 bg-stone-50/50" : "flex"
          }`}>
            {activePartner ? (
              <>
                {/* Chat Header */}
                <div className="p-4 bg-white border-b border-stone-150 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setActivePartner(null)} 
                      className="p-1 rounded-lg bg-stone-50 border border-stone-200 text-stone-550 md:hidden"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>

                    <div className={`w-8 h-8 rounded-full ${PARTNERS_META[activePartner].avatarBg} flex items-center justify-center font-bold text-xs shadow-inner`}>
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-stone-855 text-xs">鄰居 {activePartner}</h4>
                      <span className="text-[9px] text-[#3D694F] font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        正在協商：{PARTNERS_META[activePartner].item} (距離 {PARTNERS_META[activePartner].distance})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Messages stream area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin animate-fade-in">
                  {chatHistories[activePartner]?.map((msg) => (
                    <div 
                      key={msg.id} 
                      className={`flex flex-col max-w-[80%] ${
                        msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                        msg.sender === "user" 
                          ? "bg-[#3D694F] text-white rounded-tr-none" 
                          : "bg-white border border-stone-200 text-stone-855 rounded-tl-none"
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[8px] text-stone-400 mt-1 font-mono">{msg.time}</span>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Footer Input Form */}
                <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-stone-150 flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder={`傳送訊息給 ${activePartner}...`}
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    className="flex-1 bg-stone-50 border border-stone-250 rounded-xl px-4 py-2.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F]"
                  />
                  <button
                    type="submit"
                    className="p-2.5 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl shadow-md transition-all flex items-center justify-center flex-shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#EAF2EC] text-[#3D694F] flex items-center justify-center mx-auto shadow-inner">
                  <MessageSquare className="w-7 h-7" />
                </div>
                <h4 className="font-bold text-stone-700 text-sm">歡迎來到社區聊聊信箱</h4>
                <p className="text-xs text-stone-400 max-w-xs mx-auto leading-relaxed">
                  點選左側對話以查看與鄰里的物資出借、贈送索取聊天紀錄。
                </p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

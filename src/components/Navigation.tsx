"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Layers, Plus, BarChart3, Leaf, Handshake, MessageSquare, Bell, X, Sparkles } from "lucide-react";
import React, { useState, useEffect } from "react";

function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  const loadNotifications = () => {
    const stored = localStorage.getItem("greencycle_passport_notifications");
    if (stored) {
      setNotifications(JSON.parse(stored));
    } else {
      setNotifications([]);
    }
  };

  useEffect(() => {
    loadNotifications();

    const handleStorageChange = () => {
      loadNotifications();
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("greencycle_notifications_updated", handleStorageChange);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("greencycle_notifications_updated", handleStorageChange);
    };
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    localStorage.setItem("greencycle_passport_notifications", JSON.stringify(updated));
  };

  const handleClearAll = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem("greencycle_passport_notifications", JSON.stringify(updated));
  };

  return (
    <div className="relative">
      {/* Bell Trigger Icon */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          loadNotifications();
        }}
        className="p-1.5 hover:bg-stone-100 rounded-xl relative transition-all border border-stone-200 shadow-sm flex items-center justify-center bg-white"
        title="系統通知"
      >
        <Bell className="w-4 h-4 text-stone-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white animate-pulse" />
        )}
      </button>

      {/* Popover list */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 bg-white border border-stone-200/90 rounded-2xl shadow-xl z-50 overflow-hidden animate-scale-up">
          <div className="p-3 bg-stone-50 border-b border-stone-150 flex items-center justify-between">
            <span className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-[#3D694F]" /> 通知中心 ({unreadCount})
            </span>
            {unreadCount > 0 && (
              <button 
                onClick={handleClearAll}
                className="text-[9px] font-extrabold text-stone-400 hover:text-stone-600 transition-colors uppercase tracking-wider"
              >
                全部標記已讀
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-stone-100">
            {notifications.length > 0 ? (
              notifications.map((n) => (
                <Link
                  key={n.id}
                  href={n.link}
                  onClick={() => {
                    handleMarkAsRead(n.id);
                    setIsOpen(false);
                  }}
                  className={`p-3 block hover:bg-stone-50/70 transition-all ${
                    !n.read ? "bg-[#EAF2EC]/30 border-l-2 border-l-[#3D694F]" : ""
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {n.type === "chat" ? (
                      <MessageSquare className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[#3D694F] mt-0.5 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline gap-1">
                        <span className={`text-[10.5px] truncate font-extrabold ${
                          !n.read ? "text-stone-850" : "text-stone-500"
                        }`}>{n.title}</span>
                        <span className="text-[8px] text-stone-450 font-mono flex-shrink-0">{n.time}</span>
                      </div>
                      <p className="text-[10px] text-stone-500 leading-normal mt-0.5 line-clamp-2 font-medium">
                        {n.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="text-center py-8 space-y-1 text-stone-400">
                <Bell className="w-6 h-6 mx-auto opacity-35" />
                <div className="text-[10px] font-bold">暫無新通知</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navigation({ 
  children 
}: { 
  children?: React.ReactNode 
}) {
  const pathname = usePathname();

  const navItems = [
    { label: "首頁", path: "/", icon: Home },
    { label: "資產庫", path: "/library", icon: Layers },
    { label: "新護照", path: "/register", icon: Plus },
    { label: "社區共享", path: "/sharing", icon: Handshake },
    { label: "聊聊", path: "/chat", icon: MessageSquare },
    { label: "減碳報告", path: "/report", icon: BarChart3 },
  ];

  return (
    <>
      {/* Desktop Header Navigation (md: sticky top) */}
      <header className="hidden md:block md:sticky md:top-0 md:z-40 border-b border-stone-200 bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#3D694F] flex items-center justify-center shadow-sm">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold text-stone-850">Green Cycle Passport</h1>
                <p className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">ESG 減碳管家</p>
              </div>
            </Link>

            {/* Nav Menu */}
            <nav className="flex items-center gap-1.5">
              {navItems.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? "bg-[#EAF2EC] text-[#3D694F]"
                        : "text-stone-500 hover:text-stone-800 hover:bg-stone-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Actions passed from page */}
          <div className="flex items-center gap-3">
            <NotificationCenter />
            {children}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Fixed Nav Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 border-t border-stone-200/80 md:hidden flex justify-around py-3 px-2 shadow-lg backdrop-blur-md">
        {navItems.map((item) => {
          // Exact matching for home, prefix matching for sub-routes (e.g. /passport matches /library)
          const isActive = item.path === "/" 
            ? pathname === "/" 
            : pathname.startsWith(item.path) || (item.path === "/library" && pathname.startsWith("/passport"));
            
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center gap-1 px-3 py-0.5 rounded-xl transition-all ${
                isActive
                  ? "text-[#3D694F] font-bold"
                  : "text-stone-400 hover:text-stone-600"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] font-bold tracking-wider">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

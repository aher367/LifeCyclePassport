"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Plus, 
  Database, 
  RotateCcw, 
  Sparkles, 
  Leaf, 
  Calendar, 
  ShoppingBag,
  Heart,
  Layers,
  ChevronRight,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  X,
  Handshake
} from "lucide-react";
import * as storage from "@/lib/storageHelper";
import Navigation from "@/components/Navigation";

export default function HomeDashboard() {
  const [itemCount, setItemCount] = useState(0);
  const [avgLifespan, setAvgLifespan] = useState("0");
  const [totalCarbonSaved, setTotalCarbonSaved] = useState(0);
  const [actionCount, setActionCount] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);



  const loadStats = () => {
    const items = storage.getItems();
    const allEvents = storage.getEvents();
    
    setItemCount(items.length);
    
    const avg = items.length > 0 
      ? (items.reduce((sum, item) => sum + item.estimatedLifespan, 0) / items.length).toFixed(1)
      : "0";
    setAvgLifespan(avg);

    setTotalCarbonSaved(allEvents.reduce((sum, ev) => sum + ev.carbonSavingContrib, 0));
    
    const cycling = allEvents.filter(
      ev => ev.eventType !== "入庫" && ev.eventType !== "保固"
    ).length;
    setActionCount(cycling);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleClearAll = () => {
    if (confirm("確定要清除所有本地履歷資料嗎？此動作將無法復原。")) {
      storage.clearAllData();
      loadStats();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("greencycle_notifications_updated"));
      }
      showToast("所有本地資料已重置清除", "info");
    }
  };

  const handleLoadMock = () => {
    storage.loadMockData();
    loadStats();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("greencycle_notifications_updated"));
    }
    showToast("成功載入展示測試資料！", "success");
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      {/* Navigation wrapper supplying desktop actions */}
      <Navigation>
        <button 
          onClick={handleLoadMock}
          className="py-1.5 px-3 rounded-xl bg-[#EAF2EC] border border-[#D0E2D5] hover:bg-[#DCECE0] text-[#2C4D38] transition-all text-xs font-bold flex items-center gap-1.5 shadow-sm"
          title="載入預設的吸塵器、沙發、單車資料"
        >
          <Database className="w-3.5 h-3.5" />
          <span>載入展示資料</span>
        </button>
        <button 
          onClick={handleClearAll}
          className="py-1.5 px-3 rounded-xl bg-[#FAF0F0] border border-red-200 hover:bg-[#FCE8E8] text-red-750 transition-all text-xs font-bold flex items-center gap-1.5 shadow-sm"
          title="清除本機儲存資料"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>資料重置</span>
        </button>
      </Navigation>

      {/* Mobile Top Header */}
      <header className="md:hidden border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#3D694F] flex items-center justify-center shadow-sm">
              <Leaf className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <span className="font-bold text-xs text-stone-850">Green Cycle Passport</span>
              <p className="text-[7px] text-stone-400 font-bold uppercase tracking-wider">家庭減碳履歷</p>
            </div>
          </div>
          <div className="flex gap-1.5">
            <button 
              onClick={handleLoadMock} 
              className="p-2 rounded-xl bg-[#EAF2EC] text-[#2C4D38] border border-[#D0E2D5] hover:bg-[#DCECE0] transition-colors"
              title="載入資料"
            >
              <Database className="w-4 h-4" />
            </button>
            <button 
              onClick={handleClearAll} 
              className="p-2 rounded-xl bg-[#FAF0F0] text-red-700 border border-red-200 hover:bg-[#FCE8E8] transition-colors"
              title="清除資料"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Outer Wrapper Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24 lg:pb-8 flex-1 space-y-8 animate-fade-in">
        
        {/* ESG Overview Widget Card */}
        <section className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold tracking-widest text-[#3D694F] uppercase flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> 家庭減碳量度儀表板
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100 flex flex-col justify-between">
              <span className="text-[11px] text-stone-450 font-bold uppercase">管理物品</span>
              <span className="text-2xl font-extrabold text-[#3D694F] mt-2">{itemCount} 件</span>
            </div>

            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100 flex flex-col justify-between">
              <span className="text-[11px] text-stone-455 text-stone-450 font-bold uppercase">平均預期壽命</span>
              <span className="text-2xl font-extrabold text-[#3D694F] mt-2">{avgLifespan} 年</span>
            </div>

            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100 flex flex-col justify-between">
              <span className="text-[11px] text-stone-450 font-bold uppercase">累計減碳量</span>
              <span className="text-2xl font-extrabold text-[#3D694F] mt-2">+{totalCarbonSaved} kg</span>
            </div>

            <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100 flex flex-col justify-between">
              <span className="text-[11px] text-stone-450 font-bold uppercase">循環行動次數</span>
              <span className="text-2xl font-extrabold text-[#3D694F] mt-2">{actionCount} 次</span>
            </div>
          </div>
        </section>

        {/* Feature Entry Cards (App-style Widgets) */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold tracking-widest text-stone-450 uppercase">
            模組功能選單
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Feature 1: Asset Library */}
            <Link 
              href="/library"
              className="group bg-white border border-stone-200/80 hover:border-[#3D694F] rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF2EC] text-[#3D694F] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Layers className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-800 flex items-center gap-1">
                    我的資產庫
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed mt-1">
                    列管家中所有 3C 家電、家具及交通工具的數位履歷。查看折舊、維護進度與當前健康狀態。
                  </p>
                </div>
              </div>
              <div className="text-[#3D694F] font-bold text-xs flex items-center gap-1.5 pt-2 group-hover:translate-x-0.5 transition-transform">
                <span>點擊進入資產庫</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </Link>

            {/* Feature 2: Register Passport */}
            <Link 
              href="/register"
              className="group bg-white border border-stone-200/80 hover:border-[#3D694F] rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF9E6] text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Plus className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-800 flex items-center gap-1">
                    啟動新護照
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed mt-1">
                    登記家中新物品。由 AI 自動分析、填補製造碳排放、壽命年限與保養建議。
                  </p>
                </div>
              </div>
              <div className="text-[#3D694F] font-bold text-xs flex items-center gap-1.5 pt-2 group-hover:translate-x-0.5 transition-transform">
                <span>登記新物品護照</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </Link>

            {/* Feature 3: Sustainability Report */}
            <Link 
              href="/report"
              className="group bg-white border border-stone-200/80 hover:border-[#3D694F] rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EDF5FC] text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-800 flex items-center gap-1">
                    永續減碳報告
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed mt-1">
                    查看您進行循環行動（維修、保養）所節省的碳排換算，包含等同為地球種植的樹木數量。
                  </p>
                </div>
              </div>
              <div className="text-[#3D694F] font-bold text-xs flex items-center gap-1.5 pt-2 group-hover:translate-x-0.5 transition-transform">
                <span>查看減碳成效報表</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </Link>

            {/* Feature 4: Community Sharing */}
            <Link 
              href="/sharing"
              className="group bg-white border border-stone-200/80 hover:border-[#3D694F] rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF2EC] text-[#3D694F] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Handshake className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-stone-805 text-stone-800 flex items-center gap-1">
                    社區物資共享
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed mt-1">
                    與鄰里進行尋借、二手贈送或物資共享。出借閒置物品能活化家中資產並累積減碳量。
                  </p>
                </div>
              </div>
              <div className="text-[#3D694F] font-bold text-xs flex items-center gap-1.5 pt-2 group-hover:translate-x-0.5 transition-transform">
                <span>進入社區共享牆</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
            
          </div>
        </section>


      </main>



      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 max-w-sm animate-slide-up">
          <div className={`p-4 rounded-xl border shadow-lg flex items-start gap-3 backdrop-blur ${
            toast.type === "success" 
              ? "bg-[#F3F9F5] border-[#C5DFCC] text-[#2C4D38]"
              : toast.type === "error"
              ? "bg-[#FDF2F2] border-red-200 text-red-800"
              : "bg-white border-stone-200 text-stone-700"
          }`}>
            {toast.type === "success" && <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-[#3D694F]" />}
            {toast.type === "error" && <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-500" />}
            {toast.type === "info" && <RefreshCw className="w-5 h-5 flex-shrink-0 text-stone-400 animate-spin" />}
            <div className="text-xs font-semibold leading-relaxed">{toast.message}</div>
          </div>
        </div>
      )}
    </div>
  );
}

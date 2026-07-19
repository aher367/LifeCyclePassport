"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft,
  Sparkles, 
  Leaf, 
  Calendar, 
  MapPin,
  Plus,
  Wrench,
  CheckCircle,
  ExternalLink,
  RefreshCw,
  Clock,
  X,
  AlertTriangle,
  Play,
  Lock
} from "lucide-react";
import * as storage from "@/lib/storageHelper";
import { REPAIR_DATABASE } from "@/lib/repairDatabase";
import Navigation from "@/components/Navigation";

export default function PassportDetails() {
  const [id, setId] = useState<string>("");
  const [item, setItem] = useState<storage.ItemPassport | null>(null);
  const [events, setEvents] = useState<storage.TimelineEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  // Status diagnosis states

  const [selectedStatus, setSelectedStatus] = useState<storage.ItemPassport["status"]>("良好");
  const [issueDescription, setIssueDescription] = useState("");
  const [aiDiagnosis, setAiDiagnosis] = useState<{
    diagnosis: string;
    saving_message: string;
    saving_potential: number;
    video_url: string;
    stores: Array<{ name: string; address: string; phone: string }>;
  } | null>(null);

  // Celebration state
  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationDetails, setCelebrationDetails] = useState<{ carbon: number; text: string } | null>(null);

  // Manual Event states
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [manualEventName, setManualEventName] = useState("");
  const [manualEventType, setManualEventType] = useState<storage.TimelineEvent["eventType"]>("維修");
  const [manualEventDate, setManualEventDate] = useState(new Date().toISOString().split("T")[0]);
  const [manualEventNote, setManualEventNote] = useState("");



  // Extract ID client-side
  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const itemId = urlParams.get("id") || "";
      setId(itemId);
    }
  }, []);

  useEffect(() => {
    if (!id) return;
    const loadedItem = storage.getItemById(id);
    if (loadedItem) {
      setItem(loadedItem);
      setSelectedStatus(loadedItem.status);
      setEvents(storage.getEventsByItemId(id));
    }
  }, [id]);

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleStatusChange = (status: storage.ItemPassport["status"]) => {
    if (!item) return;

    setSelectedStatus(status);
    if (status !== "小故障") {
      setAiDiagnosis(null);
    }
    storage.updateItemStatus(id, status);

    if (status === "已轉售" || status === "已捐贈") {
      const carbonSaved = parseFloat((item.estimatedCarbonFootprint * 0.2).toFixed(1));
      
      const flowEvent: storage.TimelineEvent = {
        id: Math.random().toString(36).substring(2) + Date.now().toString(36),
        itemId: id,
        eventDate: new Date().toISOString().split("T")[0],
        eventName: `物品成功流轉 [${status}]`,
        eventType: status === "已轉售" ? "轉售" : "回收",
        eventNote: `本物品已成功透過外部管道進行「${status}」處置，使閒置物品開啟第二生命。本次流轉為地球減少了 ${carbonSaved} kg CO₂ 的新造碳排。`,
        carbonSavingContrib: carbonSaved
      };
      
      storage.addTimelineEvent(flowEvent);
      
      const updated = storage.getItemById(id);
      if (updated) setItem(updated);
      setEvents(storage.getEventsByItemId(id));

      setCelebrationDetails({
        carbon: carbonSaved,
        text: `您成功將物品「${item.name}」進行${status}流轉！避免物品直接進入垃圾掩埋場，成功為地球減碳 +${carbonSaved} kg CO₂！`
      });
      setShowCelebration(true);
    } else {
      const statusEvent: storage.TimelineEvent = {
        id: Math.random().toString(36).substring(2) + Date.now().toString(36),
        itemId: id,
        eventDate: new Date().toISOString().split("T")[0],
        eventName: "手動更新物品狀態",
        eventType: "保養",
        eventNote: `使用者將物品狀態手動更新為：${status}`,
        carbonSavingContrib: 0
      };
      storage.addTimelineEvent(statusEvent);

      const updated = storage.getItemById(id);
      if (updated) setItem(updated);
      setEvents(storage.getEventsByItemId(id));
      showToast(`物品狀態已更新為：${status}`);
    }
  };

  // Call Diagnose API
  const handleRequestDiagnosis = async () => {
    if (!item) return;
    setLoading(true);
    showToast("AI 診斷引擎正在評估故障與減碳效益...", "info");

    try {
      const res = await fetch("/api/v1/decision/diagnose", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: item.name,
          category: item.category,
          status: "小故障",
          description: issueDescription,
          estimatedCarbon: item.estimatedCarbonFootprint,
        }),
      });

      if (!res.ok) {
        throw new Error("Diagnose API 失敗 (啟用本地備用機制)");
      }

      const diagData = await res.json();
      setAiDiagnosis(diagData);
      showToast("AI 永續建議已生成", "success");
    } catch (err) {
      console.warn("Fetch failed, activating local diagnose fallback:", err);
      
      // Calculate 20% carbon saving local mock
      const carbonSaved = parseFloat((item.estimatedCarbonFootprint * 0.2).toFixed(1));
      const staticRepair = REPAIR_DATABASE[item.category] || REPAIR_DATABASE["其他"];
      
      let diagnosis = `${item.name} 回報小故障：${issueDescription || "無詳細描述"}。建議檢查電源與基礎結構，或是清潔保養主要運作部件。`;
      if (item.category === "家電" || item.category === "3C") {
        diagnosis = `針對 ${item.name} 回報的吸力/運作異常，有 80% 的機率是濾網阻塞或吸頭卡入毛髮。請拆下濾網清洗並用小刀清理刷頭毛髮。`;
      } else if (item.category === "家具") {
        diagnosis = `針對 ${item.name} 的外觀或結構小故障，一般可使用專用貼皮翻新或局部上漆上油修補，能有效阻止家具受損擴大。`;
      } else if (item.category === "交通工具") {
        diagnosis = `針對 ${item.name} 的騎乘或操作不順，建議檢查傳動鏈條是否缺油或輪胎胎壓不足，這常是異音與阻力增加的主因。`;
      }

      const equivalentTrees = Math.max(1, Math.round(carbonSaved / 10));
      const saving_message = `太棒了！您的保養與維修行動將避免提早汰換 ${item.name}，為地球成功減少了約 ${carbonSaved} kg CO₂ 的碳排放！這相當於幫地球種了 ${equivalentTrees} 棵樹！`;

      setAiDiagnosis({
        diagnosis,
        saving_message,
        saving_potential: carbonSaved,
        video_url: staticRepair.video_url,
        stores: staticRepair.stores
      });

      showToast("已成功啟用本地診斷備用資料生成建議", "success");
    } finally {
      setLoading(false);
    }
  };

  // Perform Repair Callback
  const handleCompleteRepair = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    const carbonSaved = aiDiagnosis ? aiDiagnosis.saving_potential : parseFloat((item.estimatedCarbonFootprint * 0.2).toFixed(1));
    const congratsText = aiDiagnosis ? aiDiagnosis.saving_message : `恭喜！本次保修行動成功為地球減少 ${carbonSaved} kg CO₂ 碳排放！`;

    const newEvent: storage.TimelineEvent = {
      id: Math.random().toString(36).substring(2) + Date.now().toString(36),
      itemId: id,
      eventDate: new Date().toISOString().split("T")[0],
      eventName: "執行AI永續處置指南",
      eventType: "維修",
      eventNote: `執行診斷修復：${issueDescription || "保養部件"}。AI 回報：${aiDiagnosis?.diagnosis || "正常運作中"}`,
      carbonSavingContrib: carbonSaved
    };

    storage.addTimelineEvent(newEvent);
    storage.updateItemStatus(id, "良好");
    setSelectedStatus("良好");
    setAiDiagnosis(null);
    setIssueDescription("");
    
    const updated = storage.getItemById(id);
    if (updated) setItem(updated);
    setEvents(storage.getEventsByItemId(id));

    setCelebrationDetails({ carbon: carbonSaved, text: congratsText });
    setShowCelebration(true);
  };

  // Add Manual Event
  const handleAddManualEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualEventName.trim()) return;

    let contrib = 0;
    if (item && (manualEventType === "維修" || manualEventType === "保養")) {
      contrib = parseFloat((item.estimatedCarbonFootprint * 0.2).toFixed(1));
    }

    const newEvent: storage.TimelineEvent = {
      id: Math.random().toString(36).substring(2) + Date.now().toString(36),
      itemId: id,
      eventDate: manualEventDate,
      eventName: manualEventName,
      eventType: manualEventType,
      eventNote: manualEventNote,
      carbonSavingContrib: contrib
    };

    storage.addTimelineEvent(newEvent);
    setEvents(storage.getEventsByItemId(id));
    setIsAddEventOpen(false);

    setManualEventName("");
    setManualEventNote("");
    setManualEventDate(new Date().toISOString().split("T")[0]);

    if (contrib > 0) {
      setCelebrationDetails({
        carbon: contrib,
        text: `您手動記錄了「${manualEventName}」，系統依材質推算此行動成功延長物品壽命，減碳量為 ${contrib} kg CO₂！`
      });
      setShowCelebration(true);
    } else {
      showToast("事件已成功新增至物品生命時間軸");
    }
  };

  if (!item) {
    return (
      <div className="flex-1 bg-[#FAF9F6] text-stone-855 flex flex-col items-center justify-center min-h-screen">
        <AlertTriangle className="w-12 h-12 text-amber-500 mb-2 animate-bounce" />
        <p className="text-stone-500 text-sm font-semibold">正在讀取或找不到該物品的數位護照資料...</p>
        <Link href="/library" className="mt-4 px-4 py-2 bg-[#3D694F] hover:bg-[#325641] rounded-xl text-xs font-bold text-white transition-all shadow-sm">
          返回資產庫
        </Link>
      </div>
    );
  }

  const isArchived = item.status === "已轉售" || item.status === "已捐贈";
  const yearsUsed = Math.max(0, (
    (Date.now() - new Date(item.purchaseDate).getTime()) / 
    (1000 * 60 * 60 * 24 * 365.25)
  ));
  const agePercent = Math.min(100, Math.max(0, (yearsUsed / item.estimatedLifespan) * 100));

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      {/* Navigation supplying desktop header back action */}
      <Navigation>
        <Link 
          href="/library" 
          className="py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回資產庫</span>
        </Link>
      </Navigation>

      {/* Mobile Top Header */}
      <header className="md:hidden border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link 
              href="/library" 
              className="p-1.5 rounded-lg bg-white border border-stone-250 text-stone-500 hover:text-stone-800 transition-colors shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
            <span className="font-bold text-xs text-stone-850 line-clamp-1">{item.name}</span>
          </div>
          <div>
            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full border ${
              item.status === "良好" 
                ? "bg-[#EAF2EC] text-[#2C4D38] border-[#D0E2D5]"
                : item.status === "小故障"
                ? "bg-[#FFF9E6] text-[#805B00] border-[#FFE9B3]"
                : item.status === "很少使用"
                ? "bg-[#EDF5FC] text-[#1A4F7A] border-[#D1E6F7]"
                : item.status === "已損壞"
                ? "bg-[#FDF2F2] text-[#9B1C1C] border-[#FBD5D5]"
                : "bg-stone-100 text-stone-600 border-stone-300"
            }`}>
              {item.status}
            </span>
          </div>
        </div>
      </header>

      {/* Outer Wrapper Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24 lg:pb-8 flex-1 animate-fade-in">
        
        {/* Dynamic Responsive Columns */}
        <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
          
          {/* Left Column */}
          <div className="w-full lg:w-5/12 space-y-6">

            {/* Archive lock banner */}
            {isArchived && (
              <div className="bg-[#EAF2EC] border border-[#C5DFCC] text-[#2C4D38] p-4.5 rounded-2xl flex items-start gap-3 shadow-sm animate-fade-in">
                <Lock className="w-5 h-5 text-[#3D694F] flex-shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <div className="font-bold text-xs">🌱 功成身退 / 已成功流轉</div>
                  <div className="text-[10px] text-stone-600 leading-relaxed mt-0.5">
                    此物品已被標記為「{item.status}」，成功開啟第二生命。本數位產品護照已存檔鎖定，無法再新增事件或更新狀態。
                  </div>
                </div>
              </div>
            )}
            
            {/* Passport Card details */}
            <div className="bg-white border border-stone-200/80 rounded-2xl overflow-hidden shadow-sm">
              <div className="h-56 bg-stone-50/60 p-2 relative flex items-center justify-center border-b border-stone-200/60">
                {item.coverPhoto ? (
                  <img src={item.coverPhoto} alt={item.name} className="w-full h-full object-contain" />
                ) : (
                  <div className="text-stone-400 flex flex-col items-center">
                    <Wrench className="w-12 h-12 stroke-[1.2] text-[#3D694F] mb-2" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">{item.category}</span>
                  </div>
                )}
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block mb-1">物品類別</span>
                    <span className="font-bold text-stone-800">{item.category}</span>
                  </div>
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block mb-1">購入日期</span>
                    <span className="font-bold text-stone-800">{item.purchaseDate}</span>
                  </div>
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block mb-1">製造碳足跡</span>
                    <span className="font-bold text-stone-700">{item.estimatedCarbonFootprint} kg CO₂</span>
                  </div>
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-100">
                    <span className="text-stone-400 block mb-1">AI 預估壽命</span>
                    <span className="font-bold text-[#3D694F]">{item.estimatedLifespan} 年</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-[11px] text-stone-500 mb-1">
                    <span>健康與生命週期進度</span>
                    <span className="font-medium font-mono">{yearsUsed.toFixed(1)} / {item.estimatedLifespan} 年</span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden border border-stone-200/60">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isArchived
                          ? "bg-stone-400"
                          : agePercent > 80 
                          ? "bg-red-500" 
                          : agePercent > 50 
                          ? "bg-amber-500" 
                          : "bg-[#3D694F]"
                      }`}
                      style={{ width: `${agePercent}%` }}
                    />
                  </div>
                </div>


              </div>
            </div>

            {/* Status Change Control Panel */}
            <div className="bg-white border border-stone-200/80 p-5 rounded-2xl space-y-4 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                ⚙️ 狀態維護主控台
              </h3>

              {isArchived ? (
                <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-center text-xs text-stone-500 flex items-center justify-center gap-1.5 font-semibold">
                  <Lock className="w-4 h-4" />
                  本物品已流轉歸檔，狀態鎖定為：{item.status}。
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <label className="block text-xs text-stone-500">更新物品當前狀態：</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["良好", "很少使用", "已損壞", "小故障", "已轉售", "已捐贈"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleStatusChange(st)}
                          className={`py-2 px-1 text-[11px] font-bold rounded-xl border text-center transition-all ${
                            selectedStatus === st
                              ? st === "良好" || st === "已轉售" || st === "已捐贈"
                                ? "bg-[#EAF2EC] border-[#3D694F] text-[#2C4D38] shadow-sm"
                                : st === "小故障"
                                ? "bg-[#FFF9E6] border-amber-500 text-[#805B00] shadow-sm"
                                : st === "很少使用"
                                ? "bg-[#EDF5FC] border-blue-500 text-[#1A4F7A] shadow-sm"
                                : "bg-[#FDF2F2] border-red-500 text-[#9B1C1C] shadow-sm"
                              : "bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-500"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Minor Issue Form */}
                  {selectedStatus === "小故障" && !aiDiagnosis && (
                    <div className="pt-3 border-t border-stone-150 space-y-3">
                      <div>
                        <label className="block text-xs text-stone-500 mb-1">描述故障情況（AI 會為您診斷）：</label>
                        <textarea
                          value={issueDescription}
                          onChange={(e) => setIssueDescription(e.target.value)}
                          placeholder="例如：吸塵器吸力很弱並有怪聲、沙發皮革龜裂、腳踏車鏈條卡住..."
                          className="w-full bg-white border border-stone-300 rounded-xl p-2.5 text-stone-850 placeholder-stone-400 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-xs h-20 resize-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleRequestDiagnosis}
                        disabled={loading || !issueDescription.trim()}
                        className="w-full py-2.5 bg-[#3D694F] hover:bg-[#325641] disabled:bg-[#3D694F]/60 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        {loading ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            AI 評估診斷與減碳中...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            尋求 AI 永續決策建議
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* AI Diagnose Results */}
            {aiDiagnosis && !isArchived && (
              <div className="bg-[#F3F9F5] border border-[#C5DFCC] p-5 rounded-2xl space-y-4 shadow-sm relative overflow-hidden animate-fade-in">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-700/5 rounded-full blur-2xl z-0" />
                <h3 className="text-xs font-bold text-[#3D694F] flex items-center gap-1.5 relative z-10 uppercase tracking-wide">
                  <Sparkles className="w-4 h-4" /> AI 永續處置指南
                </h3>

                <div className="space-y-3 relative z-10 text-xs">
                  <div>
                    <span className="text-stone-500 font-bold block mb-1">AI 診斷原因：</span>
                    <p className="text-stone-700 leading-relaxed bg-white p-2.5 rounded-lg border border-[#D0E2D5] shadow-sm">
                      {aiDiagnosis.diagnosis}
                    </p>
                  </div>

                  <div>
                    <span className="text-stone-500 font-bold block mb-1">減碳成效估算：</span>
                    <p className="text-[#2C4D38] font-semibold bg-[#EAF2EC] p-2.5 rounded-lg border border-[#D0E2D5]">
                      {aiDiagnosis.saving_message}
                    </p>
                  </div>

                  {/* YouTube video guide */}
                  {aiDiagnosis.video_url && (
                    <div>
                      <span className="text-stone-500 font-bold block mb-1.5">DIY 維修影音教學：</span>
                      <a
                        href={aiDiagnosis.video_url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2.5 p-2 bg-[#FDF2F2] border border-red-200 text-red-800 hover:bg-red-50 transition-all rounded-xl font-bold shadow-sm"
                      >
                        <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center text-white">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </div>
                        <div className="flex-1 text-[11px] truncate">官方清潔與故障修補教學影片 (模擬)</div>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {/* Nearby repair stores */}
                  {aiDiagnosis.stores && aiDiagnosis.stores.length > 0 && (
                    <div>
                      <span className="text-stone-500 font-bold block mb-1.5">鄰近專業維修據點：</span>
                      <div className="space-y-2">
                        {aiDiagnosis.stores.map((st, idx) => (
                          <div key={idx} className="bg-white border border-[#D0E2D5] p-2.5 rounded-xl shadow-sm flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-[#3D694F] flex-shrink-0 mt-0.5" />
                            <div>
                              <div className="font-bold text-stone-850 text-[11px]">{st.name}</div>
                              <div className="text-[10px] text-stone-500 mt-0.5">{st.address}</div>
                              <div className="text-[10px] text-emerald-700 font-bold mt-0.5">電話: {st.phone}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action Complete Button */}
                  <button
                    onClick={handleCompleteRepair}
                    className="w-full py-3 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl text-xs font-bold transition-all mt-4 flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle className="w-4 h-4" />
                    我已解決問題：執行保養修護
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="w-full lg:w-7/12 space-y-6">
            
            <div className="bg-white border border-stone-200/80 p-6 rounded-2xl space-y-6 shadow-sm">
              <div className="flex justify-between items-center">
                <h2 className="text-base font-bold text-stone-800 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#3D694F]" /> LifeCycle 生命時間軸
                </h2>
                
                {!isArchived && (
                  <button
                    onClick={() => setIsAddEventOpen(true)}
                    className="py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" /> 手動新增事件
                  </button>
                )}
              </div>

              {/* Timeline Tree */}
              <div className="relative border-l border-stone-200 ml-4 pl-6 space-y-6 py-2">
                {events.length === 0 ? (
                  <p className="text-stone-400 text-xs italic pl-2">尚無事件紀錄。</p>
                ) : (
                  events.map((ev) => (
                    <div key={ev.id} className="relative group animate-fade-in">
                      {/* Timeline dot */}
                      <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                        ev.eventType === "入庫" 
                          ? "bg-[#3D694F] border-[#C5DFCC]"
                          : ev.eventType === "維修"
                          ? "bg-red-500 border-red-205"
                          : ev.eventType === "保養"
                          ? "bg-amber-500 border-amber-205"
                          : ev.eventType === "轉售"
                          ? "bg-emerald-600 border-emerald-250"
                          : "bg-blue-500 border-blue-200"
                      }`}>
                        <div className="w-1.5 h-1.5 rounded-full bg-white opacity-80" />
                      </div>

                      {/* Event details block */}
                      <div className="space-y-1.5">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[11px] text-stone-400 font-bold font-mono">{ev.eventDate}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            ev.eventType === "入庫" 
                              ? "bg-[#EAF2EC] text-[#2C4D38]"
                              : ev.eventType === "維修"
                              ? "bg-[#FDF2F2] text-[#9B1C1C]"
                              : ev.eventType === "保養"
                              ? "bg-[#FFF9E6] text-[#805B00]"
                              : ev.eventType === "轉售"
                              ? "bg-[#EAF2EC] text-[#2C4D38]"
                              : "bg-[#EDF5FC] text-[#1A4F7A]"
                          }`}>
                            {ev.eventType}
                          </span>
                        </div>

                        <h4 className="text-stone-850 text-xs font-bold">{ev.eventName}</h4>
                        
                        {ev.eventNote && (
                          <p className="text-stone-600 text-[11px] leading-relaxed bg-stone-50/80 p-2.5 rounded-xl border border-stone-150 max-w-xl shadow-inner">
                            {ev.eventNote}
                          </p>
                        )}

                        {ev.carbonSavingContrib > 0 && (
                          <div className="text-[11px] text-[#3D694F] font-bold flex items-center gap-1 mt-1">
                            <Leaf className="w-3.5 h-3.5 fill-current" />
                            此行動累計減碳量: <b>+{ev.carbonSavingContrib} kg CO₂</b>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Manual Event Modal */}
      {isAddEventOpen && !isArchived && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-stone-200 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative">
            <button 
              onClick={() => setIsAddEventOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-800 border border-stone-200"
            >
              <X className="w-4 h-4" />
            </button>

            <form onSubmit={handleAddManualEvent} className="p-6">
              <h3 className="text-lg font-bold text-stone-855 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#3D694F]" /> 手動記錄履歷事件
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-stone-500 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                    1. 事件名稱
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="例如：購買副廠濾網、鏈條上油、外殼破損修復"
                    value={manualEventName}
                    onChange={(e) => setManualEventName(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded-xl py-2 px-3 text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-stone-500 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      2. 事件類型
                    </label>
                    <select
                      value={manualEventType}
                      onChange={(e) => setManualEventType(e.target.value as any)}
                      className="w-full bg-white border border-stone-300 rounded-xl py-2 px-3 text-stone-850 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-sm cursor-pointer"
                    >
                      <option value="維修">維修</option>
                      <option value="保養">保養</option>
                      <option value="保固">保固</option>
                      <option value="轉售">轉售</option>
                      <option value="回收">回收</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-500 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      3. 事件日期
                    </label>
                    <input
                      type="date"
                      required
                      value={manualEventDate}
                      onChange={(e) => setManualEventDate(e.target.value)}
                      className="w-full bg-white border border-stone-300 rounded-xl py-2 px-3 text-stone-850 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-sm cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-stone-500 text-[11px] font-bold uppercase tracking-wider mb-1.5">
                    4. 備註 / 記錄說明
                  </label>
                  <textarea
                    placeholder="可在此處輸入事件備註，例如更換的店家、費用、DIY的心得等..."
                    value={manualEventNote}
                    onChange={(e) => setManualEventNote(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded-xl p-2.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-xs h-20 resize-none"
                  />
                </div>

                {(manualEventType === "維修" || manualEventType === "保養") && (
                  <div className="p-3 bg-[#EAF2EC] border border-[#D0E2D5] rounded-xl flex gap-2 text-[10px] text-[#2C4D38] leading-relaxed">
                    <Leaf className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>
                      提示：系統偵測到此為「維修/保養」行動，儲存後系統將自動根據此物品製造碳排按比例計算減碳量 (即物品碳排 x 20%)，並累計至您的首頁儀表板。
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl font-bold transition-all mt-4 text-sm"
                >
                  新增至生命時間軸
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Celebration Modal Overlay */}
      {showCelebration && celebrationDetails && (
        <div className="fixed inset-0 bg-stone-900/70 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-[#C5DFCC] w-full max-w-md rounded-2xl overflow-hidden shadow-2xl p-8 text-center space-y-5 relative">
            <div className="text-6xl animate-bounce">🎉</div>
            
            <h3 className="text-lg font-bold text-stone-855 tracking-tight">
              恭喜！您成功流轉/保修了物品！
            </h3>
            
            <div className="w-16 h-16 rounded-full bg-[#3D694F] mx-auto flex items-center justify-center shadow-md border border-[#C5DFCC]">
              <Leaf className="w-8 h-8 text-white fill-current" />
            </div>

            <div className="space-y-1">
              <div className="text-[10px] text-stone-400 font-bold tracking-wider uppercase">本次行動節省碳排</div>
              <div className="text-4xl font-extrabold text-[#3D694F]">
                +{celebrationDetails.carbon} <span className="text-xs text-stone-400 font-normal">kg CO₂</span>
              </div>
            </div>

            <p className="text-xs text-[#2C4D38] leading-relaxed bg-[#F3F9F5] border border-[#C5DFCC] p-4 rounded-xl shadow-inner">
              {celebrationDetails.text}
            </p>

            <button
              onClick={() => {
                setShowCelebration(false);
                setCelebrationDetails(null);
              }}
              className="w-full py-3 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center shadow-sm"
            >
              太棒了，收下減碳勳章！
            </button>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-24 md:bottom-6 right-6 z-50 max-w-sm animate-slide-up">
          <div className={`p-4 rounded-xl border shadow-lg flex items-start gap-3 backdrop-blur ${
            toast.type === "success" 
              ? "bg-[#F3F9F5] border-[#C5DFCC] text-[#2C4D38]"
              : toast.type === "error"
              ? "bg-[#FDF2F2] border-red-200 text-red-800"
              : "bg-white border-stone-200 text-stone-700"
          }`}>
            {toast.type === "success" && <CheckCircle className="w-5 h-5 flex-shrink-0 text-[#3D694F]" />}
            {toast.type === "error" && <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-500" />}
            {toast.type === "info" && <RefreshCw className="w-5 h-5 flex-shrink-0 text-stone-400 animate-spin" />}
            
            <div className="text-xs font-semibold leading-relaxed">{toast.message}</div>
          </div>
        </div>
      )}
    </div>
  );
}

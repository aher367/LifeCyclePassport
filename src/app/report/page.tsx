"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft,
  Leaf, 
  Clock,
  Sparkles,
  Heart,
  TrendingDown,
  ChevronRight,
  X
} from "lucide-react";
import * as storage from "@/lib/storageHelper";
import Navigation from "@/components/Navigation";

interface UnifiedEvent extends storage.TimelineEvent {
  itemName: string;
}

interface BadgeConfig {
  id: string;
  name: string;
  target: number;
  icon: string;
  description: string;
}

const CARBON_BADGES: BadgeConfig[] = [
  { id: "c1", name: "綠色萌芽", target: 10, icon: "🌱", description: "累計減碳達 10 kg CO₂" },
  { id: "c2", name: "減碳先鋒", target: 30, icon: "🚀", description: "累計減碳達 30 kg CO₂" },
  { id: "c3", name: "循環英雄", target: 50, icon: "🏅", description: "累計減碳達 50 kg CO₂" },
  { id: "c4", name: "綠色守護者", target: 100, icon: "🛡️", description: "累計減碳達 100 kg CO₂" },
  { id: "c5", name: "碳中和實踐家", target: 250, icon: "🏆", description: "累計減碳達 250 kg CO₂" },
];

const REPAIR_BADGES: BadgeConfig[] = [
  { id: "r1", name: "重生導師", target: 1, icon: "🔧", description: "完成 1 次維修或保養" },
  { id: "r2", name: "修繕新手", target: 3, icon: "⚙️", description: "累計完成 3 次維保" },
  { id: "r3", name: "老物守護者", target: 5, icon: "⏳", description: "累計完成 5 次維保" },
  { id: "r4", name: "工藝達人", target: 8, icon: "🔨", description: "累計完成 8 次維保" },
  { id: "r5", name: "職人級造物主", target: 12, icon: "🏺", description: "累計完成 12 次維保" },
];

const FLOW_BADGES: BadgeConfig[] = [
  { id: "f1", name: "綠色先鋒", target: 1, icon: "🤝", description: "啟動 1 次社區共享或流轉" },
  { id: "f2", name: "斷捨離實踐者", target: 3, icon: "📦", description: "累計完成 3 次流轉行動" },
  { id: "f3", name: "第二人生", target: 5, icon: "🎈", description: "累計完成 5 次流轉或共享" },
  { id: "f4", name: "資源流轉大師", target: 8, icon: "🔄", description: "累計完成 8 次流轉行動" },
  { id: "f5", name: "零廢棄領袖", target: 12, icon: "👑", description: "累計完成 12 次流轉行動" },
];

export default function ReportScreen() {
  const [events, setEvents] = useState<UnifiedEvent[]>([]);
  const [totalCarbonSaved, setTotalCarbonSaved] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [actionCount, setActionCount] = useState(0);

  // Badge counts
  const [repairCount, setRepairCount] = useState(0);
  const [flowCount, setFlowCount] = useState(0);

  // Museum Modal State
  const [isMuseumOpen, setIsMuseumOpen] = useState(false);

  useEffect(() => {
    const items = storage.getItems();
    const allEvents = storage.getEvents();
    
    // Stitch item name to events
    const stitchedEvents: UnifiedEvent[] = allEvents.map(ev => {
      const match = items.find(it => it.id === ev.itemId);
      return {
        ...ev,
        itemName: match ? match.name : "未知物品"
      };
    });

    // Sort events by date descending
    stitchedEvents.sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime());

    setEvents(stitchedEvents);
    setTotalItems(items.length);
    const carbonSaved = allEvents.reduce((sum, ev) => sum + ev.carbonSavingContrib, 0);
    setTotalCarbonSaved(carbonSaved);
    
    const cycling = allEvents.filter(
      ev => ev.eventType !== "入庫" && ev.eventType !== "保固"
    ).length;
    setActionCount(cycling);

    // Compute achievements counts
    const repairs = allEvents.filter(ev => ev.eventType === "維修" || ev.eventType === "保養").length;
    setRepairCount(repairs);

    const flows = allEvents.filter(
      ev => ev.eventName.includes("共享") || ev.eventType === "轉售" || ev.eventType === "回收"
    ).length;
    setFlowCount(flows);
  }, []);

  const equivalentTrees = Math.max(1, Math.round(totalCarbonSaved / 10.0));
  const carKmSaved = Math.round(totalCarbonSaved * 5.2);

  // Helper to extract the highest unlocked badge for a category
  const getHighestUnlockedBadge = (badges: BadgeConfig[], current: number) => {
    const unlocked = [...badges].reverse().find(b => current >= b.target);
    return unlocked || badges[0]; // If none, show Lv.1 locked badge
  };

  const activeCarbonBadge = getHighestUnlockedBadge(CARBON_BADGES, totalCarbonSaved);
  const activeRepairBadge = getHighestUnlockedBadge(REPAIR_BADGES, repairCount);
  const activeFlowBadge = getHighestUnlockedBadge(FLOW_BADGES, flowCount);

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      {/* Navigation supplying desktop header back action */}
      <Navigation>
        <Link 
          href="/" 
          className="py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回首頁</span>
        </Link>
      </Navigation>

      {/* Mobile Top Header */}
      <header className="md:hidden border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-stone-855">永續減碳報告</span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-[8px] font-bold text-[#3D694F] uppercase">ESG</span>
          </div>
        </div>
      </header>

      {/* Outer Wrapper Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24 lg:pb-8 flex-1 space-y-6 animate-fade-in">
        
        {/* ESG Detailed Metrics - Responsive Grid columns: Mobile cols-1, Tablet cols-2, Laptop/Desktop cols-3 */}
        <div className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="text-center sm:border-r border-stone-100 sm:pr-6 space-y-1 py-2">
            <div className="w-12 h-12 rounded-full bg-[#EAF2EC] flex items-center justify-center mx-auto text-[#3D694F] mb-2">
              <Leaf className="w-6 h-6 fill-current" />
            </div>
            <div className="text-xs text-stone-400 font-bold uppercase tracking-wider">累計減碳量</div>
            <div className="text-3xl font-extrabold text-stone-800">
              {totalCarbonSaved} <span className="text-xs text-stone-400 font-normal">kg CO₂</span>
            </div>
            <p className="text-[11px] text-stone-500">透過延緩折舊、保修與流轉換算</p>
          </div>

          <div className="text-center lg:border-r border-stone-100 lg:px-6 space-y-1 py-2">
            <div className="w-12 h-12 rounded-full bg-[#EDF5FC] flex items-center justify-center mx-auto text-blue-600 mb-2">
              <Heart className="w-6 h-6" />
            </div>
            <div className="text-xs text-stone-400 font-bold uppercase tracking-wider">循環行動</div>
            <div className="text-3xl font-extrabold text-stone-800">
              {actionCount} <span className="text-xs text-stone-400 font-normal">次</span>
            </div>
            <p className="text-[11px] text-stone-500">累計發生的維護、保養與轉售處置</p>
          </div>

          <div className="text-center sm:col-span-2 lg:col-span-1 sm:pt-4 lg:pt-0 lg:pl-6 space-y-1 py-2 flex flex-col justify-center items-center">
            <div className="w-12 h-12 rounded-full bg-[#FFF9E6] flex items-center justify-center mx-auto text-amber-500 mb-2">
              <TrendingDown className="w-6 h-6" />
            </div>
            <div className="text-xs text-stone-400 font-bold uppercase tracking-wider">列管總資產</div>
            <div className="text-3xl font-extrabold text-[#3D694F]">
              {totalItems} <span className="text-xs text-stone-400 font-normal">件</span>
            </div>
            <p className="text-[11px] text-stone-500">已登記於家庭數位護照內的物品數</p>
          </div>
        </div>

        {/* Environmental Equivalents */}
        <div className="bg-[#F3F9F5] border border-[#C5DFCC] rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#3D694F] flex items-center gap-1.5 uppercase tracking-wide">
            <Sparkles className="w-4 h-4" /> 永續環境效益換算
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-4.5 rounded-2xl border border-[#D0E2D5] flex items-center gap-4 shadow-sm">
              <span className="text-3xl">🌳</span>
              <div>
                <h4 className="text-xs font-bold text-stone-800">相當於為地球種植</h4>
                <div className="text-2xl font-extrabold text-[#3D694F] mt-1">
                  {equivalentTrees} <span className="text-xs text-stone-500 font-normal">棵樹 (年吸碳)</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-4.5 rounded-2xl border border-[#D0E2D5] flex items-center gap-4 shadow-sm">
              <span className="text-3xl">🚗</span>
              <div>
                <h4 className="text-xs font-bold text-stone-800">等同於減少私家車行駛</h4>
                <div className="text-2xl font-extrabold text-stone-800 mt-1">
                  {carKmSaved} <span className="text-xs text-stone-500 font-normal">公里</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Simplified Badge wall section */}
        <div className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-stone-800 flex items-center gap-1.5 uppercase tracking-wide">
              🏆 家庭永續成就榮譽
            </h3>
            <button
              onClick={() => setIsMuseumOpen(true)}
              className="py-1.5 px-3 bg-[#EAF2EC] border border-[#D0E2D5] hover:bg-[#DCECE0] text-[#2C4D38] rounded-xl text-[11px] font-bold transition-all flex items-center gap-1 shadow-sm"
            >
              🏛️ 進入勳章博物館
            </button>
          </div>
          <p className="text-xs text-stone-500">
            目前各類別已解鎖的最高榮譽勳章。點擊右上方「進入勳章博物館」可查看全部 15 等級的挑戰進度。
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <RenderBadgeCard badge={activeCarbonBadge} current={totalCarbonSaved} theme="green" isMuseum={false} />
            <RenderBadgeCard badge={activeRepairBadge} current={repairCount} theme="amber" isMuseum={false} />
            <RenderBadgeCard badge={activeFlowBadge} current={flowCount} theme="blue" isMuseum={false} />
          </div>
        </div>

        {/* Unified Carbon Event Log list */}
        <div className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-stone-800 flex items-center gap-1.5">
            <Clock className="w-4.5 h-4.5 text-[#3D694F]" /> 循環減碳日誌歷史
          </h3>

          <div className="space-y-4">
            {events.length === 0 ? (
              <p className="text-stone-400 text-xs italic py-6 text-center">尚無任何循環事件紀錄。</p>
            ) : (
              events.map((ev) => (
                <div 
                  key={ev.id} 
                  className="p-4 bg-stone-50 hover:bg-[#FAF9F6] border border-stone-200/60 rounded-2xl transition-all flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] text-stone-450 font-bold font-mono">{ev.eventDate}</span>
                      <span className="text-[10px] text-[#3D694F] font-bold">[{ev.itemName}]</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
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

                    <h4 className="text-xs font-bold text-stone-850">{ev.eventName}</h4>
                    {ev.eventNote && <p className="text-[10px] text-stone-500 line-clamp-1">{ev.eventNote}</p>}
                  </div>

                  <div className="flex items-center gap-3 justify-between sm:justify-end">
                    {ev.carbonSavingContrib > 0 ? (
                      <div className="text-xs text-[#3D694F] font-bold flex items-center gap-1">
                        <Leaf className="w-3.5 h-3.5 fill-current" />
                        <span>+{ev.carbonSavingContrib} kg CO₂</span>
                      </div>
                    ) : (
                      <div className="text-xs text-stone-400 font-bold">-</div>
                    )}
                    
                    <Link 
                      href={`/passport?id=${ev.itemId}`}
                      className="p-1 text-stone-400 hover:text-[#3D694F] hover:bg-white rounded-lg border border-transparent hover:border-stone-200 transition-all"
                      title="開啟該物品護照"
                    >
                      <ChevronRight className="w-4.5 h-4.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </main>

      {/* Sustainability Badge Museum Modal */}
      {isMuseumOpen && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-stone-200 w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl p-6 space-y-5 relative max-h-[90vh] flex flex-col">
            <button 
              onClick={() => setIsMuseumOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-stone-100 text-stone-505 text-stone-500 hover:text-stone-800 border border-stone-200"
              title="關閉博物館"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-2xl">🏛️</span>
              <div>
                <h3 className="text-base font-bold text-stone-850">
                  家庭永續勳章博物館 (Sustainability Museum)
                </h3>
                <p className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">
                  完整 3 大類別 × 5 等級漸進式成就挑戰牆
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-6 scrollbar-thin">
              {/* Category 1: Carbon Master */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <h4 className="text-xs font-bold text-stone-800">減碳大師系列 (Carbon Saving Master)</h4>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {CARBON_BADGES.map(badge => (
                    <RenderBadgeCard key={badge.id} badge={badge} current={totalCarbonSaved} theme="green" isMuseum={true} />
                  ))}
                </div>
              </div>

              {/* Category 2: Repair Master */}
              <div className="space-y-3 pt-4 border-t border-stone-100">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <h4 className="text-xs font-bold text-stone-800">重生導師系列 (Repair Master)</h4>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {REPAIR_BADGES.map(badge => (
                    <RenderBadgeCard key={badge.id} badge={badge} current={repairCount} theme="amber" isMuseum={true} />
                  ))}
                </div>
              </div>

              {/* Category 3: Flow Master */}
              <div className="space-y-3 pt-4 border-t border-stone-100">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <h4 className="text-xs font-bold text-stone-800">流轉先鋒系列 (Green Pioneer)</h4>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {FLOW_BADGES.map(badge => (
                    <RenderBadgeCard key={badge.id} badge={badge} current={flowCount} theme="blue" isMuseum={true} />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-stone-100 flex-shrink-0">
              <button
                onClick={() => setIsMuseumOpen(false)}
                className="py-2 px-5 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl text-xs font-bold transition-all shadow-sm"
              >
                返回報告頁
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Badge Card rendering component
function RenderBadgeCard({ 
  badge, 
  current, 
  theme, 
  isMuseum = false 
}: { 
  badge: BadgeConfig; 
  current: number; 
  theme: "green" | "amber" | "blue"; 
  isMuseum?: boolean;
}) {
  const isUnlocked = current >= badge.target;
  const progressPercent = Math.min(100, Math.round((current / badge.target) * 100));

  let activeBg = "bg-[#EAF2EC] border-[#C5DFCC] text-[#2C4D38]";
  if (theme === "amber") activeBg = "bg-[#FFF9E6] border-[#FFE9B3] text-[#805B00]";
  if (theme === "blue") activeBg = "bg-[#EDF5FC] border-[#D1E6F7] text-[#1A4F7A]";

  return (
    <div className={`p-4 rounded-2xl border transition-all flex flex-col justify-between h-36 ${
      isUnlocked 
        ? `${activeBg} shadow-sm border-solid` 
        : "bg-white border-stone-200/85 text-stone-400 opacity-60 border-dashed"
    }`}>
      <div className="space-y-1">
        <div className="flex justify-between items-start">
          <span className="text-xl">{badge.icon}</span>
          {isUnlocked ? (
            isMuseum ? (
              <span className="text-[7.5px] font-extrabold px-1 py-0.5 rounded-md bg-white border border-current tracking-wide uppercase">
                🎉 解鎖
              </span>
            ) : null
          ) : (
            <span className="text-[7.5px] font-bold text-stone-400 tracking-wider">🔒 鎖定</span>
          )}
        </div>
        <h4 className="text-[11px] font-bold text-stone-850 line-clamp-1">{badge.name}</h4>
        <p className="text-[8.5px] leading-snug opacity-80">{badge.description}</p>
      </div>

      <div className="mt-2.5">
        <div className="flex justify-between text-[8px] opacity-75 mb-0.5 font-mono font-bold">
          <span>進度</span>
          <span>{current.toFixed(0)} / {badge.target}</span>
        </div>
        <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden border border-stone-200/50">
          <div 
            className={`h-full rounded-full transition-all ${
              isUnlocked 
                ? theme === "green"
                  ? "bg-[#3D694F]"
                  : theme === "amber"
                  ? "bg-amber-500"
                  : "bg-blue-600"
                : "bg-stone-300"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft,
  Plus, 
  Trash2, 
  Search,
  Layers,
  ShoppingBag,
  ChevronRight,
  Sparkles,
  Heart,
  CheckCircle2,
  AlertTriangle,
  RefreshCw
} from "lucide-react";
import * as storage from "@/lib/storageHelper";
import Navigation from "@/components/Navigation";

export default function LibraryScreen() {
  const [items, setItems] = useState<storage.ItemPassport[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("全部");
  const [selectedCategory, setSelectedCategory] = useState<string>("全部");
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  useEffect(() => {
    setItems(storage.getItems());
  }, []);

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("確定要刪除此物品的所有護照資料嗎？")) {
      storage.deleteItem(id);
      setItems(storage.getItems());
      showToast("物品數位護照已刪除", "info");
    }
  };

  // Search and Filter Logic
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === "全部" || item.status === selectedStatus;
    const matchesCategory = selectedCategory === "全部" || 
                            (selectedCategory === "其他" 
                              ? (item.category !== "家電" && item.category !== "家具" && item.category !== "3C" && item.category !== "交通工具")
                              : item.category === selectedCategory);
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      {/* Navigation supplying desktop header actions */}
      <Navigation>
        <Link
          href="/register"
          className="py-1.5 px-3 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" /> 啟動新護照
        </Link>
      </Navigation>

      {/* Mobile Top Header */}
      <header className="md:hidden border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-stone-850">家庭資產庫</span>
            <span className="px-1.5 py-0.5 rounded bg-stone-100 text-[8px] font-bold text-stone-400 uppercase">List</span>
          </div>
          <Link
            href="/register"
            className="py-1.5 px-2.5 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl text-[10px] font-bold transition-all flex items-center gap-1 shadow-sm"
          >
            <Plus className="w-3 h-3" /> 啟動新護照
          </Link>
        </div>
      </header>

      {/* Outer Wrapper Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24 lg:pb-8 flex-1 space-y-6 animate-fade-in">
        
        {/* Search & Filter Bar */}
        <div className="bg-white border border-stone-200/80 p-4.5 rounded-2xl shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4.5 h-4.5 text-stone-400 absolute left-3 top-3.5" />
            <input
              type="text"
              placeholder="搜尋物品名稱或分類（例如：沙發、3C）..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF9F6] border border-stone-250 rounded-xl py-2.5 pl-10 pr-4 text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-xs"
            />
          </div>

          {/* Status Filter pills */}
          <div className="flex flex-wrap gap-1.5 items-center">
            <span className="text-[11px] text-stone-400 font-bold mr-1">狀態篩選:</span>
            {["全部", "良好", "小故障", "很少使用", "已損壞", "已轉售", "已捐贈"].map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`py-1 px-2.5 text-[10px] font-bold rounded-lg border transition-all ${
                  selectedStatus === st
                    ? st === "良好" || st === "已轉售" || st === "已捐贈"
                      ? "bg-[#EAF2EC] border-[#3D694F] text-[#2C4D38] shadow-sm"
                      : st === "小故障"
                      ? "bg-[#FFF9E6] border-amber-400 text-[#805B00] shadow-sm"
                      : st === "很少使用"
                      ? "bg-[#EDF5FC] border-blue-450 text-[#1A4F7A] shadow-sm"
                      : "bg-[#FDF2F2] border-red-400 text-[#9B1C1C] shadow-sm"
                    : "bg-white border-stone-200 hover:bg-stone-50 text-stone-500"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Category Filter Row */}
          <div className="flex flex-wrap gap-1.5 items-center pt-2.5 border-t border-stone-100">
            <span className="text-[11px] text-stone-400 font-bold mr-1">類別篩選:</span>
            {["全部", "家電", "家具", "3C", "交通工具", "其他"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`py-1 px-2.5 text-[10px] font-bold rounded-lg border transition-all ${
                  selectedCategory === cat
                    ? "bg-[#EAF2EC] border-[#3D694F] text-[#2C4D38] shadow-sm font-extrabold"
                    : "bg-white border-stone-200 hover:bg-stone-50 text-stone-500"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Item Cards Grid - Responsive columns: Mobile cols-1, Tablet cols-2, Laptop/Desktop cols-3 */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 bg-white border border-stone-200/60 rounded-3xl shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#FAF9F6] border border-stone-200/80 flex items-center justify-center text-stone-400 mb-4">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-bold text-stone-700">未找到符合條件的物品</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto leading-relaxed">
              您的家庭資產庫中沒有符合當前搜尋或狀態的護照。
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredItems.map((item) => {
              const yearsUsed = Math.max(0, (
                (Date.now() - new Date(item.purchaseDate).getTime()) / 
                (1000 * 60 * 60 * 24 * 365.25)
              ));
              const agePercent = Math.min(100, Math.max(0, (yearsUsed / item.estimatedLifespan) * 100));
              const isArchived = item.status === "已轉售" || item.status === "已捐贈";

              return (
                <Link 
                  key={item.id}
                  href={`/passport?id=${item.id}`}
                  className="group bg-white border border-stone-200/80 hover:border-[#3D694F] rounded-2xl overflow-hidden transition-all flex flex-col justify-between shadow-sm hover:shadow-md"
                >
                  <div>
                    {/* Cover photo */}
                    <div className="h-44 bg-stone-50/60 p-2 relative overflow-hidden flex items-center justify-center border-b border-stone-200/60">
                      {item.coverPhoto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={item.coverPhoto} 
                          alt={item.name} 
                          className="w-full h-full object-contain group-hover:scale-102 transition-transform duration-300"
                        />
                      ) : (
                        <div className="text-center text-stone-400 flex flex-col items-center">
                          <ShoppingBag className="w-9 h-9 stroke-[1.2] text-stone-300 mb-1" />
                          <span className="text-[9px] text-stone-400 font-bold uppercase tracking-wider">{item.category}</span>
                        </div>
                      )}
                      
                      {/* Status badge */}
                      <div className="absolute top-3 left-3">
                        <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border backdrop-blur-md ${
                          item.status === "良好" 
                            ? "bg-[#EAF2EC] text-[#2C4D38] border-[#D0E2D5]"
                            : item.status === "小故障"
                            ? "bg-[#FFF9E6] text-[#805B00] border-[#FFE9B3]"
                            : item.status === "很少使用"
                            ? "bg-[#EDF5FC] text-[#1A4F7A] border-[#D1E6F7]"
                            : item.status === "已損壞"
                            ? "bg-[#FDF2F2] text-[#9B1C1C] border-[#FBD5D5]"
                            : "bg-stone-100 text-stone-605 text-stone-600 border-stone-300"
                        }`}>
                          {item.status}
                        </span>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={(e) => handleDeleteItem(item.id, e)}
                        className="absolute top-3 right-3 p-1.5 bg-white hover:bg-red-55 hover:text-red-700 text-stone-400 rounded-lg border border-stone-200/60 opacity-0 group-hover:opacity-100 transition-opacity"
                        title="刪除數位履歷"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Card Content */}
                    <div className="p-5">
                      <div className="text-stone-400 text-[10px] font-bold uppercase tracking-wider mb-1">{item.category}</div>
                      <h3 className="font-bold text-base text-stone-850 group-hover:text-[#3D694F] transition-colors line-clamp-1">
                        {item.name}
                      </h3>

                      {/* Progress bar */}
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] text-stone-550 text-stone-500 mb-1">
                          <span>使用年限履歷</span>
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

                  {/* Card Footer */}
                  <div className="px-5 py-3 border-t border-stone-100 bg-[#FAF9F6] text-xs flex justify-between items-center text-stone-500">
                    <span>製造碳排: <b className="text-stone-700">{item.estimatedCarbonFootprint} kg CO₂</b></span>
                    <span className="text-[#3D694F] font-bold group-hover:underline flex items-center gap-0.5">
                      開啟履歷 <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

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

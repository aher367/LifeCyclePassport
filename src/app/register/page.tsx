"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft,
  Plus, 
  Sparkles, 
  RefreshCw,
  X,
  Camera,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import * as storage from "@/lib/storageHelper";
import Navigation from "@/components/Navigation";

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState("家電");
  const [customCategory, setCustomCategory] = useState("");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [coverPhoto, setCoverPhoto] = useState("");

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Image Upload handler
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverPhoto(reader.result as string);
        showToast("相片上傳成功，已加入封面預覽");
      };
      reader.readAsDataURL(file);
    }
  };

  // Add Item Submit
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const finalCategory = category === "自訂" ? customCategory.trim() : category;
    if (category === "自訂" && !customCategory.trim()) {
      showToast("請輸入自訂類別名稱", "error");
      return;
    }

    setLoading(true);
    showToast("正在透過 AI 分析生成數位生命履歷...", "info");

    try {
      const res = await fetch("/api/v1/passport/autocomplete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          category: finalCategory,
          purchaseDate,
        }),
      });

      if (!res.ok) {
        throw new Error("API Route 呼叫失敗");
      }

      const aiData = await res.json();

      const newItem: storage.ItemPassport = {
        id: Math.random().toString(36).substring(2) + Date.now().toString(36),
        name,
        category: finalCategory,
        purchaseDate,
        coverPhoto,
        estimatedLifespan: aiData.estimated_lifespan || 5,
        estimatedCarbonFootprint: aiData.estimated_carbon_footprint || 40.0,
        status: "良好",
      };

      storage.addPassport(newItem, aiData.proactive_advice);
      
      showToast(`成功建立 ${name} 的數位履歷！`, "success");
      
      // Delay navigation slightly to let user see success toast
      setTimeout(() => {
        router.push("/library");
      }, 1000);
      
    } catch (err) {
      console.error(err);
      
      // Fallback
      const fallbackItem: storage.ItemPassport = {
        id: Math.random().toString(36).substring(2) + Date.now().toString(36),
        name,
        category: finalCategory,
        purchaseDate,
        coverPhoto,
        estimatedLifespan: (finalCategory === "家電" || finalCategory === "3C") ? 6 : finalCategory === "家具" ? 10 : 12,
        estimatedCarbonFootprint: (finalCategory === "家電" || finalCategory === "3C") ? 50.0 : finalCategory === "家具" ? 110.0 : 80.0,
        status: "良好",
      };
      storage.addPassport(fallbackItem, "數位生命履歷建立，物品狀態設定為 良好。建議定期保養以發揮最佳效能。");
      showToast("已使用預設規格建立護照", "success");
      
      setTimeout(() => {
        router.push("/library");
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      {/* Navigation supplying desktop header actions */}
      <Navigation>
        <Link 
          href="/library" 
          className="py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>返回資產庫</span>
        </Link>
      </Navigation>

      {/* Mobile Top Header */}
      <header className="md:hidden border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="px-4 py-3.5 flex items-center gap-3">
          <Link 
            href="/library" 
            className="p-1.5 rounded-lg bg-white border border-stone-250 text-stone-500 hover:text-stone-800 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
          <span className="font-bold text-sm text-stone-855">啟動新護照</span>
        </div>
      </header>

      {/* Outer Wrapper Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24 lg:pb-8 flex-1 animate-fade-in flex items-center justify-center">
        
        <div className="bg-white border border-stone-200/80 p-6 sm:p-8 rounded-3xl w-full max-w-xl shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-base font-bold text-stone-800 flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 text-[#3D694F]" />
              建立產品護照
            </h2>
            <p className="text-xs text-stone-500">
              輸入新添購或想列管的家庭物品。AI 永續引擎會自動估算其材質排碳與健康壽命。
            </p>
          </div>

          <form onSubmit={handleAddItem} className="space-y-5">
            {/* Cover photo upload button */}
            <div className="flex flex-col items-center justify-center gap-3">
              <div className="w-28 h-28 bg-[#FAF9F6] border border-stone-250 rounded-2xl overflow-hidden flex items-center justify-center relative shadow-sm">
                {coverPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={coverPhoto} alt="預覽封面" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-7 h-7 text-stone-400 stroke-[1.2]" />
                )}
                
                {coverPhoto && (
                  <button
                    type="button"
                    onClick={() => setCoverPhoto("")}
                    className="absolute top-1.5 right-1.5 p-1 bg-white hover:bg-stone-50 text-stone-500 rounded-md border border-stone-200/80 shadow-sm"
                    title="移除相片"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <label className="cursor-pointer py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 transition-all rounded-xl text-xs font-bold shadow-sm">
                <span>上傳物品相片</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleImageChange} 
                />
              </label>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-stone-550 text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                  1. 物品名稱 (型號)
                </label>
                <input
                  type="text"
                  required
                  placeholder="例如：Dyson V12 乾溼吸塵器、捷安特單車"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-stone-250 rounded-xl py-2.5 px-3.5 text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-stone-550 text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                    2. 類別
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-250 rounded-xl py-2.5 px-3.5 text-[#3D694F] focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-xs font-bold cursor-pointer"
                  >
                    <option value="家電">家電</option>
                    <option value="家具">家具</option>
                    <option value="3C">3C</option>
                    <option value="交通工具">交通工具</option>
                    <option value="自訂">自訂...</option>
                  </select>

                  {category === "自訂" && (
                    <div className="mt-2.5 animate-fade-in">
                      <input
                        type="text"
                        required
                        placeholder="請輸入自訂類別 (如: 衣物)"
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="w-full bg-[#FAF9F6] border border-stone-250 rounded-xl py-2 px-3 text-stone-850 placeholder-stone-400 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-[11px] font-medium"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-stone-550 text-[10px] font-extrabold uppercase tracking-wider mb-1.5">
                    3. 購入日期
                  </label>
                  <input
                    type="date"
                    required
                    value={purchaseDate}
                    onChange={(e) => setPurchaseDate(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-250 rounded-xl py-2.5 px-3.5 text-stone-800 focus:outline-none focus:border-[#3D694F] focus:ring-1 focus:ring-[#3D694F] text-xs font-bold cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="w-full py-3 bg-[#3D694F] hover:bg-[#325641] disabled:bg-[#3D694F]/60 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm mt-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  AI 正在分析生成中...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  啟動產品護照
                </>
              )}
            </button>
          </form>
        </div>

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

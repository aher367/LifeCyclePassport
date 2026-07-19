"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Leaf, 
  Send,
  Handshake,
  MessageSquare,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Plus,
  X,
  Search,
  Camera
} from "lucide-react";
import * as storage from "@/lib/storageHelper";
import Navigation from "@/components/Navigation";

export default function SharingScreen() {
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  // Posts State
  const [posts, setPosts] = useState<any[]>([]);

  // Public Comments State
  const [comments, setComments] = useState<Record<string, string[]>>({});

  const [inputComments, setInputComments] = useState<Record<string, string>>({});

  // Search & Filter & Sort States
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<"all" | "borrow" | "giveaway" | "sale">("all");
  const [sortOption, setSortOption] = useState<"time" | "distance">("time");
  const [helpableOnly, setHelpableOnly] = useState(false);

  // Create Post Form States
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [postType, setPostType] = useState<"borrow" | "giveaway" | "sale">("borrow");
  const [postTitle, setPostTitle] = useState("");
  const [postDesc, setPostDesc] = useState("");
  const [postAuthor, setPostAuthor] = useState("您");
  const [postPhoto, setPostPhoto] = useState("");
  const [postCategoryGroup, setPostCategoryGroup] = useState("家電");

  // Load comments and posts from LocalStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Load comments
      const storedComments = localStorage.getItem("greencycle_passport_comments");
      if (storedComments) {
        setComments(JSON.parse(storedComments));
      } else {
        const emptyComments = { drill: [], books: [], bicycle: [] };
        setComments(emptyComments);
        localStorage.setItem("greencycle_passport_comments", JSON.stringify(emptyComments));
      }

      // Load posts
      const storedPosts = localStorage.getItem("greencycle_passport_posts");
      if (storedPosts) {
        setPosts(JSON.parse(storedPosts));
      } else {
        setPosts([]);
      }
    }
  }, []);

  // Listen to URL search parameter changes dynamically to support jumping even if already on the page
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleUrlChange = () => {
        const urlParams = new URLSearchParams(window.location.search);
        
        // 1. Handle search query
        const searchParam = urlParams.get("search");
        if (searchParam) {
          setSearchQuery(searchParam);
          const newUrl = window.location.pathname;
          window.history.replaceState({}, "", newUrl);
        }

        // 2. Handle postId direct jump (scroll and flash highlight)
        const postIdParam = urlParams.get("postId");
        if (postIdParam) {
          setTimeout(() => {
            const element = document.getElementById(`post-card-${postIdParam}`);
            if (element) {
              element.scrollIntoView({ behavior: "smooth", block: "center" });
              element.classList.add("ring-4", "ring-[#3D694F]", "ring-offset-2");
              setTimeout(() => {
                element.classList.remove("ring-4", "ring-[#3D694F]", "ring-offset-2");
              }, 3000);
            }
          }, 300);
          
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

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Check matching items in user's library dynamically (using semantic keyword comparison)
  const getMatchingItemsText = (postTitle: string, postDesc: string, categoryGroup: string) => {
    if (!categoryGroup) return null;
    const titleLower = postTitle.toLowerCase();
    const descLower = postDesc.toLowerCase();
    const userItems = storage.getItems();
    
    const matches = userItems.filter(it => {
      // Broad category group must match as auxiliary check
      if (it.category !== categoryGroup) return false;
      // Status must be usable
      if (it.status !== "良好" && it.status !== "很少使用") return false;
      
      const itemNameLower = it.name.toLowerCase();

      // Check specific keyword mappings
      if (titleLower.includes("電鑽") || descLower.includes("電鑽") || titleLower.includes("起子") || descLower.includes("起子")) {
        return itemNameLower.includes("電鑽") || itemNameLower.includes("起子");
      }
      if (titleLower.includes("單車") || descLower.includes("單車") || titleLower.includes("自行車") || descLower.includes("自行車") || titleLower.includes("滑板車") || descLower.includes("滑板車")) {
        return itemNameLower.includes("單車") || itemNameLower.includes("自行車") || itemNameLower.includes("滑板車");
      }
      if (titleLower.includes("遊戲") || descLower.includes("遊戲") || titleLower.includes("卡帶") || descLower.includes("卡帶")) {
        return itemNameLower.includes("遊戲") || itemNameLower.includes("卡帶");
      }
      if (titleLower.includes("switch") || descLower.includes("switch")) {
        return itemNameLower.includes("switch");
      }
      if (titleLower.includes("掛燙機") || descLower.includes("掛燙機") || titleLower.includes("熨斗") || descLower.includes("熨斗")) {
        return itemNameLower.includes("掛燙機") || itemNameLower.includes("熨斗");
      }
      
      // Fallback substring check
      return itemNameLower.split(/\s+/).some(w => w.length > 1 && (titleLower.includes(w) || descLower.includes(w)));
    });

    if (matches.length > 0) {
      return matches.map(it => it.name).join("、");
    }
    return null;
  };

  // Submit public comment
  const handleAddComment = (postId: string) => {
    const text = inputComments[postId]?.trim();
    if (!text) return;

    const currentList = comments[postId] || [];
    const updatedComments = {
      ...comments,
      [postId]: [...currentList, `您（我）：${text}`]
    };
    
    setComments(updatedComments);
    localStorage.setItem("greencycle_passport_comments", JSON.stringify(updatedComments));

    setInputComments(prev => ({
      ...prev,
      [postId]: ""
    }));

    showToast("留言成功發布！");
  };

  // Create Post Submit Handler
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postDesc.trim()) return;

    const newPost = {
      id: "post-" + Date.now(),
      type: postType,
      title: postTitle.trim(),
      description: postDesc.trim(),
      distance: "0m (您)",
      author: postAuthor.trim() || "您",
      category: postType === "borrow" ? "尋借物資" : postType === "giveaway" ? "贈送物資" : "二手買賣",
      categoryGroup: postCategoryGroup,
      coverPhoto: postPhoto,
      time: "剛剛",
      timestamp: Date.now()
    };

    // Update posts state and LocalStorage
    const updatedPosts = [newPost, ...posts];
    setPosts(updatedPosts);
    localStorage.setItem("greencycle_passport_posts", JSON.stringify(updatedPosts));

    // Initialize empty comment board for the new post
    const updatedComments = {
      ...comments,
      [newPost.id]: []
    };
    setComments(updatedComments);
    localStorage.setItem("greencycle_passport_comments", JSON.stringify(updatedComments));

    // Reset Form
    setPostTitle("");
    setPostDesc("");
    setPostAuthor("您");
    setPostPhoto("");
    setPostCategoryGroup("家電");
    setIsCreatePostOpen(false);

    showToast("共享貼文成功發布至牆上！", "success");
  };

  // Render helper for comments list
  const renderComments = (postId: string) => {
    const list = comments[postId] || [];
    if (list.length > 0) {
      return list.map((c, i) => (
        <div key={i} className="bg-stone-50 p-2 rounded-lg text-stone-600 leading-relaxed border border-stone-200/50">
          {c}
        </div>
      ));
    }
    return (
      <div className="text-stone-400 text-center py-2.5 text-[9.5px] italic">
        目前尚無留言。請在下方輸入框寫留言。
      </div>
    );
  };

  // Handle local image file upload base64 parse
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPostPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Dynamic filter and sorting flow
  const filteredPosts = posts.filter(post => {
    // 1. Keyword search filter
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      post.description.toLowerCase().includes(searchQuery.toLowerCase());

    // 2. Tab category type filter
    const matchesCategory = 
      filterCategory === "all" || 
      post.type === filterCategory;

    // 3. Matchable asset filter (only borrow requests)
    if (helpableOnly) {
      if (post.type !== "borrow") return false;
      if (!getMatchingItemsText(post.title, post.description, post.categoryGroup)) {
        return false;
      }
    }

    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    // 4. Sort Options
    if (sortOption === "distance") {
      const getDist = (distStr: string) => {
        const val = parseInt(distStr);
        return isNaN(val) ? 0 : val;
      };
      return getDist(a.distance) - getDist(b.distance);
    } else {
      // Newest posts first (using timestamp)
      const timeA = (a as any).timestamp || 0;
      const timeB = (b as any).timestamp || 0;
      return timeB - timeA;
    }
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      {/* Navigation */}
      <Navigation>
        <Link 
          href="/chat" 
          className="py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
        >
          <MessageSquare className="w-3.5 h-3.5 text-[#3D694F]" />
          <span>進入聊聊信箱</span>
        </Link>
      </Navigation>

      {/* Mobile Top Header */}
      <header className="md:hidden border-b border-stone-200 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm text-stone-855">社區共享互助</span>
            <span className="px-1.5 py-0.5 rounded bg-[#EAF2EC] text-[8px] font-bold text-[#2C4D38] uppercase">循環牆</span>
          </div>
        </div>
      </header>

      {/* Outer Wrapper Main Container */}
      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-6 pb-24 lg:pb-8 flex-1 space-y-6 animate-fade-in">
        
        {/* Header Title with 我要發文 button */}
        <div className="flex justify-between items-center border-b border-stone-200/50 pb-4">
          <div className="space-y-1.5">
            <h2 className="text-base font-bold text-stone-800 flex items-center gap-2">
              <Handshake className="w-5 h-5 text-[#3D694F]" /> 鄰里物資循環牆
            </h2>
            <p className="text-xs text-stone-500">
              由 AI 智慧媒合與地圖定位技術驅動的社區共享與物資互助中心，減少家庭物品重複購置與閒置。
            </p>
          </div>
          <button
            onClick={() => setIsCreatePostOpen(true)}
            className="py-2 px-4 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md hover:shadow-lg transform active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" /> 我要發文
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="bg-white border border-stone-200/80 p-5 rounded-3xl space-y-4 shadow-sm">
          <div className="flex flex-col md:flex-row gap-3">
            {/* Search Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="搜尋貼文標題或說明..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl pl-9 pr-4 py-2 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F]"
              />
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            </div>

            {/* Category Selector Dropdown */}
            <div className="w-full md:w-44">
              <select
                value={filterCategory}
                onChange={e => setFilterCategory(e.target.value as any)}
                className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-700 focus:outline-none focus:border-[#3D694F] font-bold cursor-pointer"
              >
                <option value="all">所有類型</option>
                <option value="borrow">🔧 尋借物資</option>
                <option value="giveaway">🎁 贈送物資</option>
                <option value="sale">🏷️ 二手買賣</option>
              </select>
            </div>

            {/* Sort Selector Dropdown */}
            <div className="w-full md:w-44">
              <select
                value={sortOption}
                onChange={e => setSortOption(e.target.value as any)}
                className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-700 focus:outline-none focus:border-[#3D694F] font-bold cursor-pointer"
              >
                <option value="time">依時間排序</option>
                <option value="distance">依距離排序</option>
              </select>
            </div>
          </div>

          {/* Filter Checkbox Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-stone-100 pt-3 gap-2">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={helpableOnly}
                onChange={e => setHelpableOnly(e.target.checked)}
                className="w-4 h-4 rounded text-[#3D694F] focus:ring-[#3D694F] border-stone-300 cursor-pointer"
              />
              <span className="text-xs text-stone-600 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#3D694F] animate-pulse" />
                只看我可以出借幫忙的物資需求
              </span>
            </label>
            
            {helpableOnly && (
              <span className="text-[10px] text-[#3D694F] font-bold bg-[#EAF2EC] px-2 py-0.5 rounded-lg border border-[#C5DFCC] self-start sm:self-auto">
                AI 已完成與您資產庫類別比對
              </span>
            )}
          </div>
        </div>

        {/* Conditional Layout rendering depending on filtered posts list presence */}
        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
            {filteredPosts.map((post) => (
              <div key={post.id} id={`post-card-${post.id}`} className="bg-white border border-stone-200/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between space-y-4 animate-scale-up transition-all duration-500">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <span className={`px-2 py-0.5 text-[8.5px] font-bold rounded uppercase ${
                      post.type === "borrow" 
                        ? "bg-amber-50 text-amber-700" 
                        : post.type === "giveaway"
                        ? "bg-emerald-50 text-[#3D694F]"
                        : "bg-purple-50 text-purple-700"
                    }`}>
                      {post.type === "borrow" ? "🔧 尋借物資" : post.type === "giveaway" ? "🎁 贈送物資" : "🏷️ 二手買賣"}
                    </span>
                    <span className="text-[10px] text-stone-400 font-mono">{post.time}</span>
                  </div>

                  {/* Render uploaded base64 / default photo banner */}
                  {post.coverPhoto && (
                    <div className="w-full h-36 bg-stone-50/60 p-2 rounded-2xl overflow-hidden border border-stone-150 shadow-inner flex items-center justify-center">
                      <img src={post.coverPhoto} alt={post.title} className="w-full h-full object-contain" />
                    </div>
                  )}
                  
                  <div>
                    <h4 className="font-bold text-sm text-stone-850 text-stone-800">{post.title}</h4>
                    <p className="text-xs text-stone-500 leading-relaxed mt-1">
                      {post.description}
                    </p>

                    {/* Neighbor profile & Chat button */}
                    <div className="flex justify-between items-center mt-3 pt-2 border-t border-stone-100 text-[10px] text-stone-500">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        <span>距離 {post.distance} · {post.author}</span>
                      </div>
                      <Link 
                        href={`/chat?partner=${encodeURIComponent(post.author)}`}
                        className="py-1 px-2.5 bg-[#EAF2EC] hover:bg-[#DCECE0] text-[#2C4D38] rounded-xl text-[9px] font-bold transition-all flex items-center gap-1 shadow-sm border border-[#C5DFCC]"
                      >
                        私訊聯絡
                      </Link>
                    </div>
                  </div>

                  {/* AI Match Suggestion Banner (Dynamic check) */}
                  {post.type === "borrow" && getMatchingItemsText(post.title, post.description, post.categoryGroup) && (
                    <div className="p-3 bg-[#EAF2EC] border border-[#C5DFCC] text-[#2C4D38] rounded-2xl mt-2 flex gap-2 animate-fade-in">
                      <Sparkles className="w-4 h-4 text-[#3D694F] flex-shrink-0 mt-0.5 animate-pulse" />
                      <div className="space-y-1">
                        <div className="font-bold text-[10.5px]">AI 智慧媒合提示</div>
                        <p className="text-[9.5px] text-stone-600 leading-normal">
                          偵測到您的資產庫中有閒置的對應物品（{getMatchingItemsText(post.title, post.description, post.categoryGroup)}）。建議點擊右下角「私訊聯絡」與鄰居對接，活化閒置資產並減碳！
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Public Comments Section */}
                <div className="border-t border-stone-100 pt-3 space-y-2">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">💬 社區留言板 ({(comments[post.id] || []).length})</h5>
                  <div className="space-y-1.5 max-h-24 overflow-y-auto text-[10px]">
                    {renderComments(post.id)}
                  </div>
                  <div className="flex gap-1.5 mt-2">
                    <input
                      type="text"
                      placeholder="寫留言..."
                      value={inputComments[post.id] || ""}
                      onChange={e => setInputComments(prev => ({ ...prev, [post.id]: e.target.value }))}
                      onKeyDown={e => e.key === "Enter" && handleAddComment(post.id)}
                      className="flex-1 bg-[#FAF9F6] border border-stone-250 rounded-xl px-2.5 py-1 text-[10px] text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F]"
                    />
                    <button 
                      onClick={() => handleAddComment(post.id)}
                      className="p-1.5 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-600 rounded-xl transition-all"
                      title="送出留言"
                    >
                      <Send className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-stone-200/80 p-12 rounded-3xl text-center space-y-4 max-w-lg mx-auto shadow-sm mt-8 animate-fade-in">
            <Handshake className="w-12 h-12 mx-auto text-stone-400 opacity-60" />
            <h3 className="font-bold text-stone-700 text-sm">社區物資共享牆目前為空</h3>
            <p className="text-xs text-stone-505 text-stone-500 leading-relaxed">
              目前社區共享牆上沒有任何求借或贈送貼文。
            </p>
          </div>
        )}
      </main>

      {/* 我要發文 Create Post Dialog Modal */}
      {isCreatePostOpen && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-stone-200 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl relative animate-scale-up max-h-[90vh] overflow-y-auto">
            
            {/* Modal Close Button */}
            <button 
              onClick={() => setIsCreatePostOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-stone-100 text-stone-500 hover:text-stone-800 border border-stone-200 z-10"
              title="關閉"
            >
              <X className="w-4 h-4" />
            </button>

            <form onSubmit={handleCreatePost} className="p-6 space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-stone-850 flex items-center gap-2">
                  <Handshake className="w-5 h-5 text-[#3D694F]" /> 發布社區共享貼文
                </h3>
                <p className="text-xs text-stone-500">向附近鄰里發布尋借或贈送物資訊息，啟動綠色循環生活。</p>
              </div>

              <div className="space-y-4">
                {/* 1. Post Type Option */}
                <div>
                  <label className="block text-stone-550 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    1. 貼文類型
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPostType("borrow")}
                      className={`py-2 text-xs font-bold rounded-xl border text-center transition-all ${
                        postType === "borrow"
                          ? "bg-amber-50 border-amber-500 text-amber-700 shadow-sm"
                          : "bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-500"
                      }`}
                    >
                      🔧 尋借物資
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostType("giveaway")}
                      className={`py-2 text-xs font-bold rounded-xl border text-center transition-all ${
                        postType === "giveaway"
                          ? "bg-emerald-50 border-[#3D694F] text-[#2C4D38] shadow-sm"
                          : "bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-500"
                      }`}
                    >
                      🎁 贈送物資
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostType("sale")}
                      className={`py-2 text-xs font-bold rounded-xl border text-center transition-all ${
                        postType === "sale"
                          ? "bg-purple-50 border-purple-500 text-purple-700 shadow-sm"
                          : "bg-stone-50 border-stone-200 hover:bg-stone-100 text-stone-500"
                      }`}
                    >
                      🏷️ 二手買賣
                    </button>
                  </div>
                </div>

                {/* 2. Item Name */}
                <div>
                  <label className="block text-stone-550 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    2. 物品名稱 / 尋求標題
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={postType === "borrow" ? "例如：借用除濕機 2 天" : "例如：免費贈送雙人實木餐桌"}
                    value={postTitle}
                    onChange={e => setPostTitle(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl py-2 px-3.5 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-[#3D694F]"
                  />
                </div>

                {/* 3. Description */}
                <div>
                  <label className="block text-stone-550 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    3. 詳細說明
                  </label>
                  <textarea
                    required
                    placeholder={postType === "borrow" 
                      ? "請填寫借用時間、使用目的、物品的規格與借用要求..." 
                      : postType === "giveaway"
                      ? "請填寫物品的新舊程度、功能狀態描述、是否提供協助搬運與面交地點..."
                      : "請填寫欲售金額、使用狀況、功能是否正常以及面交地點..."}
                    value={postDesc}
                    onChange={e => setPostDesc(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl p-2.5 text-xs text-stone-850 placeholder-stone-400 focus:outline-none focus:border-[#3D694F] h-20 resize-none"
                  />
                </div>

                {/* 4. Photo upload (with preview) */}
                <div>
                  <label className="block text-stone-550 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    4. 上傳物品照片 (選填)
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer py-1.5 px-3 bg-white border border-stone-200 hover:border-stone-300 text-stone-600 hover:text-stone-855 transition-all rounded-xl text-xs font-bold shadow-sm">
                      <span>上傳相片</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleFileChange} 
                      />
                    </label>
                    {postPhoto && (
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-stone-205 border-stone-200 shadow-sm flex-shrink-0 animate-fade-in">
                        <img src={postPhoto} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setPostPhoto("")}
                          className="absolute -top-1 -right-1 p-0.5 rounded-full bg-stone-900 text-white border border-white hover:bg-stone-700"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* 5. Implied Category group */}
                <div>
                  <label className="block text-stone-550 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    5. 對照資產分類群組 (利於鄰里 AI 智慧媒合)
                  </label>
                  <select
                    value={postCategoryGroup}
                    onChange={e => setPostCategoryGroup(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl px-3 py-2 text-xs text-stone-700 focus:outline-none focus:border-[#3D694F] font-bold cursor-pointer"
                  >
                    <option value="家電">家電</option>
                    <option value="家具">家具</option>
                    <option value="3C">3C</option>
                    <option value="交通工具">交通工具</option>
                    <option value="其他">其他</option>
                  </select>
                </div>

                {/* 6. Author name */}
                <div>
                  <label className="block text-stone-550 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    6. 您的稱呼
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="例如：您（我）、張先生、王同學"
                    value={postAuthor}
                    onChange={e => setPostAuthor(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl py-2 px-3 text-xs text-stone-800 focus:outline-none focus:border-[#3D694F]"
                  />
                </div>

                {/* Submission Button */}
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#3D694F] hover:bg-[#325641] text-white rounded-xl text-xs font-bold transition-all shadow-md mt-2 flex items-center justify-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> 發布至物資循環牆
                </button>
              </div>
            </form>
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
              : "bg-white border-stone-200 text-[#555] text-stone-700"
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

export interface ItemPassport {
  id: string;
  name: string;
  category: string;
  purchaseDate: string;
  coverPhoto: string; // Base64 string or URL string
  estimatedLifespan: number; // in years
  estimatedCarbonFootprint: number; // in kg CO2
  status: "良好" | "小故障" | "很少使用" | "已損壞" | "已轉售" | "已捐贈";
}

export interface TimelineEvent {
  id: string;
  itemId: string;
  eventDate: string;
  eventName: string;
  eventType: "入庫" | "保固" | "維修" | "保養" | "轉售" | "回收";
  eventNote: string;
  carbonSavingContrib: number; // in kg CO2
}

const ITEMS_KEY = "greencycle_passport_items";
const EVENTS_KEY = "greencycle_passport_events";
const COMMENTS_KEY = "greencycle_passport_comments";
const CHATS_KEY = "greencycle_passport_chats";
const POSTS_KEY = "greencycle_passport_posts";
const NOTIFICATIONS_KEY = "greencycle_passport_notifications";

export const getItems = (): ItemPassport[] => {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(ITEMS_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const saveItems = (items: ItemPassport[]): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(ITEMS_KEY, JSON.stringify(items));
};

export const getEvents = (): TimelineEvent[] => {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(EVENTS_KEY);
  return raw ? JSON.parse(raw) : [];
};

export const saveEvents = (events: TimelineEvent[]): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
};

export const getItemById = (id: string): ItemPassport | undefined => {
  return getItems().find(item => item.id === id);
};

export const getEventsByItemId = (itemId: string): TimelineEvent[] => {
  return getEvents()
    .filter(event => event.itemId === itemId)
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
};

export const addPassport = (item: ItemPassport, initialAdvice?: string): void => {
  const items = getItems();
  items.push(item);
  saveItems(items);

  // Add initial "入庫" event
  const initialEvent: TimelineEvent = {
    id: typeof crypto.randomUUID === "function" ? crypto.randomUUID() : Math.random().toString(36).substring(2),
    itemId: item.id,
    eventDate: item.purchaseDate,
    eventName: "購買入庫",
    eventType: "入庫",
    eventNote: initialAdvice || "數位生命履歷建立，物品狀態設定為 良好",
    carbonSavingContrib: 0
  };
  
  const events = getEvents();
  events.push(initialEvent);
  saveEvents(events);
};

export const updateItemStatus = (itemId: string, status: ItemPassport["status"]): void => {
  const items = getItems();
  const index = items.findIndex(item => item.id === itemId);
  if (index !== -1) {
    items[index].status = status;
    saveItems(items);
  }
};

export const addTimelineEvent = (event: TimelineEvent): void => {
  const events = getEvents();
  events.push(event);
  saveEvents(events);
};

export const deleteItem = (itemId: string): void => {
  const items = getItems().filter(item => item.id !== itemId);
  const events = getEvents().filter(event => event.itemId !== itemId);
  saveItems(items);
  saveEvents(events);
};

export const clearAllData = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ITEMS_KEY);
  localStorage.removeItem(EVENTS_KEY);
  localStorage.removeItem(COMMENTS_KEY);
  localStorage.removeItem(CHATS_KEY);
  localStorage.removeItem(POSTS_KEY);
  localStorage.removeItem(NOTIFICATIONS_KEY);
};

export const loadMockData = (): void => {
  clearAllData();

  // Logical 10 Items in Asset Library with premium Unsplash mockup photos
  const mockItems: ItemPassport[] = [
    {
      id: "mock-dyson-v12",
      name: "Dyson V12 吸塵器",
      category: "家電",
      purchaseDate: "2026-07-17",
      coverPhoto: "/Dyson V12吸塵器.jpg", 
      estimatedLifespan: 8,
      estimatedCarbonFootprint: 55.0,
      status: "良好"
    },
    {
      id: "mock-ikea-sofa",
      name: "IKEA 雙人沙發",
      category: "家具",
      purchaseDate: "2024-05-12",
      coverPhoto: "/ikea雙人沙發.jpg",
      estimatedLifespan: 10,
      estimatedCarbonFootprint: 120.0,
      status: "良好"
    },
    {
      id: "mock-giant-bike",
      name: "捷安特 Escape 3 單車",
      category: "交通工具",
      purchaseDate: "2023-09-01",
      coverPhoto: "/捷安特escape 3.jpg",
      estimatedLifespan: 15,
      estimatedCarbonFootprint: 90.0,
      status: "良好"
    },
    {
      id: "mock-macbook",
      name: "MacBook Pro 14 吋",
      category: "3C",
      purchaseDate: "2025-01-10",
      coverPhoto: "/macbook pro 14.jpg",
      estimatedLifespan: 6,
      estimatedCarbonFootprint: 280.0,
      status: "良好"
    },
    {
      id: "mock-airfryer",
      name: "飛利浦氣炸鍋 HD9240",
      category: "家電",
      purchaseDate: "2025-06-15",
      coverPhoto: "/飛利浦氣炸鍋hd9240.webp",
      estimatedLifespan: 7,
      estimatedCarbonFootprint: 40.0,
      status: "良好"
    },
    {
      id: "mock-muji-table",
      name: "MUJI 實木餐桌",
      category: "家具",
      purchaseDate: "2023-11-20",
      coverPhoto: "/muji 實木 餐桌.jpg",
      estimatedLifespan: 12,
      estimatedCarbonFootprint: 85.0,
      status: "良好"
    },
    {
      id: "mock-switch",
      name: "Nintendo Switch 主機",
      category: "3C",
      purchaseDate: "2024-12-25",
      coverPhoto: "/nintendo switch 遊戲機.jpg",
      estimatedLifespan: 5,
      estimatedCarbonFootprint: 35.0,
      status: "良好"
    },
    {
      id: "mock-scooter",
      name: "小米電動滑板車",
      category: "交通工具",
      purchaseDate: "2025-04-05",
      coverPhoto: "/小米電動滑板車.jpg",
      estimatedLifespan: 8,
      estimatedCarbonFootprint: 75.0,
      status: "很少使用"
    },
    {
      id: "mock-drill-driver",
      name: "百得鋰電衝擊起子機 (電鑽)",
      category: "家電",
      purchaseDate: "2026-02-18",
      coverPhoto: "/百得鋰電衝擊起子機.jpg",
      estimatedLifespan: 10,
      estimatedCarbonFootprint: 25.0,
      status: "良好"
    },
    {
      id: "mock-cooker",
      name: "大同十人份不鏽鋼電鍋",
      category: "家電",
      purchaseDate: "2022-10-08",
      coverPhoto: "/大同十人份不鏽鋼電鍋.jpg",
      estimatedLifespan: 15,
      estimatedCarbonFootprint: 30.0,
      status: "良好"
    }
  ];

  // Timeline Events for Items
  const mockEvents: TimelineEvent[] = [
    {
      id: "event-dyson-1",
      itemId: "mock-dyson-v12",
      eventDate: "2026-07-17",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立。AI 建議：Dyson 吸塵器的氣旋與濾網極易積灰影響吸力與壽命。建議您每 3 個月定期水洗一次後方 HEPA 濾網，預計可使電池與馬達壽命延長 2 年以上。",
      carbonSavingContrib: 0
    },
    {
      id: "event-sofa-1",
      itemId: "mock-ikea-sofa",
      eventDate: "2024-05-12",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立，物品狀態設定為 良好",
      carbonSavingContrib: 0
    },
    {
      id: "event-sofa-2",
      itemId: "mock-ikea-sofa",
      eventDate: "2025-10-15",
      eventName: "沙發皮革上油保養",
      eventType: "保養",
      eventNote: "使用環保皮革油進行全面擦拭保養，預防乾燥開裂並延長使用年限。",
      carbonSavingContrib: 24.0 
    },
    {
      id: "event-bike-1",
      itemId: "mock-giant-bike",
      eventDate: "2023-09-01",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立，物品狀態設定為 良好",
      carbonSavingContrib: 0
    },
    {
      id: "event-bike-2",
      itemId: "mock-giant-bike",
      eventDate: "2025-03-20",
      eventName: "鏈條及煞車線更換",
      eventType: "維修",
      eventNote: "因傳動損耗，前往維護中心更換不鏽鋼鏈條與煞車皮，運作恢復完全流暢。",
      carbonSavingContrib: 18.0 
    },
    {
      id: "event-mac-1",
      itemId: "mock-macbook",
      eventDate: "2025-01-10",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立。AI 建議：定期檢測電池健康度（維持在 20% - 80% 電量），避免高溫環境，可延長電池物理壽命 1.5 年以上。",
      carbonSavingContrib: 0
    },
    {
      id: "event-fryer-1",
      itemId: "mock-airfryer",
      eventDate: "2025-06-15",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立，物品狀態設定為 良好",
      carbonSavingContrib: 0
    },
    {
      id: "event-table-1",
      itemId: "mock-muji-table",
      eventDate: "2023-11-20",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立，物品狀態設定為 良好",
      carbonSavingContrib: 0
    },
    {
      id: "event-switch-1",
      itemId: "mock-switch",
      eventDate: "2024-12-25",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立，物品狀態設定為 良好",
      carbonSavingContrib: 0
    },
    {
      id: "event-scoot-1",
      itemId: "mock-scooter",
      eventDate: "2025-04-05",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立。因平時以捷運代步為主，滑板車設定為 很少使用。",
      carbonSavingContrib: 0
    },
    {
      id: "event-drill-1",
      itemId: "mock-drill-driver",
      eventDate: "2026-02-18",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立，起子機狀態設定為 良好",
      carbonSavingContrib: 0
    },
    {
      id: "event-cooker-1",
      itemId: "mock-cooker",
      eventDate: "2022-10-08",
      eventName: "購買入庫",
      eventType: "入庫",
      eventNote: "產品護照建立，電鍋狀態設定為 良好",
      carbonSavingContrib: 0
    }
  ];

  saveItems(mockItems);
  saveEvents(mockEvents);

  // Load Mock Comments for the 10 Posts
  const mockComments = {
    "drill": [
      "張先生：這個型號力道很夠，組裝家具超快！",
      "陳先生：真的希望能借到，感恩！"
    ],
    "books": [
      "黃媽媽：排隊！希望可以索取給我家老二看，感謝分享好書！",
      "趙小姐：恐龍繪本超棒，孩子一定很喜歡。"
    ],
    "sale-sofa": [
      "周小姐：請問大概需要什麼車型載？",
      "吳先生：一般五門休旅車後座折疊後就載得下喔！"
    ],
    "bicycle": [
      "王同學：週末天氣看來很好，希望能騎著踏青，會好好愛護的！"
    ],
    "camp-tent": [
      "林先生：大推李先生，他人很好，之前跟他借過東西還非常乾淨！"
    ],
    "coffee-pot": [
      "許小姐：排隊！最近剛好在學手沖，希望能有機會獲得，謝謝張小姐！"
    ],
    "apple-pencil": [],
    "steamer": [],
    "bike-lock": [],
    "switch-game": [
      "丁同學：這個遊戲片真的超推，聚會保證笑聲不斷！"
    ]
  };
  localStorage.setItem(COMMENTS_KEY, JSON.stringify(mockComments));

  // Load Mock Chats
  const mockChats = {
    "陳先生": [
      { id: "1", sender: "user", text: "您好！看到您正在尋求借用『衝擊電鑽』，我名下剛好有一台閒置的『百得鋰電衝擊起子機 (電鑽)』可以借給您喔！", time: "昨日 14:15", timestamp: Date.now() - 3600000 * 30 },
      { id: "2", sender: "neighbor", text: "哇！真的太感謝您了，您幫了我大忙！請問我下午方便過去跟您拿嗎？", time: "昨日 14:20", timestamp: Date.now() - 3600000 * 29.9 },
      { id: "3", sender: "user", text: "沒問題，我下午三點後都在家，您可以直接過來拿。", time: "昨日 14:22", timestamp: Date.now() - 3600000 * 29.8 },
      { id: "4", sender: "neighbor", text: "好的，那我就下午三點準時過去找您拿，非常感謝您的熱心幫忙！", time: "昨日 14:25", timestamp: Date.now() - 3600000 * 29.7 }
    ],
    "林媽媽": [
      { id: "1", sender: "user", text: "您好！看到您想贈送『兒童恐龍立體繪本』，我想索取給我家小朋友看，延續書籍的壽命！", time: "昨日 15:10", timestamp: Date.now() - 3600000 * 28 },
      { id: "2", sender: "neighbor", text: "您好！沒問題喔，目前您排在第一順位。如果您明天晚上能自取，我就優先留給您！", time: "昨日 15:20", timestamp: Date.now() - 3600000 * 27.9 },
      { id: "3", sender: "user", text: "太好了！那我明天晚上七點過去找您拿，方便跟您約在中庭警衛室嗎？", time: "昨日 15:25", timestamp: Date.now() - 3600000 * 27.8 },
      { id: "4", sender: "neighbor", text: "好的，沒問題！明天晚上七點見！", time: "昨日 15:30", timestamp: Date.now() - 3600000 * 27.7 }
    ],
    "王同學": [
      { id: "1", sender: "user", text: "嗨！看到您週末需要借用『公路單車』，我這有一台『捷安特 Escape 3 單車』週末有空檔，可以借給您騎喔！", time: "昨日 18:00", timestamp: Date.now() - 3600000 * 20 },
      { id: "2", sender: "neighbor", text: "哈囉！真的太感謝您了！想順便問一下有附大鎖或安全帽嗎？我預計星期六早上八點過去牽車，謝謝！", time: "昨日 18:30", timestamp: Date.now() - 3600000 * 19.9 },
      { id: "3", sender: "user", text: "有附大鎖跟安全帽喔！星期六早上八點見，我會先把輪胎氣打飽。", time: "昨日 18:40", timestamp: Date.now() - 3600000 * 19.8 }
    ],
    "吳先生": [
      { id: "1", sender: "user", text: "您好！看到您正在出售『九成新單人沙發』，我非常有興趣，請問這週末方便過去看實物嗎？", time: "今日 10:00", timestamp: Date.now() - 600000 },
      { id: "2", sender: "neighbor", text: "您好！方便的，我星期六下午都會在家。沙發外觀無磨損、也沒有養寵物，歡迎來看！", time: "今日 10:15", timestamp: Date.now() - 500000 }
    ]
  };
  localStorage.setItem(CHATS_KEY, JSON.stringify(mockChats));

  // Logical 10 Posts on Community sharing wall (with Unsplash illustration photos)
  const mockPosts = [
    {
      id: "drill",
      type: "borrow",
      title: "衝擊電鑽 (使用約 2 小時)",
      description: "組裝陽台花架與修補牆面需要打孔，希望能借用衝擊起子電鑽，使用完畢隨即歸還。",
      distance: "150m",
      author: "陳先生",
      category: "尋借物資",
      categoryGroup: "家電",
      time: "2小時前",
      timestamp: Date.now() - 3600000 * 2
    },
    {
      id: "books",
      type: "giveaway",
      title: "兒童恐龍立體繪本 (8成新)",
      description: "小孩長大已經不看了，內頁有輕微翻閱痕跡但無塗寫缺頁，希望送給需要的新家庭，延續書籍壽命。",
      distance: "300m",
      author: "林媽媽",
      category: "贈送物資",
      categoryGroup: "其他",
      coverPhoto: "/兒童恐龍立體繪本.jpg",
      time: "5小時前",
      timestamp: Date.now() - 3600000 * 5
    },
    {
      id: "sale-sofa",
      type: "sale",
      title: "誠售二手九成新單人沙發",
      description: "因為家裡要重新佈局所以便宜售出，使用約一年，表面無破損髒污，無寵物抓痕。欲售 NT$ 800。需自取。",
      distance: "200m",
      author: "吳先生",
      category: "二手買賣",
      categoryGroup: "家具",
      coverPhoto: "/誠售二手九成新單人沙發.jpg",
      time: "1天前",
      timestamp: Date.now() - 3600000 * 24
    },
    {
      id: "bicycle",
      type: "borrow",
      title: "借用成人公路單車 (週末 1 天)",
      description: "週末想與同學去河濱公園騎單車，希望能借用一天，會小心騎乘維護，用畢洗好歸還。",
      distance: "450m",
      author: "王同學",
      category: "尋借物資",
      categoryGroup: "交通工具",
      time: "1天前",
      timestamp: Date.now() - 3600000 * 24.1
    },
    {
      id: "camp-tent",
      type: "borrow",
      title: "露營用四人帳篷 (尋求借用 3 天)",
      description: "預計週末帶小孩去新竹體驗第一次露營，想借用一個乾淨無損壞的四人防雨帳篷，感謝！",
      distance: "600m",
      author: "李先生",
      category: "尋借物資",
      categoryGroup: "其他",
      time: "3小時前",
      timestamp: Date.now() - 3600000 * 3
    },
    {
      id: "coffee-pot",
      type: "giveaway",
      title: "全新未使用手沖咖啡細口壺",
      description: "公司尾牙抽到的禮物，因家裡已經有現成的，全新未拆封，希望能贈送給愛咖啡的鄰居。",
      distance: "120m",
      author: "張小姐",
      category: "贈送物資",
      categoryGroup: "家電",
      coverPhoto: "/手沖咖啡細口壺.jpg",
      time: "6小時前",
      timestamp: Date.now() - 3600000 * 6
    },
    {
      id: "apple-pencil",
      type: "sale",
      title: "誠購 Apple Pencil 2 代 (二手功能正常)",
      description: "上課作筆記急用，收購一支外觀不限、但感壓與功能需完全正常的二代觸控筆，預算 NT$ 1,500 左右，捷運站面交。",
      distance: "500m",
      author: "趙同學",
      category: "二手買賣",
      categoryGroup: "3C",
      time: "2天前",
      timestamp: Date.now() - 3600000 * 48
    },
    {
      id: "steamer",
      type: "borrow",
      title: "手提輕便掛燙機 (尋求借用 1 天)",
      description: "明早有非常重要的外商工作面試，襯衫收在行李箱太皺了，希望能借用手提掛燙機燙平一件衣服，用畢即歸還。",
      distance: "280m",
      author: "許小姐",
      category: "尋借物資",
      categoryGroup: "家電",
      time: "12小時前",
      timestamp: Date.now() - 3600000 * 12
    },
    {
      id: "bike-lock",
      type: "sale",
      title: "售二手八成新公路單車鏈條密碼鎖",
      description: "更換了高階指紋鎖所以便宜出清，密碼功能運作完全正常，預售 NT$ 100 面交。",
      distance: "350m",
      author: "劉先生",
      category: "二手買賣",
      categoryGroup: "交通工具",
      coverPhoto: "/公路單車鏈條密碼鎖.jpg",
      time: "3天前",
      timestamp: Date.now() - 3600000 * 72
    },
    {
      id: "switch-game",
      type: "borrow",
      title: "誠徵借用 Switch 派對遊戲片 (馬利歐賽車)",
      description: "這週末有老同學來家裡辦小聚會，希望能借用馬利歐賽車 8 遊戲片 2 天，保證妥善保管、絕無刮傷。",
      distance: "80m",
      author: "鄭先生",
      category: "尋借物資",
      categoryGroup: "3C",
      coverPhoto: "/Switch 派對遊戲片 (瑪利歐賽車).jpg",
      time: "4小時前",
      timestamp: Date.now() - 3600000 * 4
    }
  ];
  localStorage.setItem(POSTS_KEY, JSON.stringify(mockPosts));

  // Load Mock Notifications for Showcase Notification Center
  const mockNotifications = [
    {
      id: "notif-1",
      type: "chat",
      title: "鄰居吳先生已回覆您",
      description: "您好！方便的，我這週末下午都會在家。沙發外觀無磨損、也沒有養寵物，歡迎來看！",
      link: "/chat?partner=吳先生",
      read: false,
      time: "10分鐘前"
    },
    {
      id: "notif-2",
      type: "match",
      title: "鄰里出借契合提醒",
      description: "鄰居陳先生正尋求借用「衝擊電鑽」，您名下有「百得鋰電衝擊起子機 (電鑽)」符合條件！點擊直接前往查看貼文。",
      link: "/sharing?postId=drill",
      read: false,
      time: "20分鐘前"
    },
    {
      id: "notif-3",
      type: "match",
      title: "鄰里出借契合提醒",
      description: "鄰居王同學正尋求借用「公路單車」，您名下有「捷安特 Escape 3 單車」符合條件！點擊直接前往查看貼文。",
      link: "/sharing?postId=bicycle",
      read: false,
      time: "1小時前"
    }
  ];
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(mockNotifications));
};

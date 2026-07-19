export interface RepairStore {
  name: string;
  address: string;
  phone: string;
}

export interface RepairInfo {
  video_url: string;
  stores: RepairStore[];
}

export const REPAIR_DATABASE: Record<string, RepairInfo> = {
  "家電": {
    video_url: "https://www.youtube.com/watch?v=kYJjO8nZtF0", // Dyson HEPA filter cleaning video (Official)
    stores: [
      { name: "大台北專業家電維修中心", address: "台北市中山區民生東路二段120號", phone: "02-2345-6789" },
      { name: "綠色循環科技修繕坊", address: "新北市板橋區文化路一段250號", phone: "02-8200-1234" }
    ]
  },
  "3C": {
    video_url: "https://www.youtube.com/watch?v=kYJjO8nZtF0", // Dyson V12/V15 cleaning tutorial
    stores: [
      { name: "大台北專業家電維修中心", address: "台北市中山區民生東路二段120號", phone: "02-2345-6789" },
      { name: "綠色循環科技修繕坊", address: "新北市板橋區文化路一段250號", phone: "02-8200-1234" }
    ]
  },
  "家具": {
    video_url: "https://www.youtube.com/watch?v=qT39k2t8xLg", // Ask This Old House Wood Scratch Repair
    stores: [
      { name: "板橋木作家具翻新工坊", address: "新北市板橋區民生路三段88號", phone: "02-2255-9988" },
      { name: "永續家居木工修復社", address: "台北市大安區信義路四段300號", phone: "02-2700-5566" }
    ]
  },
  "交通工具": {
    video_url: "https://www.youtube.com/watch?v=MuwS_nSevy4", // Park Tool Bicycle Clean & Lube
    stores: [
      { name: "捷安特永續單車維護中心", address: "台北市內湖區瑞光路450號", phone: "02-8797-1122" },
      { name: "綠能單車保養修配廠", address: "台北市松山區南京東路五段10號", phone: "02-2766-3344" }
    ]
  },
  "其他": {
    video_url: "https://www.youtube.com/watch?v=kYJjO8nZtF0",
    stores: [
      { name: "社區二手資源再生合作社", address: "台北市萬華區中華路二段400號", phone: "02-2309-8877" }
    ]
  }
};

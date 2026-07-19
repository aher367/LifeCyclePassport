export function getOfflineDiagnose(
  name: string,
  category: string,
  description: string,
  savingPotential: number
): { diagnosis: string; savingMessage: string } {
  const desc = (description || "").toLowerCase();
  const itemName = (name || "").toLowerCase();
  
  let diagnosis = `我們收到您關於 ${name} 的故障描述：『${description || "無詳細描述"}』。初步評估這屬於 ${category} 類型的常見問題，建議拔掉電源/停止使用，先檢查外觀結構與插頭，或點選下方『推薦維修影片』獲取一步步修復指南。`;

  if (category === "家電") {
    if (desc.includes("吸力") || desc.includes("吸不到") || desc.includes("吸塵") || itemName.includes("吸塵")) {
      diagnosis = `針對 ${name} 的吸力減弱問題，建議清理主要吸頭的刷毛、更換或清洗後方的 HEPA 濾網，並確保氣旋通道無異物阻塞。`;
    } else if (desc.includes("氣炸") || desc.includes("不熱") || desc.includes("加熱") || desc.includes("溫控") || itemName.includes("氣炸")) {
      diagnosis = `針對 ${name} 的加熱問題，請檢查發熱管是否有油垢堆積，或是溫度感應器異常。建議拔掉電源，等冷卻後用軟布清潔上方加熱線圈。`;
    } else if (desc.includes("電鍋") || desc.includes("不熟") || desc.includes("保溫") || desc.includes("跳起") || itemName.includes("電鍋")) {
      diagnosis = `針對大同電鍋的煮飯異常，通常與內鍋底部的導熱度有關。請確保外鍋底部清潔無髒污，且內鍋外側無水分。若提早跳起，可能是溫控片微動開關彈片疲乏。`;
    } else if (desc.includes("掛燙") || desc.includes("水") || desc.includes("蒸氣") || desc.includes("熨斗") || itemName.includes("掛燙")) {
      diagnosis = `針對掛燙機無蒸氣或出氣孔出水不順，通常是因為水垢堵塞管路。建議使用稀釋白醋或專用除垢劑注入水箱，加熱後靜置排空以清除內部水垢。`;
    } else if (desc.includes("電源") || desc.includes("不開") || desc.includes("沒反應") || desc.includes("燈")) {
      diagnosis = `針對電源問題，請先檢查插頭與插座是否接觸不良，或是機體內部的保險絲因過載燒毀。建議使用其他電器測試插座，若仍無反應請送修檢測保險絲。`;
    } else {
      diagnosis = `針對 ${name} 的運作異常，有 80% 的機率是內部管道阻塞或主機過載保護。請先拔掉電源，清理進出風口，並靜置 30 分鐘讓馬達降溫後重試。`;
    }
  } else if (category === "3C") {
    if (desc.includes("電池") || desc.includes("充不") || desc.includes("電量") || desc.includes("電源") || desc.includes("開機")) {
      diagnosis = `針對 ${name} 的充電/電源異常，建議先更換其他充電線及充電器交叉測試。如果是老舊設備，可能是電池老化膨脹或充電插頭接觸不良。`;
    } else if (desc.includes("螢幕") || desc.includes("顯示") || desc.includes("畫面") || desc.includes("閃")) {
      diagnosis = `針對螢幕顯示異常，請檢查視訊傳輸線（HDMI/Type-C）是否鬆脫，或是顯示卡驅動程式需要更新。若面板有裂痕，則需更換螢幕總成。`;
    } else if (desc.includes("卡") || desc.includes("慢") || desc.includes("過熱") || desc.includes("當機") || desc.includes("風扇")) {
      diagnosis = `針對系統運行緩慢或發熱，建議使用除塵噴霧清理散熱風扇及出風口，並在系統中關閉不必要的啟動程式，釋放記憶體空間。`;
    } else if (desc.includes("鍵盤") || desc.includes("按鍵") || desc.includes("沒反應")) {
      diagnosis = `針對按鍵失效，若為個別按鍵沒反應，可能是鍵帽下方積灰或受潮。可以使用拔鍵器取下鍵帽，並用棉花棒沾微量酒精清理接觸點。`;
    } else {
      diagnosis = `針對 ${name} 的故障，建議先將系統更新至最新版本並重新啟動。若為硬體故障，請清潔連接埠與插槽，必要時送往鄰近專業維修中心進行檢測。`;
    }
  } else if (category === "家具") {
    if (desc.includes("沙發") || desc.includes("塌") || desc.includes("凹") || desc.includes("皮") || desc.includes("裂") || itemName.includes("沙發")) {
      diagnosis = `針對沙發皮革開裂或座墊凹陷，如果是皮革龜裂，可使用皮革修補膏進行填縫與上色保養；若是座墊塌陷，通常是底部的彈簧或皮帶疲乏，可加裝防塌支撐板緩解。`;
    } else if (desc.includes("刮") || desc.includes("木") || desc.includes("桌") || desc.includes("痕") || desc.includes("漆") || itemName.includes("桌")) {
      diagnosis = `針對木質家具的表面刮痕，可以使用同色系的木器修補筆塗抹，或用核桃仁摩擦刮痕處（核桃油可修補微細木紋），最後塗上一層木蠟油進行保養。`;
    } else if (desc.includes("鬆") || desc.includes("搖晃") || desc.includes("螺絲") || desc.includes("腳")) {
      diagnosis = `針對家具結構搖晃，請檢查各連接處的螺絲是否鬆脫，可使用起子重新鎖緊。如果是木榫鬆脫，可注入少許木工白膠後夾緊靜置 24 小時。`;
    } else {
      diagnosis = `針對 ${name} 的外觀或結構小故障，一般可使用專用家具貼皮翻新或局部上漆上油修補，能有效阻止表面受損擴大，延長使用壽命。`;
    }
  } else if (category === "交通工具") {
    if (desc.includes("鏈條") || desc.includes("異音") || desc.includes("變速") || desc.includes("齒輪") || itemName.includes("單車") || itemName.includes("自行車")) {
      diagnosis = `針對單車傳動異音，有很高機率是鏈條缺油或卡泥沙。建議先以除油劑噴灑清洗鏈條與飛輪，擦乾後滴上專用單車鏈條油，並手動轉動變速器讓油均勻分佈。`;
    } else if (desc.includes("煞車") || desc.includes("剎車") || desc.includes("尖叫") || desc.includes("不靈")) {
      diagnosis = `針對煞車力道減弱或有尖叫異音，請檢查煞車皮是否磨損過度，或是煞車碟盤/輪框沾到油污。可用專用去油劑清潔碟盤，若煞車皮已磨平請立即更換。`;
    } else if (desc.includes("胎") || desc.includes("氣") || desc.includes("漏") || desc.includes("消")) {
      diagnosis = `針對輪胎消氣問題，請先檢查氣嘴心是否鬆動。若輪胎在短時間內完全洩氣，極可能是內胎遭鐵釘或碎石刺破，需進行補胎或更換內胎。`;
    } else if (desc.includes("滑板車") || desc.includes("電池") || desc.includes("發動") || itemName.includes("滑板")) {
      diagnosis = `針對電動滑板車異常，請確認充電時充電器指示燈是否正常（紅燈充電、綠燈飽和）。若續航力極差，可能是鋰電池組電芯老化或控制板過流保護。`;
    } else {
      diagnosis = `針對 ${name} 的操作不順，建議檢查煞車張力、轉動關節處上油潤滑，並確保輪胎胎壓充足，這常是異音與運作阻力增加的主因。`;
    }
  }

  const equivalentTrees = Math.max(1, Math.round(savingPotential / 10));
  const savingMessage = `太棒了！您的保養與維修行動將避免提早汰換 ${name}，為地球成功減少了約 ${savingPotential} kg CO₂ 的碳排放！這相當於幫地球種了 ${equivalentTrees} 棵樹，或少開了約 ${Math.round(savingPotential * 5)} 公里的燃油車！`;

  return { diagnosis, savingMessage };
}

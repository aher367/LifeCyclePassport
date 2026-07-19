import { NextResponse } from "next/server";
import { REPAIR_DATABASE } from "@/lib/repairDatabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, category, status, description, estimatedCarbon } = body;

    if (!name || !category || !status) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Deterministic Carbon Saving calculation (20% of Manufacturing Carbon)
    const mfgCarbon = estimatedCarbon || 50.0;
    const savingPotential = parseFloat((mfgCarbon * 0.2).toFixed(1));

    // Get static repair shops and video
    const staticRepair = REPAIR_DATABASE[category] || REPAIR_DATABASE["其他"];

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
      console.warn("Gemini API key is not configured, returning mock diagnose fallback.");
      return NextResponse.json(
        getOfflineDiagnose(name, category, description, savingPotential, staticRepair)
      );
    }

    const prompt = `You are an expert repair technician and environmental educator.
The user's product '${name}' (Category: '${category}') is reported as having status '${status}' with description: '${description}'.
We have calculated that repairing this instead of replacing it saves exactly ${savingPotential} kg CO2.
Analyze the problem and output a JSON object with:
- "diagnosis": string, a brief diagnostic summary (1-2 sentences, Traditional Chinese) of what might be wrong and what simple action they can take.
- "saving_message": string, an encouraging, friendly message (2-3 sentences, Traditional Chinese) describing the environmental impact of saving this item (e.g. "太棒了！這次保養將避免提早汰換，成功為地球減少 ${savingPotential} kg CO2 的碳排放！這相當於幫地球種了幾棵樹或少開了幾公里車...").

JSON Response (no markdown, just JSON):`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini API Diagnose error:", errText);
      return NextResponse.json(
        getOfflineDiagnose(name, category, description, savingPotential, staticRepair)
      );
    }

    const resData = await response.json();
    const jsonText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) {
      return NextResponse.json(
        getOfflineDiagnose(name, category, description, savingPotential, staticRepair)
      );
    }

    const data = JSON.parse(jsonText.trim());
    return NextResponse.json({
      diagnosis: data.diagnosis || `吸力減弱或有異音，可能是由於濾網阻塞或零件鬆脫。`,
      saving_message: data.saving_message || `恭喜！本次保養成功為地球節省了 ${savingPotential} kg CO2 的潛在碳排放！`,
      saving_potential: savingPotential,
      video_url: staticRepair.video_url,
      stores: staticRepair.stores,
    });
  } catch (error) {
    console.error("Diagnose Route Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

function getOfflineDiagnose(
  name: string,
  category: string,
  description: string,
  savingPotential: number,
  staticRepair: typeof REPAIR_DATABASE[keyof typeof REPAIR_DATABASE]
) {
  let diagnosis = `${name} 回報小故障：${description || "無詳細描述"}。建議檢查電源與基礎結構，或是清潔保養主要運作部件。`;
  
  if (category === "家電" || category === "3C") {
    diagnosis = `針對 ${name} 回報的吸力/運作異常，有 80% 的機率是濾網阻塞或吸頭卡入毛髮。請拆下濾網清洗並用小刀清理刷頭毛髮。`;
  } else if (category === "家具") {
    diagnosis = `針對 ${name} 的外觀或結構小故障，一般可使用專用貼皮翻新或局部上漆上油修補，能有效阻止家具受損擴大。`;
  } else if (category === "交通工具") {
    diagnosis = `針對 ${name} 的騎乘或操作不順，建議檢查傳動鏈條是否缺油或輪胎胎壓不足，這常是異音與阻力增加的主因。`;
  }

  const equivalentTrees = Math.max(1, Math.round(savingPotential / 10));
  const saving_message = `太棒了！您的保養與維修行動將避免提早汰換 ${name}，為地球成功減少了約 ${savingPotential} kg CO2 的碳排放！這相當於幫地球種了 ${equivalentTrees} 棵樹！`;

  return {
    diagnosis,
    saving_message,
    saving_potential: savingPotential,
    video_url: staticRepair.video_url,
    stores: staticRepair.stores,
  };
}

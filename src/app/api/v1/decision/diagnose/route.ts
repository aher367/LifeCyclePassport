import { NextResponse } from "next/server";
import { REPAIR_DATABASE } from "@/lib/repairDatabase";
import { getOfflineDiagnose } from "@/lib/diagnoseHelper";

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
      const offline = getOfflineDiagnose(name, category, description, savingPotential);
      return NextResponse.json({
        diagnosis: offline.diagnosis,
        saving_message: offline.savingMessage,
        saving_potential: savingPotential,
        video_url: staticRepair.video_url,
        stores: staticRepair.stores,
      });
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
      const offline = getOfflineDiagnose(name, category, description, savingPotential);
      return NextResponse.json({
        diagnosis: offline.diagnosis,
        saving_message: offline.savingMessage,
        saving_potential: savingPotential,
        video_url: staticRepair.video_url,
        stores: staticRepair.stores,
      });
    }

    const resData = await response.json();
    const jsonText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) {
      const offline = getOfflineDiagnose(name, category, description, savingPotential);
      return NextResponse.json({
        diagnosis: offline.diagnosis,
        saving_message: offline.savingMessage,
        saving_potential: savingPotential,
        video_url: staticRepair.video_url,
        stores: staticRepair.stores,
      });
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

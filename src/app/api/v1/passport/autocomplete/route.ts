import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, category, purchaseDate } = body;

    if (!name || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE") {
      // Offline fallback: If no API key is configured, return mock data based on category
      console.warn("Gemini API key is not configured, returning mock fallback data.");
      return NextResponse.json(getOfflineMockData(name, category));
    }

    const prompt = `You are a professional product lifecycle and carbon footprint analyst.
Analyze the following item and return a JSON object with:
- "estimated_lifespan": integer, the average expected lifespan in years for this product category and brand. Return a reasonable number (e.g. 5, 8, 10, 15).
- "estimated_carbon_footprint": number, the estimated manufacturing carbon footprint in kg CO2. Return a reasonable number (e.g. 30, 55, 120, 200).
- "proactive_advice": string, a brief, helpful piece of advice (max 2 sentences, Traditional Chinese) on how to proactively maintain this item to extend its lifespan.

Input:
Name: "${name}"
Category: "${category}"
Purchase Date: "${purchaseDate}"

JSON Response (no markdown, just the JSON object):`;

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
      console.error("Gemini API error:", errText);
      return NextResponse.json(getOfflineMockData(name, category));
    }

    const resData = await response.json();
    const jsonText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) {
      return NextResponse.json(getOfflineMockData(name, category));
    }

    const data = JSON.parse(jsonText.trim());
    return NextResponse.json({
      estimated_lifespan: data.estimated_lifespan || 5,
      estimated_carbon_footprint: data.estimated_carbon_footprint || 50,
      proactive_advice: data.proactive_advice || "數位生命履歷建立，物品狀態設定為 良好",
    });
  } catch (error) {
    console.error("Autocomplete Route Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

function getOfflineMockData(name: string, category: string) {
  let estimated_lifespan = 5;
  let estimated_carbon_footprint = 40.0;
  let proactive_advice = "數位生命履歷建立，定期擦拭與保養以延長壽命。";

  if (category === "家電" || category === "3C") {
    estimated_lifespan = 8;
    estimated_carbon_footprint = 55.0;
    proactive_advice = `${name} 屬於3C家電，建議定期清潔散熱孔、避免長期處於潮濕環境以延長馬達與電子零件壽命。`;
  } else if (category === "家具") {
    estimated_lifespan = 10;
    estimated_carbon_footprint = 120.0;
    proactive_advice = `建議每半年保養一次 ${name} 表層塗漆或皮革上油，防止受潮龜裂，並避免陽光直射以維護原色。`;
  } else if (category === "交通工具") {
    estimated_lifespan = 15;
    estimated_carbon_footprint = 90.0;
    proactive_advice = "建議定期為傳動鏈條上油、檢驗煞車線鬆緊度與胎壓，預估可使零件壽命再延長2年以上。";
  }

  return {
    estimated_lifespan,
    estimated_carbon_footprint,
    proactive_advice,
  };
}

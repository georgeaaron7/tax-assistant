// Sarvam AI Translation API route
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const apiKey = process.env.SARVAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: false, error: "Sarvam API key not configured" }, { status: 500 });
    }

    const { text, source_language = "en-IN", target_language = "hi-IN", mode = "formal" } = await request.json();

    if (!text) {
      return NextResponse.json({ success: false, error: "Text is required" }, { status: 400 });
    }

    const response = await fetch("https://api.sarvam.ai/translate", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: text.substring(0, 1000),
        source_language_code: source_language,
        target_language_code: target_language,
        mode: mode,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Sarvam translate error:", response.status, errText);
      return NextResponse.json({ success: false, error: `Translation error: ${response.status}` }, { status: 502 });
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      data: {
        translated_text: data.translated_text || "",
        source_language: source_language,
        target_language: target_language,
      },
    });
  } catch (error) {
    console.error("Translation error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

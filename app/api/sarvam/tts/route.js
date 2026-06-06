// Sarvam AI Text-to-Speech API route
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const apiKey = process.env.SARVAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: false, error: "Sarvam API key not configured" }, { status: 500 });
    }

    const { text, language = "hi-IN", speaker = "meera" } = await request.json();

    if (!text) {
      return NextResponse.json({ success: false, error: "Text is required" }, { status: 400 });
    }

    // Truncate to 2500 chars (bulbul:v3 limit)
    const truncatedText = text.substring(0, 2500);

    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: truncatedText,
        model: "bulbul:v3",
        target_language_code: language,
        speaker: speaker,
        pace: 1.0,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Sarvam TTS error:", response.status, errText);
      return NextResponse.json({ success: false, error: `Sarvam TTS error: ${response.status}` }, { status: 502 });
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      data: {
        audio_base64: data.audios?.[0] || data.audio || "",
        format: "wav",
      },
    });
  } catch (error) {
    console.error("TTS error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

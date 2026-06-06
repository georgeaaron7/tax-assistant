// Sarvam AI Speech-to-Text API route
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const apiKey = process.env.SARVAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: false, error: "Sarvam API key not configured" }, { status: 500 });
    }

    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (!audioFile) {
      return NextResponse.json({ success: false, error: "Audio file is required" }, { status: 400 });
    }

    // Forward to Sarvam API
    const sarvamForm = new FormData();
    sarvamForm.append("file", audioFile);
    sarvamForm.append("model", "saaras:v3");
    sarvamForm.append("mode", "transcribe");

    const response = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
      },
      body: sarvamForm,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Sarvam STT error:", response.status, errText);
      return NextResponse.json({ success: false, error: `Sarvam API error: ${response.status}` }, { status: 502 });
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      data: {
        transcript: data.transcript || data.text || "",
        language_code: data.language_code || "hi-IN",
        confidence: data.confidence || null,
      },
    });
  } catch (error) {
    console.error("STT error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

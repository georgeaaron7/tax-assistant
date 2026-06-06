// Sarvam AI Speech-to-Text API route — with improved audio handling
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

    // Convert the audio blob to a proper file for Sarvam
    const audioBuffer = await audioFile.arrayBuffer();
    const audioBytes = new Uint8Array(audioBuffer);

    if (audioBytes.length < 100) {
      return NextResponse.json({ success: false, error: "Audio file too small" }, { status: 400 });
    }

    // Determine file extension from content type
    const contentType = audioFile.type || "audio/webm";
    let extension = "webm";
    if (contentType.includes("mp4")) extension = "mp4";
    else if (contentType.includes("wav")) extension = "wav";
    else if (contentType.includes("ogg")) extension = "ogg";

    // Create a proper File/Blob for the Sarvam API
    const audioBlob = new Blob([audioBytes], { type: contentType });

    // Forward to Sarvam API
    const sarvamForm = new FormData();
    sarvamForm.append("file", audioBlob, `recording.${extension}`);
    sarvamForm.append("model", "saaras:v3");
    sarvamForm.append("mode", "transcribe");

    console.log(`[STT] Sending ${audioBytes.length} bytes (${contentType}) to Sarvam API`);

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

      // If webm fails, provide helpful error
      if (response.status === 400 || response.status === 422) {
        return NextResponse.json({
          success: false,
          error: `Audio format not supported. Status: ${response.status}. Try speaking more clearly and for a longer duration.`
        }, { status: 502 });
      }

      return NextResponse.json({ success: false, error: `Sarvam API error: ${response.status}` }, { status: 502 });
    }

    const data = await response.json();
    console.log("[STT] Sarvam response:", JSON.stringify(data).substring(0, 200));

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

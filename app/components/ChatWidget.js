"use client";
import { useState, useRef, useEffect } from "react";

export default function ChatWidget({ data }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([
    { role:"bot", text:"👋 Namaste! I'm ArthSaathi, your AI financial co-pilot powered by Paytm AI. Ask me about GST, taxes, loan readiness, or government schemes — in English or Hindi!\n\n🎤 Tap the mic to speak in Hindi!", sources:[], powered_by:"system" }
  ]);
  const [input, setInput] = useState("");
  const [lang, setLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const endRef = useRef(null);
  const mediaRecRef = useRef(null);
  const chunksRef = useRef([]);
  const audioRef = useRef(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-chat", handler);
    return () => window.removeEventListener("open-chat", handler);
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior:"smooth" }); }, [msgs]);

  // Send text message
  const send = async (text) => {
    const q = text || input.trim();
    if (!q || loading) return;
    setMsgs(p => [...p, { role:"user", text:q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ message:q, language:lang }),
      });
      const d = await res.json();
      if (d.success) {
        setMsgs(p => [...p, { 
          role:"bot", 
          text: d.data.response, 
          sources: d.data.sources || [],
          powered_by: d.data.powered_by,
          model: d.data.model,
        }]);
        // Auto-speak Hindi responses
        if (lang === "hi" && d.data.response) {
          speakText(d.data.response, "hi-IN");
        }
      } else {
        setMsgs(p => [...p, { role:"bot", text:"Sorry, something went wrong. Please try again.", sources:[] }]);
      }
    } catch {
      setMsgs(p => [...p, { role:"bot", text:"Connection error. Please try again.", sources:[] }]);
    }
    setLoading(false);
  };

  // Voice recording (Sarvam STT)
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRec = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecRef.current = mediaRec;
      chunksRef.current = [];

      mediaRec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRec.onstop = async () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        await transcribeAudio(blob);
      };

      mediaRec.start();
      setRecording(true);
    } catch (err) {
      console.error("Mic access error:", err);
      setMsgs(p => [...p, { role:"bot", text:"🎤 Microphone access denied. Please allow microphone permissions to use voice input.", sources:[] }]);
    }
  };

  const stopRecording = () => {
    if (mediaRecRef.current && recording) {
      mediaRecRef.current.stop();
      setRecording(false);
    }
  };

  const transcribeAudio = async (blob) => {
    setLoading(true);
    setMsgs(p => [...p, { role:"bot", text:"🎤 Transcribing your voice...", sources:[], temp: true }]);
    try {
      const formData = new FormData();
      formData.append("audio", blob, "recording.webm");

      const res = await fetch("/api/sarvam/stt", { method:"POST", body: formData });
      const d = await res.json();

      // Remove temp message
      setMsgs(p => p.filter(m => !m.temp));

      if (d.success && d.data.transcript) {
        const transcript = d.data.transcript;
        setLang("hi"); // Auto-switch to Hindi for voice
        // Send transcribed text as a message
        setMsgs(p => [...p, { role:"user", text: `🎤 ${transcript}` }]);
        
        // Now get AI response
        const chatRes = await fetch("/api/chat", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ message: transcript, language: "hi" }),
        });
        const chatData = await chatRes.json();
        if (chatData.success) {
          setMsgs(p => [...p, { 
            role:"bot", 
            text: chatData.data.response,
            sources: chatData.data.sources || [],
            powered_by: chatData.data.powered_by,
            model: chatData.data.model,
          }]);
          // Speak the response
          speakText(chatData.data.response, "hi-IN");
        }
      } else {
        setMsgs(p => [...p, { role:"bot", text:"Could not transcribe audio. Please try again or type your question.", sources:[] }]);
      }
    } catch (err) {
      setMsgs(p => p.filter(m => !m.temp));
      setMsgs(p => [...p, { role:"bot", text:"Voice transcription failed. Please try again.", sources:[] }]);
    }
    setLoading(false);
  };

  // Text-to-Speech (Sarvam TTS)
  const speakText = async (text, language = "hi-IN") => {
    try {
      setSpeaking(true);
      const res = await fetch("/api/sarvam/tts", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ text: text.substring(0, 500), language, speaker: "meera" }),
      });
      const d = await res.json();
      if (d.success && d.data.audio_base64) {
        const audioBytes = atob(d.data.audio_base64);
        const audioArray = new Uint8Array(audioBytes.length);
        for (let i = 0; i < audioBytes.length; i++) {
          audioArray[i] = audioBytes.charCodeAt(i);
        }
        const audioBlob = new Blob([audioArray], { type: "audio/wav" });
        const audioUrl = URL.createObjectURL(audioBlob);
        
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(audioUrl);
        audioRef.current = audio;
        audio.onended = () => setSpeaking(false);
        audio.onerror = () => setSpeaking(false);
        await audio.play();
      } else {
        setSpeaking(false);
      }
    } catch {
      setSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeaking(false);
  };

  const quickQs = lang === "hi"
    ? ["क्या मुझे GST रजिस्ट्रेशन चाहिए?","मेरा लोन स्कोर कैसा है?","कौन सी योजना मेरे लिए है?","ITC क्या है?","मदद करो"]
    : ["Do I need GST registration?","What's my loan readiness?","Which schemes am I eligible for?","How can I save on taxes?","Help"];

  return (
    <div className="chat-container">
      <audio ref={audioRef} style={{display:"none"}} />
      {open && (
        <div className="chat-panel">
          {/* Header */}
          <div className="chat-header">
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#00BAF2,#FF6B35)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:800,color:"#fff"}}>अ</div>
              <div>
                <h3 style={{fontSize:14,fontWeight:700}}>ArthSaathi AI</h3>
                <div style={{fontSize:10,color:"var(--text-muted)",display:"flex",alignItems:"center",gap:4}}>
                  <span style={{width:6,height:6,borderRadius:"50%",background:"#10b981",display:"inline-block"}}></span>
                  Powered by Paytm AI + Sarvam
                </div>
              </div>
            </div>
            <div style={{display:"flex",gap:6,alignItems:"center"}}>
              <button className="lang-toggle" onClick={() => setLang(l => l==="en"?"hi":"en")}
                style={{background:lang==="hi"?"rgba(0,186,242,0.15)":"var(--bg-surface)",
                  borderColor:lang==="hi"?"var(--primary)":"var(--border)",
                  color:lang==="hi"?"var(--primary)":"var(--text-secondary)"}}>
                {lang==="en"?"हिंदी":"ENG"}
              </button>
              <button onClick={() => { stopSpeaking(); setOpen(false); }} style={{background:"none",border:"none",color:"var(--text-muted)",fontSize:18,cursor:"pointer"}}>✕</button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            {msgs.filter(m => !m.temp).map((m,i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                <div style={{whiteSpace:"pre-wrap"}}>{m.text}</div>
                {m.role === "bot" && m.powered_by === "paytm_ai" && (
                  <div style={{marginTop:8,display:"flex",gap:6,flexWrap:"wrap",alignItems:"center"}}>
                    <span style={{fontSize:9,padding:"2px 6px",borderRadius:8,background:"rgba(0,186,242,0.15)",color:"#00BAF2",fontWeight:600}}>
                      ⚡ Paytm AI
                    </span>
                    {m.model && (
                      <span style={{fontSize:9,padding:"2px 6px",borderRadius:8,background:"rgba(139,92,246,0.15)",color:"#8b5cf6",fontWeight:600}}>
                        {m.model.split("/").pop()}
                      </span>
                    )}
                  </div>
                )}
                {m.role === "bot" && !m.temp && m.powered_by !== "system" && (
                  <button onClick={() => speakText(m.text, lang==="hi"?"hi-IN":"en-IN")}
                    style={{marginTop:6,background:"none",border:"1px solid var(--border)",borderRadius:16,padding:"3px 10px",
                      fontSize:10,color:"var(--text-muted)",cursor:"pointer",display:"flex",alignItems:"center",gap:4}}>
                    🔊 {lang==="hi"?"सुनें":"Listen"}
                  </button>
                )}
              </div>
            ))}
            {loading && (
              <div className="chat-msg bot" style={{opacity:0.7}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div className="spinner" style={{width:16,height:16,borderWidth:2}}></div>
                  <span>{lang==="hi"?"सोच रहा हूं...":"Thinking..."}</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick questions */}
          <div className="quick-questions">
            {quickQs.map((q,i) => (
              <button key={i} className="quick-q" onClick={() => send(q)}>{q}</button>
            ))}
          </div>

          {/* Input area */}
          <div className="chat-input-area">
            {/* Voice button */}
            <button 
              onMouseDown={startRecording} 
              onMouseUp={stopRecording}
              onMouseLeave={() => recording && stopRecording()}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              style={{
                width:38, height:38, borderRadius:"50%", border:"none", cursor:"pointer",
                background: recording ? "linear-gradient(135deg,#ef4444,#dc2626)" : "linear-gradient(135deg,#10b981,#059669)",
                color:"#fff", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center",
                animation: recording ? "pulse 1s infinite" : "none",
                boxShadow: recording ? "0 0 12px rgba(239,68,68,0.5)" : "none",
                transition: "all 0.2s ease", flexShrink: 0,
              }}>
              {recording ? "⏹" : "🎤"}
            </button>

            <input className="chat-input" value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key==="Enter" && send()}
              placeholder={lang==="hi"?"अपना सवाल टाइप करें या 🎤 दबाएं...":"Type or hold 🎤 to speak..."} 
              disabled={loading} />

            <button className="chat-send" onClick={() => send()} disabled={loading}>➤</button>

            {/* Stop speaking button */}
            {speaking && (
              <button onClick={stopSpeaking}
                style={{width:38,height:38,borderRadius:"50%",border:"none",cursor:"pointer",
                  background:"var(--accent)",color:"#fff",fontSize:14,display:"flex",
                  alignItems:"center",justifyContent:"center",flexShrink:0,
                  animation:"pulse 1.5s infinite"}}>
                🔇
              </button>
            )}
          </div>

          {/* Sarvam voice indicator */}
          {(recording || speaking) && (
            <div style={{padding:"6px 16px",background:recording?"rgba(239,68,68,0.1)":"rgba(16,185,129,0.1)",
              borderTop:"1px solid var(--border)",textAlign:"center",fontSize:11,fontWeight:500,
              color:recording?"#ef4444":"#10b981",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
              <span style={{animation:"pulse 1s infinite"}}>●</span>
              {recording ? (lang==="hi"?"🎤 रिकॉर्डिंग... छोड़ें बंद करने के लिए":"🎤 Recording... release to stop") 
                : "🔊 Speaking via Sarvam AI..."}
            </div>
          )}
        </div>
      )}

      {/* Toggle button */}
      <button className="chat-toggle" onClick={() => setOpen(o => !o)}
        style={{position:"relative"}}>
        {open ? "✕" : "💬"}
        {!open && (
          <span style={{position:"absolute",top:-2,right:-2,width:12,height:12,borderRadius:"50%",
            background:"#10b981",border:"2px solid var(--bg)"}}></span>
        )}
      </button>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

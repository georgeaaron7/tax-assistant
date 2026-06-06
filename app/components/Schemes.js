"use client";
import { useState } from "react";

export default function Schemes({ data }) {
  const [expanded, setExpanded] = useState(null);
  if (!data) return null;
  const { schemes } = data;

  const categoryIcons = { Credit:"💳", Registration:"📋", Tax:"🧾", Digital:"📱" };

  return (
    <div>
      <div className="card animate-in delay-1" style={{marginBottom:20,background:"linear-gradient(135deg,rgba(0,186,242,0.08),rgba(139,92,246,0.08))"}}>
        <div style={{display:"flex",alignItems:"center",gap:16}}>
          <span style={{fontSize:40}}>🏛️</span>
          <div>
            <h3 style={{fontSize:18,fontWeight:700,marginBottom:4}}>{schemes.length} Schemes Matched to Your Profile</h3>
            <p style={{fontSize:13,color:"var(--text-secondary)",lineHeight:1.6}}>
              Based on your business type, location, revenue, and compliance status, we found these government schemes and programs that may benefit you.
            </p>
          </div>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))",gap:16}}>
        {schemes.map((s, i) => (
          <div key={s.scheme_id} className={`scheme-card animate-in delay-${Math.min(i+1,4)}`}
            onClick={() => setExpanded(expanded===s.scheme_id?null:s.scheme_id)}
            style={{borderColor:expanded===s.scheme_id?"var(--primary)":"var(--border)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:24}}>{categoryIcons[s.category] || "📄"}</span>
                <div>
                  <div className="scheme-title">{s.title}</div>
                  <div style={{display:"flex",gap:6,marginTop:4}}>
                    <span className={`tag tag-${s.priority==="high"?"success":s.priority==="medium"?"info":"purple"}`}>{s.priority}</span>
                    <span className="tag" style={{background:"var(--bg-surface)",color:"var(--text-muted)"}}>{s.category}</span>
                  </div>
                </div>
              </div>
              <div style={{fontSize:12,color:"var(--text-muted)",marginTop:4}}>{expanded===s.scheme_id?"▲":"▼"}</div>
            </div>
            <div className="scheme-desc">{s.description}</div>
            <div className="scheme-benefit">✅ {s.benefit}</div>

            {expanded === s.scheme_id && (
              <div style={{borderTop:"1px solid var(--border)",paddingTop:12,marginTop:8,animation:"fadeIn 0.3s ease"}}>
                <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>Why you may qualify:</div>
                <p style={{fontSize:12,color:"var(--text-secondary)",lineHeight:1.6,marginBottom:12}}>{s.eligibility_reason}</p>
                <div style={{fontSize:13,fontWeight:600,marginBottom:8}}>Eligibility criteria:</div>
                <ul style={{fontSize:12,color:"var(--text-secondary)",paddingLeft:16,marginBottom:12,lineHeight:1.8}}>
                  {s.eligibility.map((e,j) => <li key={j}>{e}</li>)}
                </ul>
                <div style={{padding:12,background:"var(--bg-surface)",borderRadius:10,marginBottom:8}}>
                  <div style={{fontSize:12,fontWeight:600,color:"var(--primary)",marginBottom:4}}>📌 Next Step</div>
                  <div style={{fontSize:13,color:"var(--text)"}}>{s.next_action}</div>
                </div>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noopener noreferrer"
                    style={{fontSize:12,color:"var(--primary)",fontWeight:600,textDecoration:"none"}}>
                    🔗 Visit Official Website →
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="disclaimer" style={{marginTop:20}}>
        <span>ℹ️</span>
        <span>Scheme eligibility is estimated based on your business profile. Actual eligibility depends on detailed criteria verified by the issuing authority. Always verify on official government portals.</span>
      </div>
    </div>
  );
}

"use client";

export default function LoanReadiness({ data, onReport }) {
  if (!data) return null;
  const { loan_readiness } = data;
  const { score, grade, features, top_strengths, top_gaps, improvement_suggestions, lender_summary } = loan_readiness;

  const radius = 70, circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div>
      {/* Score Hero */}
      <div className="card animate-in delay-1" style={{marginBottom:20,textAlign:"center"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:48,flexWrap:"wrap"}}>
          <div className="score-ring">
            <svg width="160" height="160">
              <circle cx="80" cy="80" r={radius} fill="none" stroke="#1e293b" strokeWidth="10" />
              <circle cx="80" cy="80" r={radius} fill="none" stroke={grade.color} strokeWidth="10"
                strokeDasharray={circumference} strokeDashoffset={offset}
                strokeLinecap="round" style={{transition:"stroke-dashoffset 1.5s ease"}} />
            </svg>
            <div>
              <div className="score-value" style={{color:grade.color}}>{score}</div>
              <div className="score-label">/100</div>
            </div>
          </div>
          <div style={{textAlign:"left"}}>
            <div style={{fontSize:32,fontWeight:800,color:grade.color,marginBottom:4}}>{grade.letter}</div>
            <div style={{fontSize:18,fontWeight:600,marginBottom:8}}>{grade.label} Loan Readiness</div>
            <p style={{fontSize:13,color:"var(--text-secondary)",maxWidth:300,lineHeight:1.6}}>
              Based on {lender_summary.data_months} months of Paytm transaction data, {lender_summary.data_source.toLowerCase()}.
            </p>
            <button className="btn btn-primary btn-sm" style={{marginTop:12}} onClick={onReport}>
              📄 Download Lender Report
            </button>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{marginBottom:20}}>
        {/* Feature Scores */}
        <div className="card animate-in delay-2">
          <div className="card-header">
            <div><div className="card-title">Score Breakdown</div>
            <div className="card-subtitle">Weighted factors in your readiness score</div></div>
          </div>
          {Object.entries(features).map(([key, f]) => {
            const color = f.raw_score >= 70 ? "var(--success)" : f.raw_score >= 50 ? "var(--warning)" : "var(--danger)";
            return (
              <div key={key} className="feature-bar">
                <div className="label" title={f.label}>{f.label}</div>
                <div className="bar-wrap">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{width:`${f.raw_score}%`,background:color}} />
                  </div>
                </div>
                <div className="score-val" style={{color}}>{f.raw_score}</div>
              </div>
            );
          })}
        </div>

        {/* Strengths & Gaps */}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <div className="card animate-in delay-3">
            <div className="card-title" style={{marginBottom:12}}>✅ Strengths</div>
            {top_strengths.map((s,i) => (
              <div key={i} className="insight-item">
                <span className="icon" style={{color:"var(--success)"}}>💪</span>
                <div>
                  <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>{s.factor} ({s.score}/100)</div>
                  <div style={{fontSize:12,color:"var(--text-secondary)"}}>{s.explanation}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card animate-in delay-4">
            <div className="card-title" style={{marginBottom:12}}>🔧 Areas to Improve</div>
            {top_gaps.map((g,i) => (
              <div key={i} className="insight-item">
                <span className="icon" style={{color:"var(--warning)"}}>📌</span>
                <div>
                  <div style={{fontWeight:600,fontSize:13,marginBottom:2}}>{g.factor} ({g.score}/100)</div>
                  <div style={{fontSize:12,color:"var(--text-secondary)",marginBottom:4}}>{g.explanation}</div>
                  {g.suggestion && <div style={{fontSize:12,color:"var(--primary)",fontWeight:500}}>💡 {g.suggestion}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Improvement Plan */}
      <div className="card animate-in" style={{marginBottom:20}}>
        <div className="card-header">
          <div><div className="card-title">🎯 Improvement Plan</div>
          <div className="card-subtitle">Actions to boost your loan readiness</div></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
          {improvement_suggestions.slice(0,4).map((s,i) => (
            <div key={i} style={{padding:16,background:"var(--bg-surface)",borderRadius:12,
              borderLeft:`3px solid ${s.priority==="high"?"var(--accent)":"var(--primary)"}`}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                <div className={`tag tag-${s.priority==="high"?"warning":"info"}`} style={{fontSize:10}}>{s.priority.toUpperCase()}</div>
                <span style={{fontSize:11,color:"var(--text-muted)"}}>{s.factor}</span>
              </div>
              <div style={{fontSize:13,fontWeight:500,marginBottom:6}}>{s.action}</div>
              <div style={{fontSize:11,color:"var(--success)"}}>{s.impact}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Lender Summary Preview */}
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">📋 Lender-Facing Summary</div>
          <div className="card-subtitle">What lenders see in your financial profile</div></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:16}}>
          {[
            {l:"Business",v:lender_summary.business_name},
            {l:"Type",v:lender_summary.business_type},
            {l:"Location",v:lender_summary.location},
            {l:"Vintage",v:`${lender_summary.years_in_business} years`},
            {l:"Avg Monthly Revenue",v:`₹${(lender_summary.avg_monthly_revenue/1000).toFixed(0)}K`},
            {l:"Avg Monthly Net Income",v:`₹${(lender_summary.avg_monthly_net/1000).toFixed(0)}K`},
            {l:"GST Status",v:lender_summary.gst_status},
            {l:"Data Source",v:`${lender_summary.data_months} months Paytm data`},
          ].map((item,i) => (
            <div key={i} style={{padding:12,background:"var(--bg-surface)",borderRadius:10}}>
              <div style={{fontSize:11,color:"var(--text-muted)",marginBottom:4}}>{item.l}</div>
              <div style={{fontSize:14,fontWeight:600}}>{item.v}</div>
            </div>
          ))}
        </div>
        <div className="disclaimer" style={{marginTop:16}}>
          <span>ℹ️</span>
          <span>{lender_summary.disclaimer}</span>
        </div>
      </div>
    </div>
  );
}

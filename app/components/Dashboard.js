"use client";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const fmt = v => v >= 100000 ? `₹${(v/100000).toFixed(1)}L` : `₹${(v/1000).toFixed(0)}K`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{background:"#fff",border:"1px solid #E2E8F0",borderRadius:10,padding:"10px 14px",fontSize:12,boxShadow:"0 4px 12px rgba(0,0,0,0.08)",color:"#0F1A2A"}}>
      <div style={{fontWeight:600,marginBottom:4}}>{label}</div>
      {payload.map((p,i) => (
        <div key={i} style={{color:p.color,marginBottom:2}}>{p.name}: {fmt(p.value)}</div>
      ))}
    </div>
  );
};

export default function Dashboard({ data, setPage, onReport }) {
  if (!data) return null;
  const { summary, tax_insights, loan_readiness, schemes } = data;
  const monthly = tax_insights.monthly_data;

  const chartData = monthly.map(m => ({
    name: m.label, Revenue: m.total_inflow, Expenses: m.total_outflow, Profit: m.net_income,
  }));

  const thresholdColor = { safe:"var(--success)", monitor:"var(--warning)", approaching:"var(--accent)", exceeded:"var(--danger)" };

  return (
    <div>
      {/* Metrics */}
      <div className="metrics-grid">
        {[
          { icon:"💰", label:"Monthly Revenue", value:fmt(monthly[monthly.length-1]?.total_inflow||0),
            change:`+${((monthly[monthly.length-1]?.total_inflow/monthly[monthly.length-2]?.total_inflow-1)*100).toFixed(1)}%`,
            positive:true, bg:"var(--paytm-blue)", glow:"rgba(0,186,242,0.15)" },
          { icon:"📊", label:"Annualized Turnover", value:fmt(summary.annualized_turnover),
            change:`${summary.gst_threshold_status} threshold`, positive:summary.gst_threshold_status==="safe",
            bg:"var(--purple)", glow:"rgba(139,92,246,0.3)" },
          { icon:"📈", label:"Loan Readiness", value:`${summary.loan_readiness_score}/100`,
            change:summary.loan_grade.label, positive:summary.loan_readiness_score>=60,
            bg:"var(--success)", glow:"rgba(16,185,129,0.3)" },
          { icon:"🏛️", label:"Schemes Matched", value:summary.schemes_matched,
            change:"schemes available", positive:true,
            bg:"var(--accent)", glow:"rgba(255,107,53,0.3)" },
        ].map((m,i) => (
          <div key={i} className={`metric-card animate-in delay-${i+1}`}>
            <div className="metric-glow" style={{background:m.glow}} />
            <div className="metric-icon" style={{background:`${m.bg}20`,color:m.bg}}>{m.icon}</div>
            <div className="metric-label">{m.label}</div>
            <div className="metric-value">{m.value}</div>
            <div className={`metric-change ${m.positive?"positive":"negative"}`}>
              {m.positive?"↑":"⚠"} {m.change}
            </div>
          </div>
        ))}
      </div>

      {/* Charts + Tax Alert */}
      <div className="grid-2-1" style={{marginBottom:24}}>
        <div className="card animate-in delay-2">
          <div className="card-header">
            <div><div className="card-title">Revenue & Expense Trend</div>
            <div className="card-subtitle">Last 6 months from Paytm transactions</div></div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00BAF2" stopOpacity={0.3}/>
                    <stop offset="100%" stopColor="#00BAF2" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.2}/>
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{fill:"#8494A7",fontSize:11}} axisLine={false} tickLine={false} />
                <YAxis tick={{fill:"#8494A7",fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="Revenue" stroke="#00BAF2" fill="url(#gRev)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="Expenses" stroke="#f59e0b" fill="url(#gExp)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {/* GST Alert */}
          <div className="card animate-in delay-3" style={{borderColor:thresholdColor[tax_insights.threshold.status]+"40"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
              <span style={{fontSize:22}}>🧾</span>
              <div>
                <div className="card-title">GST Status</div>
                <div className={`tag tag-${tax_insights.threshold.status==="safe"?"success":tax_insights.threshold.status==="exceeded"?"danger":"warning"}`} style={{marginTop:4}}>
                  {tax_insights.threshold.status.toUpperCase()}
                </div>
              </div>
            </div>
            <p style={{fontSize:13,color:"var(--text-secondary)",lineHeight:1.6,marginBottom:12}}>
              {tax_insights.threshold.message}
            </p>
            <div className="gauge-bar">
              <div className="gauge-fill" style={{width:`${Math.min(100,tax_insights.threshold.percentage)}%`,
                background:`linear-gradient(90deg,var(--success),${thresholdColor[tax_insights.threshold.status]})`}} />
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginTop:6,fontSize:11,color:"var(--text-muted)"}}>
              <span>₹0</span><span>Threshold: {fmt(tax_insights.threshold.threshold)}</span>
            </div>
            <button className="btn btn-sm btn-secondary" style={{width:"100%",justifyContent:"center",marginTop:12}} onClick={() => setPage("tax")}>
              View Details →
            </button>
          </div>

          {/* Loan Score Quick */}
          <div className="card animate-in delay-4" onClick={() => setPage("loan")} style={{cursor:"pointer"}}>
            <div style={{display:"flex",alignItems:"center",gap:14}}>
              <div style={{width:56,height:56,borderRadius:"50%",background:`conic-gradient(${loan_readiness.grade.color} ${loan_readiness.score*3.6}deg, #E2E8F0 0deg)`,
                display:"flex",alignItems:"center",justifyContent:"center"}}>
                <div style={{width:44,height:44,borderRadius:"50%",background:"var(--bg-card)",display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:16,fontWeight:700}}>{loan_readiness.score}</div>
              </div>
              <div>
                <div className="card-title">Loan Readiness</div>
                <div style={{fontSize:13,color:loan_readiness.grade.color,fontWeight:600}}>{loan_readiness.grade.label}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row: ITC + Schemes */}
      <div className="grid-2" style={{marginBottom:24}}>
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">💰 ITC Opportunities</div>
            <div className="card-subtitle">Potential Input Tax Credit savings</div></div>
          </div>
          {tax_insights.itc_opportunities.slice(0,3).map((o,i) => (
            <div key={i} className="itc-card" style={{marginBottom:8}}>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600}}>{o.category}</div>
                <div style={{fontSize:12,color:"var(--text-muted)",marginTop:2}}>{o.description}</div>
              </div>
              <div className="itc-amount">₹{o.potential_itc.toLocaleString("en-IN")}</div>
            </div>
          ))}
          <div style={{textAlign:"center",marginTop:8,fontSize:13,fontWeight:600,color:"var(--success)"}}>
            Total potential ITC: ₹{tax_insights.itc_opportunities.reduce((s,o) => s+o.potential_itc, 0).toLocaleString("en-IN")}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">🏛️ Top Schemes for You</div>
            <div className="card-subtitle">Government schemes matched to your profile</div></div>
            <button className="btn btn-sm btn-secondary" onClick={() => setPage("schemes")}>View All</button>
          </div>
          {schemes.slice(0,3).map((s,i) => (
            <div key={i} style={{padding:12,background:"var(--bg-surface)",borderRadius:10,marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{fontSize:13,fontWeight:600}}>{s.title}</div>
                <div className={`tag tag-${s.priority==="high"?"success":"info"}`}>{s.priority}</div>
              </div>
              <div style={{fontSize:12,color:"var(--text-muted)",marginTop:4}}>{s.benefit}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="disclaimer">
        <span>⚠️</span>
        <span>{tax_insights.disclaimer}</span>
      </div>
    </div>
  );
}

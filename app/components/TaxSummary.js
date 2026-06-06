"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";

const fmt = v => v >= 100000 ? `₹${(v/100000).toFixed(1)}L` : `₹${(v/1000).toFixed(0)}K`;

export default function TaxSummary({ data }) {
  if (!data) return null;
  const { tax_insights } = data;
  const { threshold, monthly_data, itc_opportunities, deadlines, estimated_liability } = tax_insights;

  const profitData = monthly_data.map(m => ({
    name: m.label, Revenue: m.total_inflow, Expenses: m.total_outflow, Net: m.net_income,
  }));

  const thresholdColor = { safe:"#10b981", monitor:"#f59e0b", approaching:"#FF6B35", exceeded:"#ef4444" };

  return (
    <div>
      {/* Threshold Alert Banner */}
      <div className="card animate-in delay-1" style={{marginBottom:20,borderLeft:`4px solid ${thresholdColor[threshold.status]}`}}>
        <div style={{display:"flex",alignItems:"flex-start",gap:16}}>
          <span style={{fontSize:32}}>{threshold.status==="safe"?"✅":threshold.status==="exceeded"?"🚨":"⚠️"}</span>
          <div style={{flex:1}}>
            <h3 style={{fontSize:18,fontWeight:700,marginBottom:6}}>GST Threshold: {threshold.status.toUpperCase()}</h3>
            <p style={{fontSize:14,color:"var(--text-secondary)",lineHeight:1.6,marginBottom:12}}>{threshold.message}</p>
            <p style={{fontSize:13,color:thresholdColor[threshold.status],fontWeight:500}}>{threshold.action}</p>
            <div style={{marginTop:16}}>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"var(--text-muted)",marginBottom:6}}>
                <span>Your Turnover: {fmt(threshold.annualized_turnover)}</span>
                <span>{threshold.percentage}% of threshold</span>
              </div>
              <div className="gauge-bar" style={{height:12}}>
                <div className="gauge-fill" style={{width:`${Math.min(100,threshold.percentage)}%`,
                  background:`linear-gradient(90deg,#10b981,${thresholdColor[threshold.status]})`}} />
              </div>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"var(--text-muted)",marginTop:4}}>
                <span>₹0</span>
                <span style={{color:thresholdColor[threshold.status]}}>Threshold: {fmt(threshold.threshold)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{marginBottom:20}}>
        {/* Monthly Revenue/Expense Chart */}
        <div className="card animate-in delay-2">
          <div className="card-header">
            <div><div className="card-title">Monthly Revenue vs Expenses</div></div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer>
              <BarChart data={profitData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{fill:"#8494A7",fontSize:11}} axisLine={false} />
                <YAxis tick={{fill:"#8494A7",fontSize:11}} axisLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}K`} />
                <Tooltip content={({active,payload,label}) => active && payload?.length ? (
                  <div style={{background:"#fff",border:"1px solid #E2E8F0",borderRadius:10,padding:"10px 14px",fontSize:12,boxShadow:"0 4px 12px rgba(0,0,0,0.08)",color:"#0F1A2A"}}>
                    <div style={{fontWeight:600,marginBottom:4}}>{label}</div>
                    {payload.map((p,i)=><div key={i} style={{color:p.color}}>  {p.name}: {fmt(p.value)}</div>)}
                  </div>
                ) : null} />
                <Bar dataKey="Revenue" fill="#00BAF2" radius={[4,4,0,0]} />
                <Bar dataKey="Expenses" fill="#f59e0b" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Deadlines + Compliance */}
        <div className="card animate-in delay-3">
          <div className="card-header">
            <div><div className="card-title">📅 Upcoming Deadlines</div></div>
          </div>
          {deadlines.length === 0 ? (
            <p style={{fontSize:13,color:"var(--text-muted)",textAlign:"center",padding:20}}>No upcoming deadlines. Register for GST to see filing reminders.</p>
          ) : deadlines.map((d,i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-dot" style={{background:d.urgency==="high"?"var(--danger)":"var(--paytm-blue)"}} />
              <div>
                <div style={{fontSize:14,fontWeight:600}}>{d.name}</div>
                <div style={{fontSize:12,color:"var(--text-muted)",marginTop:2}}>{d.description}</div>
                <div style={{fontSize:12,color:d.urgency==="high"?"var(--danger)":"var(--text-secondary)",marginTop:4,fontWeight:500}}>
                  {d.days_remaining} days remaining {d.urgency==="high"?"⚡":""}
                </div>
              </div>
            </div>
          ))}
          <div style={{marginTop:16,padding:12,background:"rgba(0,186,242,0.06)",borderRadius:10}}>
            <div style={{fontSize:12,fontWeight:600,color:"var(--paytm-blue)",marginBottom:4}}>💡 Tax Tip</div>
            <div style={{fontSize:12,color:"var(--text-secondary)",lineHeight:1.5}}>
              Late GST filing attracts a penalty of ₹50/day (₹20/day for nil returns). Set up reminders to file on time.
            </div>
          </div>
        </div>
      </div>

      {/* ITC Opportunities */}
      <div className="card animate-in delay-4" style={{marginBottom:20}}>
        <div className="card-header">
          <div>
            <div className="card-title">💰 Input Tax Credit Opportunities</div>
            <div className="card-subtitle">Potential savings from business purchases (requires GST registration)</div>
          </div>
          <div className="tag tag-success">
            Total: ₹{itc_opportunities.reduce((s,o)=>s+o.potential_itc,0).toLocaleString("en-IN")}
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:12}}>
          {itc_opportunities.map((o,i) => (
            <div key={i} className="itc-card">
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:600,marginBottom:4}}>{o.category}</div>
                <div style={{fontSize:12,color:"var(--text-muted)",marginBottom:4}}>{o.description}</div>
                <div style={{fontSize:11,color:"var(--text-muted)"}}>Spend: {fmt(o.total_spend)} · GST Rate: {o.gst_rate}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div className="itc-amount">₹{o.potential_itc.toLocaleString("en-IN")}</div>
                <div style={{fontSize:11,color:"var(--text-muted)"}}>potential ITC</div>
              </div>
            </div>
          ))}
        </div>
        <div className="disclaimer" style={{marginTop:16}}>
          <span>ℹ️</span>
          <span>ITC can only be claimed with valid GST invoices from registered suppliers. These are estimates based on your expense categories.</span>
        </div>
      </div>

      {/* Monthly breakdown */}
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">📊 Monthly Breakdown</div></div>
        </div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
            <thead>
              <tr style={{borderBottom:"1px solid var(--border)"}}>
                {["Month","Revenue","Expenses","Net Income","Margin","Txns","Active Days"].map(h =>
                  <th key={h} style={{padding:"10px 12px",textAlign:"left",fontWeight:600,color:"var(--text-muted)",fontSize:11,textTransform:"uppercase"}}>{h}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {monthly_data.map((m,i) => (
                <tr key={i} style={{borderBottom:"1px solid var(--border)"}}>
                  <td style={{padding:"10px 12px",fontWeight:500}}>{m.label}</td>
                  <td style={{padding:"10px 12px",color:"var(--paytm-blue)"}}>{fmt(m.total_inflow)}</td>
                  <td style={{padding:"10px 12px",color:"var(--warning)"}}>{fmt(m.total_outflow)}</td>
                  <td style={{padding:"10px 12px",color:"var(--success)",fontWeight:600}}>{fmt(m.net_income)}</td>
                  <td style={{padding:"10px 12px"}}>{m.profit_margin}%</td>
                  <td style={{padding:"10px 12px"}}>{m.txn_count_in + m.txn_count_out}</td>
                  <td style={{padding:"10px 12px"}}>{m.active_days}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

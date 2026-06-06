"use client";
const fmt = v => v >= 100000 ? `₹${(v/100000).toFixed(1)}L` : `₹${(v/1000).toFixed(0)}K`;

export default function ReportModal({ data, onClose }) {
  if (!data) return null;
  const { merchant, tax_insights, loan_readiness, schemes } = data;
  const ls = loan_readiness.lender_summary;

  const printReport = () => {
    const w = window.open("","","width=800,height=900");
    w.document.write(`<html><head><title>ArthSaathi Financial Report - ${merchant.business_name}</title>
    <style>body{font-family:Inter,Arial,sans-serif;padding:40px;color:#1a1a1a;line-height:1.6}
    h1{color:#00BAF2;margin-bottom:4px}h2{color:#333;border-bottom:2px solid #00BAF2;padding-bottom:6px;margin-top:28px}
    .header{border-bottom:2px solid #00BAF2;padding-bottom:16px;margin-bottom:24px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
    .box{padding:12px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0}
    .score{text-align:center;font-size:48px;font-weight:800;color:${loan_readiness.grade.color};margin:8px 0}
    .tag{display:inline-block;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600}
    .disclaimer{padding:12px;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;font-size:11px;margin-top:24px}
    table{width:100%;border-collapse:collapse;font-size:12px}th,td{padding:8px;text-align:left;border-bottom:1px solid #e2e8f0}
    th{font-weight:600;color:#64748b;text-transform:uppercase;font-size:10px}</style></head><body>
    <div class="header"><h1>ArthSaathi Financial Health Report</h1>
    <p style="color:#64748b;font-size:13px">Generated on ${new Date().toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})} · Powered by Paytm Merchant Data</p></div>
    <h2>Business Profile</h2>
    <div class="grid">
    <div class="box"><strong>Business:</strong> ${ls.business_name}<br><strong>Type:</strong> ${ls.business_type}</div>
    <div class="box"><strong>Location:</strong> ${ls.location}<br><strong>Vintage:</strong> ${ls.years_in_business} years</div>
    </div>
    <h2>Financial Summary</h2>
    <div class="grid">
    <div class="box"><strong>Avg Monthly Revenue:</strong> ${fmt(ls.avg_monthly_revenue)}</div>
    <div class="box"><strong>Avg Monthly Net Income:</strong> ${fmt(ls.avg_monthly_net)}</div>
    <div class="box"><strong>Annualized Turnover:</strong> ${fmt(tax_insights.annualized_turnover)}</div>
    <div class="box"><strong>Data Coverage:</strong> ${ls.data_months} months</div>
    </div>
    <h2>Loan Readiness Score</h2>
    <div class="score">${loan_readiness.score}/100</div>
    <p style="text-align:center;color:${loan_readiness.grade.color};font-weight:600">${loan_readiness.grade.label}</p>
    <h2>Score Factors</h2>
    <table><thead><tr><th>Factor</th><th>Score</th><th>Details</th></tr></thead><tbody>
    ${Object.entries(loan_readiness.features).map(([k,f])=>`<tr><td>${f.label}</td><td>${f.raw_score}/100</td><td>${f.explanation}</td></tr>`).join("")}
    </tbody></table>
    <h2>Key Strengths</h2>
    <ul>${loan_readiness.top_strengths.map(s=>`<li><strong>${s.factor}:</strong> ${s.explanation}</li>`).join("")}</ul>
    <h2>Areas for Improvement</h2>
    <ul>${loan_readiness.top_gaps.map(g=>`<li><strong>${g.factor}:</strong> ${g.explanation}${g.suggestion?` → ${g.suggestion}`:""}</li>`).join("")}</ul>
    <h2>GST & Tax Status</h2>
    <div class="box"><strong>GST Status:</strong> ${ls.gst_status}<br><strong>Threshold:</strong> ${tax_insights.threshold.percentage}% (${tax_insights.threshold.status})<br>${tax_insights.threshold.message}</div>
    <h2>Eligible Government Schemes</h2>
    <ul>${schemes.slice(0,5).map(s=>`<li><strong>${s.title}</strong> - ${s.benefit}</li>`).join("")}</ul>
    <div class="disclaimer">⚠️ ${ls.disclaimer} This report is for informational purposes only.</div>
    <p style="text-align:center;margin-top:24px;color:#94a3b8;font-size:11px">ArthSaathi · AI Financial Co-pilot · Built on Paytm Merchant Ecosystem</p>
    </body></html>`);
    w.document.close();
    w.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
          <div>
            <h2 style={{fontSize:20,fontWeight:700}}>📋 Financial Health Report</h2>
            <p style={{fontSize:13,color:"var(--text-secondary)"}}>Lender-ready summary of your business</p>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button className="btn btn-primary btn-sm" onClick={printReport}>🖨️ Print / PDF</button>
            <button className="btn-icon" onClick={onClose} style={{fontSize:18}}>✕</button>
          </div>
        </div>

        {/* Preview */}
        <div style={{background:"var(--bg-surface)",borderRadius:12,padding:24,marginBottom:16}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"2px solid var(--primary)",paddingBottom:12,marginBottom:16}}>
            <div><div style={{fontSize:18,fontWeight:700,color:"var(--primary)"}}>ArthSaathi</div>
            <div style={{fontSize:11,color:"var(--text-muted)"}}>Financial Health Report · {new Date().toLocaleDateString("en-IN")}</div></div>
            <div style={{textAlign:"right",fontSize:12,color:"var(--text-muted)"}}>Confidence: {data.tax_insights.confidence_level}</div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
            {[{l:"Business",v:ls.business_name},{l:"Type",v:ls.business_type},{l:"Avg Monthly Revenue",v:fmt(ls.avg_monthly_revenue)},{l:"Net Monthly Income",v:fmt(ls.avg_monthly_net)},{l:"Annual Turnover",v:fmt(tax_insights.annualized_turnover)},{l:"GST Status",v:ls.gst_status}].map((item,i) => (
              <div key={i} style={{padding:10,background:"var(--bg-card)",borderRadius:8}}>
                <div style={{fontSize:10,color:"var(--text-muted)",marginBottom:2}}>{item.l}</div>
                <div style={{fontSize:14,fontWeight:600}}>{item.v}</div>
              </div>
            ))}
          </div>

          <div style={{textAlign:"center",padding:16,background:"var(--bg-card)",borderRadius:12,marginBottom:16}}>
            <div style={{fontSize:11,color:"var(--text-muted)",marginBottom:4}}>LOAN READINESS SCORE</div>
            <div style={{fontSize:36,fontWeight:800,color:loan_readiness.grade.color}}>{loan_readiness.score}/100</div>
            <div style={{fontSize:14,fontWeight:600,color:loan_readiness.grade.color}}>{loan_readiness.grade.label}</div>
          </div>

          <div style={{fontSize:12,color:"var(--text-muted)",fontStyle:"italic"}}>{ls.disclaimer}</div>
        </div>
      </div>
    </div>
  );
}

"use client";
export default function Sidebar({ page, setPage, data }) {
  const nav = [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "tax", icon: "🧾", label: "Tax Intelligence" },
    { id: "loan", icon: "📈", label: "Loan Readiness", badge: data?.loan_readiness?.score },
    { id: "schemes", icon: "🏛️", label: "Schemes", badge: data?.schemes?.length },
    { id: "regulations", icon: "📋", label: "Reg. Updates" },
  ];
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-icon">अ</div>
        <div className="logo-text">
          <h1>ArthSaathi</h1>
          <span>AI Financial Co-pilot</span>
        </div>
      </div>
      <nav className="nav-section">
        <div className="nav-label">Main Menu</div>
        {nav.map(n => (
          <div key={n.id} className={`nav-item ${page===n.id?"active":""}`} onClick={() => setPage(n.id)}>
            <span className="icon">{n.icon}</span>
            <span>{n.label}</span>
            {n.badge && <span className="nav-badge">{n.badge}</span>}
          </div>
        ))}
        <div style={{marginTop:24}}><div className="nav-label">AI Assistant</div></div>
        <div className="nav-item" onClick={() => window.dispatchEvent(new CustomEvent("open-chat"))}>
          <span className="icon">💬</span><span>Ask ArthSaathi</span>
          <span style={{marginLeft:"auto",width:8,height:8,borderRadius:"50%",background:"#10b981"}}></span>
        </div>

        {/* Powered By Section */}
        <div style={{marginTop:32}}>
          <div className="nav-label">Powered By</div>
          <div style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:10}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:24,height:24,borderRadius:6,background:"linear-gradient(135deg,#00BAF2,#002970)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:"#fff"}}>P</div>
              <div>
                <div style={{fontSize:11,fontWeight:600,color:"var(--text)"}}>Paytm AI</div>
                <div style={{fontSize:9,color:"var(--text-muted)"}}>LLM Inference</div>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:24,height:24,borderRadius:6,background:"linear-gradient(135deg,#FF6B35,#d4380d)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:"#fff"}}>S</div>
              <div>
                <div style={{fontSize:11,fontWeight:600,color:"var(--text)"}}>Sarvam AI</div>
                <div style={{fontSize:9,color:"var(--text-muted)"}}>Voice · Translate</div>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:24,height:24,borderRadius:6,background:"linear-gradient(135deg,#10b981,#047857)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800,color:"#fff"}}>₹</div>
              <div>
                <div style={{fontSize:11,fontWeight:600,color:"var(--text)"}}>Paytm Ecosystem</div>
                <div style={{fontSize:9,color:"var(--text-muted)"}}>Merchant Data</div>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <div className="sidebar-footer">
        <div className="avatar">{data?.merchant?.avatar_initials || "RK"}</div>
        <div className="user-info">
          <div className="name">{data?.merchant?.business_name || "Merchant"}</div>
          <div className="role">{data?.merchant?.city}, {data?.merchant?.state}</div>
        </div>
      </div>
    </aside>
  );
}

"use client";
import { useState } from "react";

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    business_name: "", owner_name: "",
    business_type: "Kirana / General Store", state: "Uttar Pradesh",
    city: "", gst_registered: false, gstin: "",
    udyam_registered: false, udyam_number: "",
    pan: "", preferred_language: "en",
    monthly_revenue_range: "₹1,00,000 - ₹2,00,000",
    years_in_business: 3, num_employees: 1,
    existing_loans: false, bank_account_linked: true,
  });
  const [csvData, setCsvData] = useState(null);
  const [csvFileName, setCsvFileName] = useState("");
  const [dataSource, setDataSource] = useState("demo");
  const [errors, setErrors] = useState({});

  const update = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(e => ({ ...e, [k]: "" })); };

  const validateStep1 = () => {
    const e = {};
    if (!form.business_name.trim()) e.business_name = "Business name is required";
    if (!form.owner_name.trim()) e.owner_name = "Owner name is required";
    if (!form.city.trim()) e.city = "City is required";
    if (form.gst_registered && !form.gstin.trim()) e.gstin = "GSTIN is required if registered";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target.result;
        const lines = text.split("\n").filter(l => l.trim());
        const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
        const rows = lines.slice(1).map(line => {
          const vals = line.split(",").map(v => v.trim());
          const obj = {};
          headers.forEach((h, i) => { obj[h] = vals[i] || ""; });
          return obj;
        }).filter(r => r.amount || r.date);
        setCsvData(rows);
        setDataSource("csv");
      } catch { setCsvData(null); setCsvFileName("Error parsing file"); }
    };
    reader.readAsText(file);
  };

  const handleComplete = () => {
    const merchantProfile = {
      ...form,
      merchant_id: "PTM_MRC_" + Date.now(),
      avatar_initials: form.owner_name.split(" ").map(w => w[0]).join("").toUpperCase().substring(0, 2),
      paytm_merchant_since: new Date(Date.now() - form.years_in_business * 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    };
    onComplete(merchantProfile, dataSource === "csv" ? csvData : null);
  };

  const states = ["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"];
  const bizTypes = ["Kirana / General Store","Pharmacy / Medical","Mobile / Electronics Shop","Tea Stall / Restaurant","Clothing / Textiles","Hardware / Building Materials","Stationery / Books","Automobile Parts","Beauty / Salon","Distributor / Wholesale","Services / Consulting","Manufacturing","Other"];
  const revRanges = ["Less than ₹50,000","₹50,000 - ₹1,00,000","₹1,00,000 - ₹2,00,000","₹2,00,000 - ₹5,00,000","₹5,00,000 - ₹10,00,000","₹10,00,000 - ₹20,00,000","₹20,00,000+"];

  const steps = [
    // Welcome
    <div key="0">
      <div style={{textAlign:"center",marginBottom:28}}>
        <div style={{width:64,height:64,borderRadius:16,background:"linear-gradient(135deg,#00BAF2,#002970)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,fontWeight:800,color:"#fff",margin:"0 auto 16px"}}>अ</div>
        <h2 style={{fontSize:26,background:"linear-gradient(135deg,#002970,#00BAF2)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Welcome to ArthSaathi</h2>
        <p style={{color:"var(--text-secondary)",fontSize:14,lineHeight:1.6,maxWidth:400,margin:"8px auto 0"}}>
          Your AI-powered financial co-pilot for smarter business decisions
        </p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:24}}>
        {[{icon:"🧾",t:"Tax Intelligence",d:"Understand GST & compliance"},
          {icon:"💰",t:"Savings Finder",d:"Discover credits & deductions"},
          {icon:"📈",t:"Loan Readiness",d:"Build your credit profile"},
          {icon:"🏛️",t:"Scheme Match",d:"Find government benefits"}
        ].map((f,i) => (
          <div key={i} style={{padding:14,background:"var(--bg-surface)",borderRadius:10,border:"1px solid var(--border)"}}>
            <div style={{fontSize:22,marginBottom:6}}>{f.icon}</div>
            <div style={{fontSize:12,fontWeight:700,color:"var(--paytm-navy)",marginBottom:2}}>{f.t}</div>
            <div style={{fontSize:11,color:"var(--text-muted)"}}>{f.d}</div>
          </div>
        ))}
      </div>
      <button className="btn btn-primary" style={{width:"100%",justifyContent:"center",padding:12,fontSize:14}} onClick={() => setStep(1)}>
        Get Started →
      </button>
      <p style={{textAlign:"center",fontSize:11,color:"var(--text-muted)",marginTop:12}}>Built for the Paytm Merchant Ecosystem</p>
    </div>,

    // Business Profile
    <div key="1">
      <h2 style={{fontSize:20,textAlign:"center",marginBottom:2}}>Your Business Profile</h2>
      <p style={{textAlign:"center",marginBottom:24,color:"var(--text-muted)",fontSize:12}}>Enter your real business details for accurate analysis</p>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Business Name *</label>
          <input className="form-input" placeholder="e.g. Sharma General Store" value={form.business_name} onChange={e => update("business_name", e.target.value)} style={{borderColor:errors.business_name?"var(--danger)":""}} />
          {errors.business_name && <span style={{fontSize:11,color:"var(--danger)"}}>{errors.business_name}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Owner Name *</label>
          <input className="form-input" placeholder="e.g. Rajesh Sharma" value={form.owner_name} onChange={e => update("owner_name", e.target.value)} style={{borderColor:errors.owner_name?"var(--danger)":""}} />
          {errors.owner_name && <span style={{fontSize:11,color:"var(--danger)"}}>{errors.owner_name}</span>}
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Business Type</label>
        <select className="form-select" value={form.business_type} onChange={e => update("business_type", e.target.value)}>
          {bizTypes.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">State</label>
          <select className="form-select" value={form.state} onChange={e => update("state", e.target.value)}>
            {states.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">City *</label>
          <input className="form-input" placeholder="e.g. Mumbai" value={form.city} onChange={e => update("city", e.target.value)} style={{borderColor:errors.city?"var(--danger)":""}} />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Monthly Revenue Range</label>
          <select className="form-select" value={form.monthly_revenue_range} onChange={e => update("monthly_revenue_range", e.target.value)}>
            {revRanges.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Years in Business</label>
          <input className="form-input" type="number" min="0" max="50" value={form.years_in_business} onChange={e => update("years_in_business", parseInt(e.target.value)||0)} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">GST Registered?</label>
        <div className="toggle-group">
          <div className={`toggle-option ${!form.gst_registered?"active":""}`} onClick={() => update("gst_registered",false)}>No</div>
          <div className={`toggle-option ${form.gst_registered?"active":""}`} onClick={() => update("gst_registered",true)}>Yes</div>
        </div>
      </div>
      {form.gst_registered && (
        <div className="form-group" style={{animation:"fadeIn 0.3s ease"}}>
          <label className="form-label">GSTIN</label>
          <input className="form-input" placeholder="e.g. 09AAACH7409R1ZZ" value={form.gstin} onChange={e => update("gstin", e.target.value)} />
        </div>
      )}
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">PAN</label>
          <input className="form-input" placeholder="e.g. ABCDE1234F" value={form.pan} onChange={e => update("pan", e.target.value.toUpperCase())} maxLength={10} />
        </div>
        <div className="form-group">
          <label className="form-label">Employees</label>
          <input className="form-input" type="number" min="0" value={form.num_employees} onChange={e => update("num_employees", parseInt(e.target.value)||0)} />
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:4}}>
        <button className="btn btn-secondary" style={{flex:1,justifyContent:"center"}} onClick={() => setStep(0)}>← Back</button>
        <button className="btn btn-primary" style={{flex:2,justifyContent:"center"}} onClick={() => { if(validateStep1()) setStep(2); }}>Continue →</button>
      </div>
    </div>,

    // Data Source
    <div key="2">
      <h2 style={{fontSize:20,textAlign:"center",marginBottom:2}}>Transaction Data</h2>
      <p style={{textAlign:"center",marginBottom:24,color:"var(--text-muted)",fontSize:12}}>Upload your data or use generated sample data</p>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginBottom:20}}>
        <div onClick={() => setDataSource("csv")} style={{padding:16,background:dataSource==="csv"?"#e0f5fd":"var(--bg-surface)",
          borderRadius:12,border:`1.5px solid ${dataSource==="csv"?"var(--paytm-blue)":"var(--border)"}`,cursor:"pointer"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:22}}>📁</span>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:700,color:dataSource==="csv"?"var(--paytm-navy)":"var(--text)"}}>Upload Transaction CSV</div>
              <div style={{fontSize:11,color:"var(--text-muted)",marginTop:1}}>Upload your own Paytm / bank statement</div>
            </div>
            {dataSource==="csv" && <span style={{color:"var(--paytm-blue)",fontWeight:700}}>✓</span>}
          </div>
          {dataSource==="csv" && (
            <div style={{marginTop:12}}>
              <input type="file" accept=".csv,.txt" onChange={handleCSV} style={{fontSize:12}} />
              {csvFileName && <div style={{fontSize:11,color:"var(--success)",marginTop:6}}>✅ {csvFileName} — {csvData?.length || 0} transactions loaded</div>}
              <div style={{fontSize:10,color:"var(--text-muted)",marginTop:6,lineHeight:1.5}}>
                CSV format: date, amount, direction (credit/debit), category, counterparty<br/>
                Headers are auto-detected. Minimum columns: date, amount.
              </div>
            </div>
          )}
        </div>
        <div onClick={() => setDataSource("demo")} style={{padding:16,background:dataSource==="demo"?"#e0f5fd":"var(--bg-surface)",
          borderRadius:12,border:`1.5px solid ${dataSource==="demo"?"var(--paytm-blue)":"var(--border)"}`,cursor:"pointer"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:22}}>⚡</span>
            <div style={{flex:1}}>
              <div style={{fontSize:13,fontWeight:700,color:dataSource==="demo"?"var(--paytm-navy)":"var(--text)"}}>Generate Sample Data</div>
              <div style={{fontSize:11,color:"var(--text-muted)",marginTop:1}}>Realistic 6-month transactions based on your profile</div>
            </div>
            {dataSource==="demo" && <span style={{color:"var(--paytm-blue)",fontWeight:700}}>✓</span>}
          </div>
        </div>
      </div>
      <div style={{padding:12,background:"var(--bg-surface)",borderRadius:10,border:"1px solid var(--border)",marginBottom:16}}>
        <div style={{fontSize:11,fontWeight:600,color:"var(--paytm-navy)",marginBottom:4}}>📋 Profile Summary</div>
        <div style={{fontSize:12,color:"var(--text-secondary)",lineHeight:1.7}}>
          <strong>{form.business_name}</strong> · {form.business_type}<br/>
          {form.city}, {form.state} · {form.years_in_business} years<br/>
          GST: {form.gst_registered?"Registered":"Not registered"} · Revenue: {form.monthly_revenue_range}
        </div>
      </div>
      <div className="disclaimer" style={{marginBottom:16,fontSize:11}}>
        <span>ℹ️</span>
        <span>All estimates are advisory. Consult a Chartered Accountant for official tax and compliance guidance.</span>
      </div>
      <div style={{display:"flex",gap:10}}>
        <button className="btn btn-secondary" style={{flex:1,justifyContent:"center"}} onClick={() => setStep(1)}>← Back</button>
        <button className="btn btn-primary" style={{flex:2,justifyContent:"center"}} onClick={handleComplete}>
          🚀 Analyze My Business
        </button>
      </div>
    </div>,
  ];

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-card" style={{animation:"fadeInUp 0.5s ease"}}>
        <div className="steps-indicator">
          {[0,1,2].map(i => <div key={i} className={`step-dot ${step===i?"active":""}`} />)}
        </div>
        {steps[step]}
      </div>
    </div>
  );
}

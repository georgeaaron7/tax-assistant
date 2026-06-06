"use client";
import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import TaxSummary from "./components/TaxSummary";
import LoanReadiness from "./components/LoanReadiness";
import Schemes from "./components/Schemes";
import Regulations from "./components/Regulations";
import ChatWidget from "./components/ChatWidget";
import Onboarding from "./components/Onboarding";
import ReportModal from "./components/ReportModal";

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [onboarded, setOnboarded] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [merchantProfile, setMerchantProfile] = useState(null);
  const [voiceTransactions, setVoiceTransactions] = useState([]);

  const handleOnboardComplete = (profile, csvRows) => {
    setMerchantProfile(profile);
    setOnboarded(true);
    setLoading(true);

    // POST custom profile to API
    fetch("/api/dashboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ merchant: profile, csv_transactions: csvRows }),
    })
      .then(r => r.json())
      .then(d => { setData(d.data); setLoading(false); })
      .catch(() => {
        // Fallback to GET with sample data
        fetch("/api/dashboard").then(r => r.json()).then(d => {
          setData(d.data); setLoading(false);
        });
      });
  };

  // Handle voice transactions from ChatWidget
  const handleVoiceTransaction = (txn) => {
    const formattedTxn = {
      txn_id: txn.txn_id,
      merchant_id: txn.merchant_id,
      date: txn.date,
      amount: txn.amount,
      direction: txn.direction === "outgoing" ? "debit" : "credit",
      counterparty_name: txn.description || "Voice Entry",
      category: txn.category,
      payment_method: "Voice Entry",
      source: "voice",
    };
    setVoiceTransactions(prev => [formattedTxn, ...prev]);

    // Update recent_transactions in data
    if (data) {
      setData(prev => ({
        ...prev,
        recent_transactions: [formattedTxn, ...(prev.recent_transactions || [])],
      }));
    }
  };

  if (!onboarded) return <Onboarding onComplete={handleOnboardComplete} />;

  if (loading) return (
    <div className="loading-container">
      <div className="spinner" />
      <p style={{color:"var(--text-secondary)",fontSize:14,fontWeight:500}}>Analyzing your transaction history...</p>
      <p style={{color:"var(--text-muted)",fontSize:12}}>Running tax engine, loan scoring & scheme matching</p>
    </div>
  );

  const pages = {
    dashboard: <Dashboard data={data} setPage={setPage} onReport={() => setShowReport(true)} voiceTransactions={voiceTransactions} />,
    tax: <TaxSummary data={data} />,
    loan: <LoanReadiness data={data} onReport={() => setShowReport(true)} />,
    schemes: <Schemes data={data} />,
    regulations: <Regulations />,
  };

  const titles = {
    dashboard: { h: "Dashboard", sub: "Your financial overview at a glance" },
    tax: { h: "Tax Intelligence", sub: "GST threshold, liability & compliance insights" },
    loan: { h: "Loan Readiness", sub: "Your credit profile & improvement plan" },
    schemes: { h: "Government Schemes", sub: "Schemes matched to your business profile" },
    regulations: { h: "Regulation Updates", sub: "Latest changes in financial regulations affecting your business" },
  };

  return (
    <div className="app-shell">
      <Sidebar page={page} setPage={setPage} data={data} />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h2>{titles[page]?.h}</h2>
            <p className="subtitle">{titles[page]?.sub}</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => setShowReport(true)}>📄 Report</button>
            <div className="tag tag-info">● Live</div>
          </div>
        </div>
        <div className="page-body">{pages[page]}</div>
      </main>
      <ChatWidget data={data} onTransaction={handleVoiceTransaction} />
      {showReport && <ReportModal data={data} onClose={() => setShowReport(false)} />}
    </div>
  );
}

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import Navbar from "./components/Navbar";
import Quiz from "./components/Quiz";
import Result from "./components/Result";
import Verify from "./components/Verify";

const CONTRACT_ADDRESS = "0xa0B0E99eE6785FCee6Db04D352D9771b4D83023E";
const EXAM_FEE = "0.01";


const ALCHEMY_URL = "https://eth-sepolia.g.alchemy.com/v2/LQXBpy73_mZZFYY3dI0Ay";

const CONTRACT_ABI = [
  "function checkCertified(address student) external view returns (bool)",
  "function isBanned(address student) external view returns (bool)",
  "function hasPaid(address student) external view returns (bool)",
  "function getFailedAttempts(address student) external view returns (uint256)",
  "function getStudent(address student) external view returns (uint256 score, bool certified, bool banned, bool paid, uint256 failedAttempts)",
  "function studentTokenId(address student) external view returns (uint256)",
  "function payExamFee() external payable",
];

const C = {
  rose: "#f472b6",
  roseD: "#db2777",
  violet: "#c084fc",
  violetD: "#9333ea",
  teal: "#2dd4bf",
  gold: "#fbbf24",
  border: "rgba(255,255,255,0.07)",
};

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');`;

/* =========================================================
   CERTIFIED SCREEN
========================================================= */
function AlreadyCertified({ account, tokenId, score, onSwitch }) {
  return (
    <div style={{ textAlign: "center", fontFamily: "'Outfit',sans-serif" }}>
      <style>{FONTS}</style>

      <div style={{ fontSize: 72 }}>🎓</div>

      <h1
        style={{
          fontSize: 30,
          fontWeight: 900,
          marginTop: 10,
          color: C.teal,
        }}
      >
        Already Certified
      </h1>

      <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: 28 }}>
        This wallet already owns an EduChain Soulbound Certificate.
      </p>

      <div
        style={{
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${C.border}`,
          borderRadius: 18,
          padding: 24,
          marginBottom: 18,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 14,
          }}
        >
          {[
            {
              label: "Score",
              value: `${score}%`,
              color: C.rose,
            },
            {
              label: "Token",
              value: `#${tokenId}`,
              color: C.violet,
            },
            {
              label: "Status",
              value: "Certified",
              color: C.teal,
            },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                background: "rgba(0,0,0,0.2)",
                borderRadius: 12,
                padding: 16,
              }}
            >
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: item.color,
                }}
              >
                {item.value}
              </div>

              <div
                style={{
                  fontSize: 10,
                  marginTop: 4,
                  color: "rgba(255,255,255,0.3)",
                  textTransform: "uppercase",
                }}
              >
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <a
        href={`https://sepolia.etherscan.io/address/${account}`}
        target="_blank"
        rel="noreferrer"
        style={{
          display: "inline-block",
          marginBottom: 18,
          textDecoration: "none",
          background: `${C.teal}15`,
          color: C.teal,
          padding: "12px 22px",
          borderRadius: 12,
          fontWeight: 700,
        }}
      >
        VIEW ON ETHERSCAN →
      </a>

      <div>
        <button
          onClick={onSwitch}
          style={{
            background: "transparent",
            border: `1px solid ${C.border}`,
            color: "rgba(255,255,255,0.4)",
            padding: "12px 22px",
            borderRadius: 12,
            cursor: "pointer",
          }}
        >
          Switch Wallet
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   BANNED SCREEN
========================================================= */
function BannedScreen({ onSwitch }) {
  return (
    <div style={{ textAlign:"center", fontFamily:"'Outfit',sans-serif", maxWidth:480, margin:"0 auto", padding:"40px 20px" }}>
      <style>{FONTS}{`
        @keyframes banned-pulse { 0%,100%{transform:scale(1);filter:drop-shadow(0 0 8px #f87171)} 50%{transform:scale(1.08);filter:drop-shadow(0 0 24px #f87171) drop-shadow(0 0 48px #ef4444)} }
        @keyframes banned-ring  { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes banned-fade  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes glitch-1 { 0%,90%,100%{clip-path:inset(0 0 100% 0)} 92%{clip-path:inset(20% 0 60% 0);transform:translateX(-3px)} 95%{clip-path:inset(60% 0 20% 0);transform:translateX(3px)} }
        @keyframes glitch-2 { 0%,88%,100%{clip-path:inset(0 0 100% 0)} 90%{clip-path:inset(50% 0 30% 0);transform:translateX(3px)} 94%{clip-path:inset(30% 0 50% 0);transform:translateX(-2px)} }
      `}</style>

      {/* Ban icon with rings */}
      <div style={{ position:"relative", width:130, height:130, margin:"0 auto 24px", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ position:"absolute", inset:0, border:"1.5px solid rgba(248,113,113,0.4)", borderTopColor:"#f87171", borderRadius:"50%", animation:"banned-ring 4s linear infinite" }}/>
        <div style={{ position:"absolute", inset:14, border:"1px solid rgba(239,68,68,0.3)", borderBottomColor:"#ef4444", borderRadius:"50%", animation:"banned-ring 2.5s linear infinite reverse" }}/>
        <div style={{
          width:70, height:70, borderRadius:"50%",
          background:"rgba(248,113,113,0.08)",
          border:"2px solid rgba(248,113,113,0.3)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:32, animation:"banned-pulse 2.5s ease-in-out infinite",
          position:"relative", zIndex:2,
        }}>
          🚫
        </div>
      </div>

      {/* Glitch title */}
      <div style={{ position:"relative", display:"inline-block", marginBottom:12, animation:"banned-fade 0.5s ease both" }}>
        <h1 style={{ fontSize:34, fontWeight:900, color:"#f87171", margin:0, letterSpacing:"-0.02em" }}>
          Wallet Banned
        </h1>
        <span aria-hidden style={{ position:"absolute", inset:0, fontSize:34, fontWeight:900, color:"#fb923c", margin:0, animation:"glitch-1 5s infinite" }}>
          Wallet Banned
        </span>
        <span aria-hidden style={{ position:"absolute", inset:0, fontSize:34, fontWeight:900, color:"#f87171", margin:0, animation:"glitch-2 5s 0.3s infinite" }}>
          Wallet Banned
        </span>
      </div>

      {/* Info card */}
      <div style={{
        background:"rgba(248,113,113,0.06)",
        border:"1px solid rgba(248,113,113,0.2)",
        borderRadius:16, padding:"20px 24px",
        marginBottom:24, animation:"banned-fade 0.5s 0.1s ease both", animationFillMode:"both",
      }}>
        <p style={{ color:"rgba(255,255,255,0.5)", fontSize:14, margin:"0 0 16px", lineHeight:1.6 }}>
          This wallet has exceeded the <span style={{ color:"#f87171", fontWeight:700 }}>maximum 3 attempts</span>. The ban is recorded permanently on the Sepolia blockchain and cannot be reversed.
        </p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
          {[
            { label:"Attempts Used", value:"3/3", color:"#f87171" },
            { label:"Status",        value:"Banned", color:"#fb923c" },
            { label:"On-Chain",      value:"✓ Recorded", color:"rgba(255,255,255,0.3)" },
          ].map((item,i) => (
            <div key={i} style={{ background:"rgba(0,0,0,0.2)", borderRadius:10, padding:"10px 8px" }}>
              <div style={{ fontSize:13, fontWeight:800, color:item.color }}>{item.value}</div>
              <div style={{ fontSize:9, color:"rgba(255,255,255,0.2)", textTransform:"uppercase", letterSpacing:"0.1em", marginTop:3 }}>{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Switch wallet button */}
      <button
        onClick={onSwitch}
        style={{
          background:"transparent",
          border:"1px solid rgba(255,255,255,0.1)",
          color:"rgba(255,255,255,0.4)",
          padding:"13px 28px",
          borderRadius:12, cursor:"pointer",
          fontFamily:"'Outfit',sans-serif",
          fontWeight:700, fontSize:13,
          letterSpacing:"0.06em",
          transition:"all 0.3s",
        }}
        onMouseEnter={e => { e.target.style.borderColor="rgba(248,113,113,0.4)"; e.target.style.color="#f87171"; }}
        onMouseLeave={e => { e.target.style.borderColor="rgba(255,255,255,0.1)"; e.target.style.color="rgba(255,255,255,0.4)"; }}
      >
        ↩ Switch Wallet
      </button>
    </div>
  );
}

/* =========================================================
   PAY SCREEN
========================================================= */
function PayExamScreen({ onPaid, failedAttempts }) {
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const attemptsLeft = 3 - failedAttempts;

  const handlePay = async () => {
    try {
      setError(""); setPaying(true);
      if (!window.ethereum) throw new Error("MetaMask not installed");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      if (Number(network.chainId) !== 11155111) throw new Error("Please switch MetaMask to Sepolia");
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.payExamFee({ value: ethers.parseEther(EXAM_FEE) });
      await tx.wait();
      onPaid();
    } catch (err) {
      setError(err.reason || err.shortMessage || err.message || "Payment failed");
    } finally { setPaying(false); }
  };

  return (
    <div style={{ fontFamily:"'Outfit',sans-serif", maxWidth:560, margin:"0 auto" }}>
      <style>{`
        @keyframes eth-float2 { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes eth-glow2  { 0%,100%{filter:drop-shadow(0 0 8px #f472b6)} 50%{filter:drop-shadow(0 0 28px #f472b6) drop-shadow(0 0 50px #c084fc)} }
        @keyframes ring-cw2   { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes ring-ccw2  { from{transform:rotate(0deg)} to{transform:rotate(-360deg)} }
        @keyframes fade-up2   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pay-pulse  { 0%,100%{box-shadow:0 0 0 0 rgba(244,114,182,0.4)} 50%{box-shadow:0 0 0 10px rgba(244,114,182,0)} }
        @keyframes shimmer2   { 0%{background-position:200% center} 100%{background-position:-200% center} }
        .pay-btn:hover { transform:scale(1.02) !important; box-shadow:0 0 40px rgba(244,114,182,0.5) !important; }
        .pay-btn:active { transform:scale(0.98) !important; }
      `}</style>

      {/* ETH Logo */}
      <div style={{ position:"relative", width:120, height:120, margin:"0 auto 20px", display:"flex", alignItems:"center", justifyContent:"center", animation:"fade-up2 0.5s ease both" }}>
        <div style={{ position:"absolute", inset:0, border:"1.5px solid rgba(244,114,182,0.5)", borderTopColor:"#f472b6", borderRadius:"50%", animation:"ring-cw2 3s linear infinite" }}/>
        <div style={{ position:"absolute", inset:16, border:"1px solid rgba(192,132,252,0.4)", borderBottomColor:"#c084fc", borderRadius:"50%", animation:"ring-ccw2 2s linear infinite" }}/>
        <svg width="48" height="48" viewBox="0 0 52 52"
          style={{ animation:"eth-float2 3s ease-in-out infinite, eth-glow2 2.5s ease-in-out infinite", position:"relative", zIndex:2 }}>
          <polygon points="26,4 44,26 26,35 8,26"  fill="#f472b6" opacity="0.95"/>
          <polygon points="26,35 44,26 26,48 8,26" fill="#c084fc" opacity="0.75"/>
          <polygon points="26,4 44,26 26,30"        fill="white"   opacity="0.25"/>
          <polygon points="26,30 44,26 26,48"       fill="white"   opacity="0.12"/>
        </svg>
      </div>

      {/* Title */}
      <div style={{ textAlign:"center", marginBottom:28, animation:"fade-up2 0.5s 0.1s ease both", animationFillMode:"both" }}>
        <h1 style={{
          fontSize:30, fontWeight:900, margin:"0 0 8px",
          background:"linear-gradient(135deg,#f472b6 0%,#c084fc 50%,#f472b6 100%)",
          backgroundSize:"200% auto",
          WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
          animation:"shimmer2 3s linear infinite",
        }}>
          Start EduChain Assessment
        </h1>
        <p style={{ color:"rgba(255,255,255,0.3)", fontSize:13, margin:0 }}>
          Pay exam fee to unlock your session · Sepolia Testnet
        </p>
      </div>

      {/* Creative info cards */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:20, animation:"fade-up2 0.5s 0.2s ease both", animationFillMode:"both" }}>
        
        {/* Attempts card */}
        <div style={{
          gridColumn:"1/-1",
          background:"linear-gradient(135deg,rgba(244,114,182,0.08),rgba(192,132,252,0.06))",
          border:"1px solid rgba(244,114,182,0.2)",
          borderRadius:16, padding:"18px 20px",
          display:"flex", alignItems:"center", justifyContent:"space-between",
        }}>
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:4 }}>Attempts Remaining</div>
            <div style={{ fontSize:28, fontWeight:900, color:"#f472b6" }}>{attemptsLeft} <span style={{ fontSize:14, color:"rgba(255,255,255,0.3)", fontWeight:400 }}>/ 3</span></div>
          </div>
          <div style={{ display:"flex", gap:6 }}>
            {[0,1,2].map(i => (
              <div key={i} style={{
                width:14, height:14, borderRadius:"50%",
                background: i < attemptsLeft ? "#f472b6" : "rgba(255,255,255,0.1)",
                boxShadow: i < attemptsLeft ? "0 0 8px #f472b6" : "none",
                transition:"all 0.3s",
              }}/>
            ))}
          </div>
        </div>

        {/* Fee card */}
        <div style={{
          background:"rgba(255,255,255,0.03)",
          border:"1px solid rgba(255,255,255,0.07)",
          borderRadius:16, padding:"16px",
        }}>
          <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:6 }}>Exam Fee</div>
          <div style={{ fontSize:22, fontWeight:900, color:"white" }}>0.01 <span style={{ fontSize:13, color:"#c084fc" }}>ETH</span></div>
          <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:4 }}>≈ Sepolia Testnet</div>
        </div>

        {/* Pass card */}
        <div style={{
          background:"rgba(255,255,255,0.03)",
          border:"1px solid rgba(255,255,255,0.07)",
          borderRadius:16, padding:"16px",
        }}>
          <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:6 }}>To Pass</div>
          <div style={{ fontSize:22, fontWeight:900, color:"#2dd4bf" }}>60% <span style={{ fontSize:13, color:"rgba(255,255,255,0.3)" }}>correct</span></div>
          <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:4 }}>10 random questions</div>
        </div>

        {/* NFT reward banner */}
        <div style={{
          gridColumn:"1/-1",
          background:"rgba(255,255,255,0.02)",
          border:"1px solid rgba(255,255,255,0.06)",
          borderRadius:14, padding:"12px 16px",
          display:"flex", alignItems:"center", gap:10,
        }}>
          <div style={{ fontSize:18 }}>⬡</div>
          <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)", lineHeight:1.5 }}>
            Pass and receive a <span style={{ color:"#f472b6", fontWeight:700 }}>Soulbound NFT Certificate</span> — permanently on-chain, non-transferable
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{ background:"rgba(248,113,113,0.08)", border:"1px solid rgba(248,113,113,0.2)", borderRadius:12, padding:14, marginBottom:16, color:"#f87171", fontSize:13 }}>
          ⚠ {error}
        </div>
      )}

      {/* Pay button */}
      <button
        className="pay-btn"
        onClick={handlePay}
        disabled={paying}
        style={{
          width:"100%", border:"none", borderRadius:16, padding:"18px",
          cursor: paying ? "default" : "pointer",
          background: paying ? "rgba(255,255,255,0.05)" : "linear-gradient(135deg,#9333ea,#db2777)",
          color:"white", fontWeight:800, fontSize:15,
          transition:"all 0.3s cubic-bezier(0.4,0,0.2,1)",
          animation: paying ? "none" : "pay-pulse 2s ease-in-out infinite",
          letterSpacing:"0.06em",
        }}
      >
        {paying ? "⏳ Processing Transaction..." : `⬡ PAY ${EXAM_FEE} ETH — UNLOCK EXAM`}
      </button>
    </div>
  );
}

/* =========================================================
   MAIN APP
========================================================= */
function App() {
  const [account, setAccount] = useState(null);

  const [page, setPage] = useState("home");

  const [stage, setStage] = useState("pay");

  const [status, setStatus] = useState(null);

  const [result, setResult] = useState(null);

  const [checkingStatus, setCheckingStatus] = useState(false);

  /* =========================================================
     FETCH BLOCKCHAIN STATUS
  ========================================================= */
  const fetchStatus = async (wallet) => {
    try {
      setCheckingStatus(true);

      const provider = new ethers.JsonRpcProvider(ALCHEMY_URL);

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        provider
      );

      const data = await contract.getStudent(wallet);

      let tokenId = 0;

      if (data[1]) {
        tokenId = await contract.studentTokenId(wallet);
      }

      setStatus({
        score: Number(data[0]),
        certified: data[1],
        banned: data[2],
        paid: data[3],
        failedAttempts: Number(data[4]),
        tokenId: Number(tokenId),
      });

if (data[3] && !data[1] && !data[2]) {
    setStage("quiz");
} else if (data[1] || data[2]) {
    setStage("pay");
}
    } catch (err) {
      console.error(err);

      setStatus({
        score: 0,
        certified: false,
        banned: false,
        paid: false,
        failedAttempts: 0,
        tokenId: 0,
      });

      setStage("pay");
    } finally {
      setCheckingStatus(false);
    }
  };

  /* =========================================================
     ACCOUNT CHANGE
  ========================================================= */
  useEffect(() => {
    if (!account) {
      setStatus(null);
      setStage("pay");
      return;
    }

    fetchStatus(account);
  }, [account]);

  /* =========================================================
     METAMASK EVENTS
  ========================================================= */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      setAccount(accounts[0] || null);

      setResult(null);

      setStage("pay");
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    window.ethereum.on(
      "accountsChanged",
      handleAccountsChanged
    );

    window.ethereum.on(
      "chainChanged",
      handleChainChanged
    );

    return () => {
      window.ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );

      window.ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      );
    };
  }, []);

  /* =========================================================
     AFTER PAYMENT
  ========================================================= */
  const handlePaid = async () => {
    await fetchStatus(account);

    setStage("quiz");
  };

  /* =========================================================
     AFTER QUIZ
  ========================================================= */
const handleQuizComplete = async (data) => {
    setResult(data);
    setStage("result");}

  /* =========================================================
     RESET
  ========================================================= */
const handleReset = async () => {
    setResult(null);
    setStage("pay");        // ← روح لـ pay مباشرة
    await fetchStatus(account);
};

  /* =========================================================
     SWITCH WALLET
  ========================================================= */
  const handleSwitch = () => {
    setAccount(null);

    setStatus(null);

    setResult(null);

    setStage("pay");
  };

  /* =========================================================
     HOME CONTENT
  ========================================================= */
  const renderHome = () => {
   if (!account) {
  return (
    <div style={{ textAlign:"center", padding:"50px 20px", fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden" }}>
      <style>{`
        @keyframes eth-float  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes eth-glow   { 0%,100%{filter:drop-shadow(0 0 8px #f472b6)} 50%{filter:drop-shadow(0 0 30px #f472b6) drop-shadow(0 0 60px #c084fc)} }
        @keyframes ring-cw    { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes ring-ccw   { from{transform:rotate(0deg)} to{transform:rotate(-360deg)} }
        @keyframes shimmer-tx { 0%{background-position:200% center} 100%{background-position:-200% center} }
        @keyframes fade-up    { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes particle   { 0%{transform:translateY(0) scale(1);opacity:0.6} 100%{transform:translateY(-120px) scale(0);opacity:0} }
        @keyframes scan-line  { 0%{top:0%} 100%{top:100%} }
        @keyframes pulse-ring { 0%,100%{transform:scale(1);opacity:0.3} 50%{transform:scale(1.08);opacity:0.6} }
      `}</style>

      {/* BG particles */}
      {[...Array(12)].map((_,i) => (
        <div key={i} style={{
          position:"absolute",
          left:`${8 + (i*7.5)%90}%`,
          bottom:`${10 + (i*13)%40}%`,
          width: i%3===0 ? 3 : 2,
          height: i%3===0 ? 3 : 2,
          borderRadius:"50%",
          background: i%2===0 ? "#f472b6" : "#c084fc",
          animation:`particle ${2.5 + (i%4)*0.7}s ease-out ${(i%5)*0.4}s infinite`,
          opacity:0.5,
        }}/>
      ))}

      {/* Scan line */}
      <div style={{
        position:"absolute", left:0, right:0, height:1,
        background:"linear-gradient(90deg, transparent, rgba(244,114,182,0.3), transparent)",
        animation:"scan-line 4s linear infinite",
        pointerEvents:"none",
      }}/>

      {/* ETH Logo */}
      <div style={{ position:"relative", width:140, height:140, margin:"0 auto 8px", display:"flex", alignItems:"center", justifyContent:"center", animation:"fade-up 0.5s ease both" }}>
        <div style={{ position:"absolute", inset:-10, border:"1px solid rgba(244,114,182,0.15)", borderRadius:"50%", animation:"pulse-ring 3s ease-in-out infinite" }}/>
        <div style={{ position:"absolute", inset:0, border:"1.5px solid rgba(244,114,182,0.5)", borderTopColor:"#f472b6", borderRadius:"50%", animation:"ring-cw 3s linear infinite" }}/>
        <div style={{ position:"absolute", inset:16, border:"1px solid rgba(192,132,252,0.4)", borderBottomColor:"#c084fc", borderRadius:"50%", animation:"ring-ccw 2s linear infinite" }}/>
        <div style={{ position:"absolute", inset:30, border:"1px solid rgba(244,114,182,0.2)", borderLeftColor:"#f472b6aa", borderRadius:"50%", animation:"ring-cw 5s linear infinite" }}/>
        <svg width="52" height="52" viewBox="0 0 52 52"
          style={{ animation:"eth-float 3s ease-in-out infinite, eth-glow 2.5s ease-in-out infinite", position:"relative", zIndex:2 }}>
          <polygon points="26,4 44,26 26,35 8,26"  fill="#f472b6" opacity="0.95"/>
          <polygon points="26,35 44,26 26,48 8,26" fill="#c084fc" opacity="0.75"/>
          <polygon points="26,4 44,26 26,30"        fill="white"   opacity="0.25"/>
          <polygon points="26,30 44,26 26,48"       fill="white"   opacity="0.12"/>
        </svg>
      </div>

      {/* Badge */}
      <div style={{ animation:"fade-up 0.5s 0.1s ease both", marginBottom:16 }}>
        <span style={{
          fontSize:10, fontWeight:700, letterSpacing:"0.35em",
          color:"#f472b6", textTransform:"uppercase",
          background:"rgba(244,114,182,0.08)",
          border:"1px solid rgba(244,114,182,0.25)",
          borderRadius:999, padding:"5px 16px",
        }}>
          ✦ Blockchain Certification Protocol ✦
        </span>
      </div>

      {/* Title */}
      <h1 style={{
        fontSize:38, fontWeight:900, margin:"0 0 10px",
        background:"linear-gradient(135deg,#f472b6 0%,#c084fc 50%,#f472b6 100%)",
        backgroundSize:"200% auto",
        WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
        animation:"shimmer-tx 3s linear infinite, fade-up 0.5s 0.2s ease both",
        animationFillMode:"both",
      }}>
        Connect MetaMask
      </h1>

      <p style={{ color:"rgba(255,255,255,0.35)", fontSize:14, marginBottom:32, animation:"fade-up 0.5s 0.3s ease both", animationFillMode:"both" }}>
        Connect your wallet to begin the EduChain assessment
      </p>

      {/* Stats row */}
      <div style={{
        display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr",
        gap:10, maxWidth:500, margin:"0 auto 32px",
        animation:"fade-up 0.5s 0.4s ease both", animationFillMode:"both",
      }}>
        {[
          { icon:"◈", label:"Questions", value:"10" },
          { icon:"◎", label:"Pass Score", value:"≥60%" },
          { icon:"△", label:"Attempts",  value:"Max 3" },
          { icon:"⬡", label:"Reward",    value:"NFT" },
        ].map((item,i) => (
          <div key={i} style={{
            background:"rgba(255,255,255,0.03)",
            border:"1px solid rgba(255,255,255,0.07)",
            borderRadius:12, padding:"12px 8px", textAlign:"center",
          }}>
            <div style={{ fontSize:16, color:"#f472b6", marginBottom:4 }}>{item.icon}</div>
            <div style={{ fontSize:13, fontWeight:800, color:"white" }}>{item.value}</div>
            <div style={{ fontSize:9, color:"rgba(255,255,255,0.25)", textTransform:"uppercase", letterSpacing:"0.1em", marginTop:2 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Info */}
      <div style={{
        animation:"fade-up 0.5s 0.5s ease both", animationFillMode:"both",
        background:"linear-gradient(135deg,rgba(192,132,252,0.06),rgba(244,114,182,0.04))",
        border:"1px solid rgba(244,114,182,0.2)",
        borderRadius:14, padding:"14px 24px", maxWidth:420, margin:"0 auto",
        fontSize:12, color:"rgba(255,255,255,0.3)", lineHeight:1.6,
      }}>
         Your results are minted as a <span style={{ color:"#f472b6", fontWeight:700 }}>Soulbound NFT</span> — permanently recorded on the Sepolia blockchain
      </div>
    </div>
  );
}
    if (!status) return null;

    // CERTIFIED
    if (status.certified) {
      return (
        <AlreadyCertified
          account={account}
          tokenId={status.tokenId}
          score={status.score}
          onSwitch={handleSwitch}
        />
      );
    }

    // BANNED
    if (status.banned) {
      return (
        <BannedScreen onSwitch={handleSwitch} />
      );
    }

    // QUIZ
    if (stage === "quiz") {
      return (
        <Quiz
          account={account}
          onComplete={handleQuizComplete}
          failedAttempts={status.failedAttempts}
        />
      );
    }

    // RESULT
    if (stage === "result") {
      return (
        <Result
          result={result}
          account={account}
          onReset={handleReset}
          attemptsLeft={
            3 - status.failedAttempts
          }
        />
      );
    }

    // PAY
    return (
      <PayExamScreen
        onPaid={handlePaid}
        failedAttempts={status.failedAttempts}
      />
    );
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0d0a12",
        color: "white",
      }}
    >
      <style>{FONTS}</style>

      <Navbar
        account={account}
        setAccount={setAccount}
      />

      {/* NAVIGATION */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 10,
          paddingTop: 22,
        }}
      >
        {[
          {
            id: "home",
            label: "◈ Assessment",
          },
          {
            id: "verify",
            label: "⬡ Verify Certificate",
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setPage(tab.id)}
            style={{
              borderRadius: 999,
              padding: "10px 22px",
              cursor: "pointer",
              fontWeight: 700,
              border: `1px solid ${
                page === tab.id
                  ? `${C.rose}60`
                  : C.border
              }`,
              background:
                page === tab.id
                  ? "rgba(244,114,182,0.08)"
                  : "transparent",
              color:
                page === tab.id
                  ? C.rose
                  : "rgba(255,255,255,0.35)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONTENT */}
      <main
        style={{
          maxWidth: 720,
          margin: "0 auto",
          padding: "34px 16px",
        }}
      >
        {page === "home" && renderHome()}

        {page === "verify" && <Verify />}
      </main>
    </div>
  );
}

export default App;
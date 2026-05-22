import { useState, useEffect } from "react";
import { ethers } from "ethers";

// ─── Constants ────────────────────────────────────────────────────
const CONTRACT_ADDRESS = "0xa0B0E99eE6785FCee6Db04D352D9771b4D83023E";

const CONTRACT_ABI = [
  "function getStudent(address student) external view returns (uint256 score, bool certified, bool banned, bool paid, uint256 failedAttempts)",
  "function studentTokenId(address student) external view returns (uint256)",
  "function tokenURI(uint256 tokenId) external view returns (string)",
];

const ALCHEMY_URL = "https://eth-sepolia.g.alchemy.com/v2/LQXBpy73_mZZFYY3dI0Ay";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');`;

const C = {
  rose:    "#f472b6",
  roseD:   "#db2777",
  violet:  "#c084fc",
  violetD: "#9333ea",
  teal:    "#2dd4bf",
  gold:    "#fbbf24",
  red:     "#f87171",
  card:    "rgba(255,255,255,0.03)",
  border:  "rgba(255,255,255,0.07)",
};

// ─── Animated Number ──────────────────────────────────────────────
function AnimatedNumber({ target, duration = 1200 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start = null;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);

  return <>{value}</>;
}

// ─── Score Ring ───────────────────────────────────────────────────
function ScoreRing({ score, passed }) {
  const r = 58;
  const circ = 2 * Math.PI * r;
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setProg(score / 100), 200);
    return () => clearTimeout(t);
  }, [score]);

  const color = passed ? C.teal : C.red;
  const gradId = passed ? "ringGradPass" : "ringGradFail";

  return (
    <div style={{ position: "relative", width: 160, height: 160, margin: "0 auto" }}>
      <style>{`
        @keyframes ring-glow-pass { 0%,100%{filter:drop-shadow(0 0 8px ${C.teal})} 50%{filter:drop-shadow(0 0 22px ${C.teal})} }
        @keyframes ring-glow-fail { 0%,100%{filter:drop-shadow(0 0 8px ${C.red})} 50%{filter:drop-shadow(0 0 20px ${C.red})} }
      `}</style>
      <svg
        width="160" height="160" viewBox="0 0 160 160"
        style={{ animation: `${passed ? "ring-glow-pass" : "ring-glow-fail"} 3s ease-in-out infinite` }}
      >
        <defs>
          {passed ? (
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={C.violet} />
              <stop offset="100%" stopColor={C.teal} />
            </linearGradient>
          ) : (
            <linearGradient id={gradId}>
              <stop offset="0%" stopColor={C.red} />
              <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
          )}
        </defs>
        <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
        <circle
          cx="80" cy="80" r={r}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - prog)}
          transform="rotate(-90 80 80)"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <div style={{ fontSize: 32, fontWeight: 900, color, fontFamily: "'Outfit',sans-serif" }}>
          <AnimatedNumber target={score} />%
        </div>
        <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.15em", textTransform: "uppercase", marginTop: 2 }}>
          Score
        </div>
      </div>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────
function StatCard({ label, value, accent, icon }) {
  return (
    <div style={{
      background: C.card,
      border: `1px solid ${C.border}`,
      borderRadius: 14, padding: "16px 12px",
      textAlign: "center", flex: 1,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 0%,${accent}15,transparent 70%)` }} />
      {icon && <div style={{ fontSize: 18, marginBottom: 6 }}>{icon}</div>}
      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 17, fontWeight: 500, color: accent }}>{value}</div>
      <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 10, color: "rgba(255,255,255,0.25)", marginTop: 4, letterSpacing: "0.1em", textTransform: "uppercase" }}>{label}</div>
    </div>
  );
}

// ─── AI Feedback Card ─────────────────────────────────────────────
function AIFeedbackCard({ feedback, performanceLevel, aiScore }) {
  const levelColors = {
    Excellent:  C.teal,
    Good:       C.violet,
    Pass:       C.gold,
    "Weak Pass": "#fb923c",
    Fail:       C.red,
  };
  const color = levelColors[performanceLevel] || C.violet;

  return (
    <div style={{
      background: `linear-gradient(135deg, rgba(255,255,255,0.025), ${color}08)`,
      border: `1px solid ${color}30`,
      borderRadius: 16, padding: 20, marginBottom: 16,
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: color,
            boxShadow: `0 0 8px ${color}`,
          }} />
          <span style={{
            fontFamily: "'Outfit',sans-serif", fontSize: 11, fontWeight: 700,
            color, letterSpacing: "0.12em", textTransform: "uppercase",
          }}>
            AI Analysis
          </span>
        </div>
        <div style={{
          background: `${color}18`,
          border: `1px solid ${color}40`,
          borderRadius: 8, padding: "4px 12px",
          fontFamily: "'Outfit',sans-serif", fontSize: 12, fontWeight: 700, color,
        }}>
          {performanceLevel}
        </div>
      </div>

      <p style={{
        fontFamily: "'Outfit',sans-serif", fontSize: 14,
        color: "rgba(255,255,255,0.7)", lineHeight: 1.6, margin: "0 0 12px",
      }}>
        {feedback}
      </p>

      {aiScore !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontFamily: "'Outfit',sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
            AI Score
          </span>
          <div style={{
            flex: 1, height: 4, borderRadius: 999,
            background: "rgba(255,255,255,0.06)", overflow: "hidden",
          }}>
            <div style={{
              height: "100%",
              width: `${Math.min(aiScore, 100)}%`,
              background: `linear-gradient(90deg, ${C.violetD}, ${color})`,
              borderRadius: 999,
              transition: "width 1s ease",
            }} />
          </div>
          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color }}>
            {typeof aiScore === "number" ? aiScore.toFixed(1) : aiScore}
          </span>
        </div>
      )}
    </div>
  );
}

// ─── Certificate Card (showed after passing) ──────────────────────
function CertCard({ account, score, tokenId, txHash, tokenURI }) {
  const short = account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "0x???";

  return (
    <div style={{
      background: "linear-gradient(135deg, #12091f, #1a0f2e, #0f1218)",
      border: `1px solid ${C.rose}30`,
      borderRadius: 16, padding: 24, marginBottom: 16,
      position: "relative", overflow: "hidden",
    }}>
      {/* decorative corner */}
      <div style={{
        position: "absolute", top: 0, right: 0,
        width: 80, height: 80,
        background: `radial-gradient(circle at top right, ${C.rose}20, transparent 70%)`,
      }} />

      <div style={{
        fontFamily: "'Outfit',sans-serif", fontSize: 10,
        letterSpacing: "0.3em", color: C.rose,
        textTransform: "uppercase", fontWeight: 600, marginBottom: 12,
      }}>
        ✦ EduChain Soulbound Certificate
      </div>

      <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 20, fontWeight: 800, color: "white", marginBottom: 4 }}>
        Blockchain Fundamentals
      </div>
      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: "rgba(255,255,255,0.25)", marginBottom: 16 }}>
        Sepolia Testnet · ERC-721 · Non-Transferable
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
        {[
          { label: "Score",    value: `${score}%`,    accent: C.rose },
          { label: "Token ID", value: `#${tokenId}`,  accent: C.violet },
          { label: "Status",   value: "Certified",    accent: C.teal },
        ].map((item, i) => (
          <div key={i} style={{
            background: "rgba(0,0,0,0.25)", borderRadius: 10,
            padding: 12, textAlign: "center",
            border: "1px solid rgba(255,255,255,0.05)",
          }}>
            <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 16, fontWeight: 800, color: item.accent }}>
              {item.value}
            </div>
            <div style={{ fontFamily: "'Outfit',sans-serif", fontSize: 9, color: "rgba(255,255,255,0.25)", letterSpacing: "0.1em", textTransform: "uppercase", marginTop: 3 }}>
              {item.label}
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontFamily: "'DM Mono',monospace", fontSize: 11, color: "rgba(255,255,255,0.2)" }}>
        {short}
      </div>

      {/* Links */}
      <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
        {txHash && (
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank" rel="noreferrer"
            style={{
              fontFamily: "'Outfit',sans-serif", fontSize: 11, fontWeight: 700,
              color: C.teal, textDecoration: "none",
              background: `${C.teal}12`,
              border: `1px solid ${C.teal}30`,
              borderRadius: 8, padding: "7px 14px",
            }}
          >
            View TX →
          </a>
        )}
        <a
          href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
          target="_blank" rel="noreferrer"
          style={{
            fontFamily: "'Outfit',sans-serif", fontSize: 11, fontWeight: 700,
            color: C.violet, textDecoration: "none",
            background: `${C.violet}12`,
            border: `1px solid ${C.violet}30`,
            borderRadius: 8, padding: "7px 14px",
          }}
        >
          View Contract →
        </a>
        {tokenURI && tokenURI.startsWith("ipfs://") && (
          <a
            href={`https://ipfs.io/ipfs/${tokenURI.replace("ipfs://", "")}`}
            target="_blank" rel="noreferrer"
            style={{
              fontFamily: "'Outfit',sans-serif", fontSize: 11, fontWeight: 700,
              color: C.gold, textDecoration: "none",
              background: `${C.gold}12`,
              border: `1px solid ${C.gold}30`,
              borderRadius: 8, padding: "7px 14px",
            }}
          >
            View IPFS →
          </a>
        )}
      </div>
    </div>
  );
}

// ─── Failed Card ──────────────────────────────────────────────────
function FailedCard({ attemptsLeft, onReset }) {
  const banned = attemptsLeft <= 0;

  return (
    <div style={{
      background: "rgba(248,113,113,0.05)",
      border: "1px solid rgba(248,113,113,0.2)",
      borderRadius: 16, padding: 24, marginBottom: 16,
      textAlign: "center",
    }}>
      <div style={{ fontSize: 42, marginBottom: 12 }}>{banned ? "🚫" : "❌"}</div>
      <div style={{
        fontFamily: "'Outfit',sans-serif", fontSize: 20, fontWeight: 900,
        color: C.red, marginBottom: 8,
      }}>
        {banned ? "Wallet Banned" : "Not Passed"}
      </div>
      <p style={{ fontFamily: "'Outfit',sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", marginBottom: 20 }}>
        {banned
          ? "You have used all 3 attempts. This wallet is permanently banned."
          : `You need ≥ 60% to pass. You have ${attemptsLeft} attempt${attemptsLeft !== 1 ? "s" : ""} remaining.`
        }
      </p>

      {!banned && (
        <button
          onClick={onReset}
          style={{
            background: `linear-gradient(135deg, ${C.violetD}, ${C.roseD})`,
            border: "none", borderRadius: 12,
            padding: "14px 32px",
            color: "white", fontFamily: "'Outfit',sans-serif",
            fontWeight: 800, fontSize: 13,
            cursor: "pointer", letterSpacing: "0.06em",
          }}
        >
          ↺ TRY AGAIN
        </button>
      )}
    </div>
  );
}

// ─── On-chain Status Fetcher ──────────────────────────────────────
function useOnChainStatus(account, triggerRefresh) {
  const [chainData, setChainData] = useState(null);

  useEffect(() => {
    if (!account) return;
    const fetch = async () => {
      try {
        const provider = new ethers.JsonRpcProvider(ALCHEMY_URL);
        const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
        // ✅ FIX: destructure بالترتيب الصح من العقد
        const [score, certified, banned, paid, failedAttempts] = await contract.getStudent(account);
        let tokenId = 0;
        let tokenURIVal = "";
        if (certified) {
          tokenId = await contract.studentTokenId(account);
          try { tokenURIVal = await contract.tokenURI(tokenId); } catch (_) {}
        }
        setChainData({
          score:         Number(score),
          certified,
          banned,
          paid,
          failedAttempts: Number(failedAttempts),
          tokenId:        Number(tokenId),
          tokenURI:       tokenURIVal,
        });
      } catch (err) {
        console.error("Chain fetch error:", err);
      }
    };
    fetch();
  }, [account, triggerRefresh]);

  return chainData;
}

// ─── Main Result Component ────────────────────────────────────────
// ✅ FIX: لا يوجد mintCertificate — الـ minting بيحصل automatically
//         من الـ backend في submit-answers عبر submitResult() في العقد
function Result({ result, account, onReset, attemptsLeft }) {
  const [refreshKey, setRefreshKey] = useState(0);
  const chainData = useOnChainStatus(account, refreshKey);

  // بعد ما بيجي result نعمل refresh للـ chain data
  useEffect(() => {
    if (result) {
      const t = setTimeout(() => setRefreshKey(k => k + 1), 3000);
      return () => clearTimeout(t);
    }
  }, [result]);

  // Guard: لو مفيش result بعد
  if (!result) {
    return (
      <div style={{ textAlign: "center", padding: 60, color: "rgba(255,255,255,0.35)", fontFamily: "'Outfit',sans-serif" }}>
        No result yet. Complete the exam first.
      </div>
    );
  }

  const passed        = result.score >= 60;
  const txHash        = result.tx_hash;
  const tokenURI      = result.token_uri || chainData?.tokenURI || "";
  const tokenId       = chainData?.tokenId ?? 0;
  const currentAttempts = attemptsLeft !== undefined ? attemptsLeft : (3 - (chainData?.failedAttempts ?? 0));

  return (
    <div style={{ maxWidth: 600, margin: "0 auto", fontFamily: "'Outfit',sans-serif" }}>
      <style>{FONTS}{`
        @keyframes fade-up { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pass-glow { 0%,100%{box-shadow:0 0 20px rgba(45,212,191,0.15)} 50%{box-shadow:0 0 40px rgba(45,212,191,0.3)} }
        @keyframes fail-pulse { 0%,100%{opacity:1} 50%{opacity:0.85} }
      `}</style>

      {/* Header badge */}
      <div style={{ textAlign: "center", marginBottom: 24, animation: "fade-up 0.5s ease both" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: passed ? `rgba(45,212,191,0.1)` : "rgba(248,113,113,0.08)",
          border: `1px solid ${passed ? C.teal : C.red}40`,
          borderRadius: 999, padding: "8px 20px",
        }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: passed ? C.teal : C.red }} />
          <span style={{
            fontSize: 11, fontWeight: 700, letterSpacing: "0.15em",
            textTransform: "uppercase", color: passed ? C.teal : C.red,
          }}>
            {passed ? "Access Granted" : "Access Denied"}
          </span>
        </div>
      </div>

      {/* Score ring */}
      <div style={{ animation: "fade-up 0.5s 0.1s ease both", marginBottom: 24 }}>
        <ScoreRing score={result.score} passed={passed} />
        <div style={{ textAlign: "center", marginTop: 12, fontSize: 22, fontWeight: 900, color: passed ? C.teal : C.red }}>
          {passed ? "PASSED ✦" : "FAILED"}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, animation: "fade-up 0.5s 0.2s ease both" }}>
        <StatCard label="Correct" value={`${result.correct ?? "—"}/${result.total ?? 10}`} accent={C.violet} icon="◈" />
        <StatCard label="Time"    value={result.completionTime ? `${result.completionTime}s` : "—"} accent={C.gold} icon="⏱" />
        <StatCard label="Attempts Left" value={currentAttempts} accent={passed ? C.teal : C.red} icon="△" />
      </div>

      {/* AI Feedback */}
      {result.feedback && (
        <div style={{ animation: "fade-up 0.5s 0.3s ease both" }}>
          <AIFeedbackCard
            feedback={result.feedback}
            performanceLevel={result.performance_level || "—"}
            aiScore={result.ai_score}
          />
        </div>
      )}

      {/* Certificate (pass) or Retry (fail) */}
      <div style={{ animation: "fade-up 0.5s 0.4s ease both" }}>
        {passed ? (
          <CertCard
            account={account}
            score={result.score}
            tokenId={tokenId}
            txHash={txHash}
            tokenURI={tokenURI}
          />
        ) : (
          <FailedCard attemptsLeft={currentAttempts} onReset={onReset} />
        )}
      </div>

      {/* Blockchain status note */}
      {passed && (
        <div style={{
          animation: "fade-up 0.5s 0.5s ease both",
          background: C.card, border: `1px solid ${C.border}`,
          borderRadius: 12, padding: "12px 16px",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.teal, flexShrink: 0 }} />
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
            NFT minted automatically on-chain · Soulbound · Non-transferable
          </span>
        </div>
      )}

      {/* Backend error note */}
      {result.error && (
        <div style={{
          marginTop: 14, background: "rgba(248,113,113,0.06)",
          border: "1px solid rgba(248,113,113,0.2)",
          borderRadius: 12, padding: 14,
          fontSize: 12, color: C.red,
          fontFamily: "'DM Mono',monospace",
        }}>
          ⚠ {result.error}
        </div>
      )}
    </div>
  );
}

export default Result;

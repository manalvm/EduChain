import { useState } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xa0B0E99eE6785FCee6Db04D352D9771b4D83023E";

const CONTRACT_ABI = [
  "function getStudent(address student) external view returns(uint256 score, bool certified, bool banned, bool paid, uint256 failedAttempts)",
  "function studentTokenId(address student) external view returns (uint256)",
];

const C = {
  rose:    "#f472b6",
  roseD:   "#db2777",
  violet:  "#c084fc",
  violetD: "#9333ea",
  teal:    "#2dd4bf",
  gold:    "#fbbf24",
  card:    "rgba(255,255,255,0.03)",
  border:  "rgba(255,255,255,0.07)",
};

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');`;

function Verify() {
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleVerify = async () => {
    if (!address) return;
    setLoading(true);
    setResult(null);
    setError(null);

    // ✅ Fix 1: Validate address before calling contract
    if (!ethers.isAddress(address)) {
      setError("Invalid Ethereum address");
      setLoading(false);
      return;
    }

    try {
      const provider = new ethers.JsonRpcProvider(
          "https://eth-sepolia.g.alchemy.com/v2/LQXBpy73_mZZFYY3dI0Ay"
      );

      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        provider
      );

const [score, certified, banned, paid, failedAttempts] = await contract.getStudent(address);
const tokenId = await contract.studentTokenId(address);

      if (!certified) {
        setResult({ certified: false });
        return;
      }

setResult({
  certified: true,
  score:     Number(score),
  attempts:  Number(failedAttempts),
  tokenId:   Number(tokenId),
});

    } catch (err) {
      setError("Invalid address or network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth:560, margin:"0 auto", fontFamily:"'Outfit',sans-serif" }}>
      <style>{FONTS}{`
        @keyframes fade-up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes verified-glow{0%,100%{box-shadow:0 0 20px rgba(45,212,191,0.2)}50%{box-shadow:0 0 40px rgba(45,212,191,0.4)}}
      `}</style>

      {/* Header */}
      <div style={{ textAlign:"center", marginBottom:32, animation:"fade-up 0.5s ease both" }}>
        <div style={{ fontSize:10, fontWeight:600, letterSpacing:"0.3em", color:C.rose, textTransform:"uppercase", marginBottom:10 }}>
          ✦ Certificate Verification
        </div>
        <h2 style={{ fontSize:28, fontWeight:900, color:"white", margin:0, letterSpacing:"-0.02em" }}>
          Verify <span style={{ color:C.rose }}>Certificate</span>
        </h2>
        <p style={{ fontSize:12, color:"rgba(255,255,255,0.25)", marginTop:8 }}>
          Enter a wallet address to verify blockchain certification
        </p>
      </div>

      {/* Input */}
      <div style={{ animation:"fade-up 0.5s 0.1s ease both" }}>
        <div style={{
          background:C.card,
          border:`1px solid ${C.border}`,
          borderRadius:16, padding:"20px",
          marginBottom:16,
        }}>
          <div style={{ fontSize:10, fontWeight:600, color:"rgba(255,255,255,0.3)", letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:10 }}>
            Wallet Address
          </div>
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="0x..."
            style={{
              width:"100%", background:"rgba(255,255,255,0.03)",
              border:`1px solid ${C.border}`,
              borderRadius:10, padding:"12px 16px",
              color:"white", fontSize:13,
              fontFamily:"'DM Mono',monospace",
              outline:"none", boxSizing:"border-box",
            }}
            onFocus={e => e.target.style.border=`1px solid ${C.rose}60`}
            onBlur={e => e.target.style.border=`1px solid ${C.border}`}
          />
        </div>

        <button
          onClick={handleVerify}
          disabled={!address || loading}
          style={{
            width:"100%",
            background: address && !loading
              ? `linear-gradient(135deg,${C.violetD},${C.roseD})`
              : "rgba(255,255,255,0.03)",
            border:"none",
            color: address && !loading ? "white" : "rgba(255,255,255,0.2)",
            fontFamily:"'Outfit',sans-serif", fontWeight:700, fontSize:13,
            padding:"15px", borderRadius:12,
            cursor: address && !loading ? "pointer" : "default",
            letterSpacing:"0.08em",
            boxShadow: address && !loading ? `0 0 24px ${C.rose}30` : "none",
            transition:"all 0.3s",
          }}
        >
          {loading ? "Checking Blockchain..." : "⬡ VERIFY CERTIFICATE"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{
          marginTop:16,
          background:"rgba(248,113,113,0.06)",
          border:"1px solid rgba(248,113,113,0.2)",
          borderRadius:12, padding:"14px 18px",
          animation:"fade-up 0.4s ease both",
        }}>
          <p style={{ color:"#f87171", fontSize:12, margin:0 }}>⚠ {error}</p>
        </div>
      )}

      {/* Result - Not Certified */}
      {result && !result.certified && (
        <div style={{
          marginTop:16,
          background:"rgba(248,113,113,0.05)",
          border:"1px solid rgba(248,113,113,0.2)",
          borderRadius:16, padding:"24px",
          textAlign:"center",
          animation:"fade-up 0.4s ease both",
        }}>
          <div style={{ fontSize:36, marginBottom:12 }}>✕</div>
          <div style={{ fontSize:16, fontWeight:800, color:"#f87171", marginBottom:6 }}>
            Not Certified
          </div>
          <p style={{ fontSize:12, color:"rgba(255,255,255,0.25)", margin:0 }}>
            This address has no EduChain certificate on Sepolia
          </p>
        </div>
      )}

      {/* Result - Certified */}
      {result && result.certified && (
        <div style={{
          marginTop:16,
          background:`rgba(45,212,191,0.04)`,
          border:`1px solid ${C.teal}30`,
          borderRadius:16, padding:"24px",
          animation:"fade-up 0.4s ease both, verified-glow 3s ease-in-out infinite",
        }}>
          {/* Badge */}
          <div style={{ textAlign:"center", marginBottom:20 }}>
            <div style={{
              display:"inline-flex", alignItems:"center", gap:8,
              background:`rgba(45,212,191,0.1)`,
              border:`1px solid ${C.teal}40`,
              borderRadius:999, padding:"8px 20px",
            }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:C.teal }}/>
              <span style={{ fontSize:11, fontWeight:700, color:C.teal, letterSpacing:"0.15em", textTransform:"uppercase" }}>
                Verified On-Chain
              </span>
            </div>
          </div>

          {/* Certificate Card */}
          <div style={{
            background:"linear-gradient(135deg,#12091f,#1a0f2e)",
            border:`1px solid ${C.rose}20`,
            borderRadius:14, padding:"20px",
            marginBottom:16, position:"relative", overflow:"hidden",
          }}>
            <div style={{ fontSize:9, letterSpacing:"0.3em", color:C.rose, marginBottom:12, textTransform:"uppercase", fontWeight:600 }}>
              ✦ EduChain Certificate of Achievement
            </div>
            <div style={{ fontSize:15, color:"white", fontWeight:800, marginBottom:4 }}>
              Blockchain Fundamentals
            </div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginBottom:16 }}>
              Sepolia Testnet · ERC-721 Soulbound
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
              {[
                { label:"Score",    value:`${result.score}%`,    accent:C.rose },
                { label:"Attempts", value:result.attempts,       accent:C.violet },
                { label:"Token ID", value:`#${result.tokenId}`,  accent:C.teal },
              ].map((item,i) => (
                <div key={i} style={{
                  background:"rgba(0,0,0,0.3)",
                  borderRadius:10, padding:"10px",
                  textAlign:"center",
                  border:`1px solid rgba(255,255,255,0.05)`,
                }}>
                  <div style={{ fontSize:16, fontWeight:800, color:item.accent }}>{item.value}</div>
                  <div style={{ fontSize:9, color:"rgba(255,255,255,0.25)", letterSpacing:"0.1em", textTransform:"uppercase", marginTop:3 }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/*  Fix 2: Added missing opening <a> tag */}
          <a
            href={`https://sepolia.etherscan.io/address/${address}`}
            target="_blank"
            rel="noreferrer"
            style={{
              display:"block", textAlign:"center",
              color:C.teal, fontSize:11, fontWeight:600,
              textDecoration:"none", letterSpacing:"0.1em",
            }}
          >
            VIEW ON ETHERSCAN →
          </a>
        </div>
      )}
    </div>
  );
}

export default Verify;

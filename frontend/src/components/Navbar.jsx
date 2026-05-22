import { useState } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');`;

const C = {
  rose:    "#f472b6",
  roseD:   "#db2777",
  violet:  "#c084fc",
  violetD: "#9333ea",
  teal:    "#2dd4bf",
  card:    "rgba(255,255,255,0.03)",
  border:  "rgba(255,255,255,0.07)",
};

function Navbar({ account, setAccount }) {
  const [connecting, setConnecting] = useState(false);
  const [hovered, setHovered] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask is not installed. Please go to metamask.io");
      return;
    }
    try {
      setConnecting(true);
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setAccount(accounts[0]);
    } catch (error) {
      console.error("Connection failed:", error);
    } finally {
      setConnecting(false);
    }
  };

  const formatAddress = (addr) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  return (
    <>
      <style>{FONTS}{`
        @keyframes nav-glow {
          0%,100% { box-shadow: 0 0 18px rgba(244,114,182,0.08); }
          50%      { box-shadow: 0 0 32px rgba(192,132,252,0.13); }
        }
        @keyframes dot-pulse {
          0%,100% { box-shadow: 0 0 4px #2dd4bf; }
          50%      { box-shadow: 0 0 12px #2dd4bf, 0 0 20px #2dd4bf60; }
        }
        @keyframes btn-shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes fade-in-down {
          from { opacity:0; transform:translateY(-10px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>

      <nav style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "rgba(13,10,18,0.85)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: `1px solid ${C.border}`,
        animation: "nav-glow 4s ease-in-out infinite, fade-in-down 0.5s ease both",
        padding: "0 32px",
      }}>
        <div style={{
          maxWidth: 1100, margin: "0 auto",
          display: "flex", alignItems: "center",
          justifyContent: "space-between",
          height: 64,
        }}>

          {/* ── LOGO ── */}
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            {/* Hex icon */}
            <div style={{ position:"relative", width:38, height:38 }}>
              <svg width="38" height="38" viewBox="0 0 38 38">
                <defs>
                  <linearGradient id="hexGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={C.violetD}/>
                    <stop offset="100%" stopColor={C.roseD}/>
                  </linearGradient>
                </defs>
                <polygon
                  points="19,2 34,10.5 34,27.5 19,36 4,27.5 4,10.5"
                  fill="url(#hexGrad)"
                  opacity="0.9"
                />
                <text
                  x="19" y="24"
                  textAnchor="middle"
                  fontFamily="'Outfit',sans-serif"
                  fontWeight="900"
                  fontSize="14"
                  fill="white"
                >E</text>
              </svg>
              {/* glow ring */}
              <div style={{
                position:"absolute", inset:-3,
                borderRadius:"50%",
                background:`radial-gradient(circle,${C.rose}20,transparent 70%)`,
                pointerEvents:"none",
              }}/>
            </div>

            {/* Text */}
            <div>
              <div style={{
                fontFamily:"'Outfit',sans-serif",
                fontSize:18, fontWeight:900,
                color:"white", letterSpacing:"-0.02em", lineHeight:1,
              }}>
                Edu<span style={{ color:C.rose }}>Chain</span>
              </div>
              <div style={{
                fontFamily:"'DM Mono',monospace",
                fontSize:9, color:"rgba(255,255,255,0.25)",
                letterSpacing:"0.2em", textTransform:"uppercase", marginTop:2,
              }}>
                Certification Protocol
              </div>
            </div>
          </div>

          {/* ── CENTER BADGE ── */}
          <div style={{
            display:"flex", alignItems:"center", gap:6,
            background:"rgba(255,255,255,0.02)",
            border:`1px solid ${C.border}`,
            borderRadius:999, padding:"5px 14px",
          }}>
            <div style={{
              width:6, height:6, borderRadius:"50%",
              background:C.teal,
              animation:"dot-pulse 2s ease-in-out infinite",
            }}/>
            <span style={{
              fontFamily:"'DM Mono',monospace",
              fontSize:10, color:"rgba(255,255,255,0.3)",
              letterSpacing:"0.15em",
            }}>SEPOLIA TESTNET</span>
          </div>

          {/* ── WALLET BUTTON ── */}
          {account ? (
            <div style={{
              display:"flex", alignItems:"center", gap:10,
              background:"rgba(45,212,191,0.04)",
              border:`1px solid ${C.teal}30`,
              borderRadius:12, padding:"8px 16px",
            }}>
              <div style={{
                width:7, height:7, borderRadius:"50%",
                background:C.teal,
                animation:"dot-pulse 2s ease-in-out infinite",
              }}/>
              <div>
                <div style={{
                  fontFamily:"'DM Mono',monospace",
                  fontSize:12, color:C.teal, fontWeight:500,
                }}>
                  {formatAddress(account)}
                </div>
                <div style={{
                  fontFamily:"'Outfit',sans-serif",
                  fontSize:9, color:"rgba(255,255,255,0.2)",
                  letterSpacing:"0.1em", textTransform:"uppercase",
                }}>Connected</div>
              </div>
            </div>
          ) : (
            <button
              onClick={connectWallet}
              disabled={connecting}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              style={{
                fontFamily:"'Outfit',sans-serif",
                fontWeight:700, fontSize:12,
                letterSpacing:"0.1em", textTransform:"uppercase",
                padding:"10px 22px", borderRadius:12,
                border:"none", cursor: connecting ? "default" : "pointer",
                color:"white",
                background: connecting
                  ? "rgba(255,255,255,0.05)"
                  : `linear-gradient(135deg,${C.violetD},${C.roseD})`,
                backgroundSize:"200% auto",
                animation: !connecting ? "btn-shimmer 3s linear infinite" : "none",
                boxShadow: hovered && !connecting
                  ? `0 0 28px ${C.rose}60, 0 0 50px ${C.violet}30`
                  : !connecting
                  ? `0 0 16px ${C.rose}30`
                  : "none",
                transition:"box-shadow 0.3s, transform 0.2s",
                transform: hovered && !connecting ? "translateY(-1px)" : "translateY(0)",
                opacity: connecting ? 0.5 : 1,
              }}
            >
              {connecting ? "✦ Connecting..." : "⬡ Connect Wallet"}
            </button>
          )}

        </div>
      </nav>
    </>
  );
}

export default Navbar;
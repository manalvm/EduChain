import { useState, useEffect, useRef } from "react";
import axios from "axios";


const BACKEND_URL = "http://127.0.0.1:8000";

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
`;

const C = {
  rose:    "#f472b6",
  roseD:   "#db2777",
  violet:  "#c084fc",
  violetD: "#9333ea",
  teal:    "#2dd4bf",
  gold:    "#fbbf24",
  bg:      "#0d0a12",
  card:    "rgba(255,255,255,0.03)",
  border:  "rgba(255,255,255,0.07)",
};

/* ─────────────────────────────────────────
   SUB-COMPONENTS
───────────────────────────────────────── */
function EthLogo({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48"
      style={{ filter: `drop-shadow(0 0 12px ${C.rose})` }}>
      <style>{`@keyframes eth-glow{0%,100%{filter:drop-shadow(0 0 8px ${C.rose})}50%{filter:drop-shadow(0 0 22px ${C.violet})}}`}</style>
      <g style={{ animation: "eth-glow 3s ease-in-out infinite" }}>
        <polygon points="24,4 38,24 24,32 10,24" fill={C.rose} opacity="0.9"/>
        <polygon points="24,32 38,24 24,44 10,24" fill={C.violet} opacity="0.6"/>
        <polygon points="24,4 38,24 24,28" fill="white" opacity="0.15"/>
      </g>
    </svg>
  );
}

function GlitchText({ children }) {
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <style>{`
        @keyframes g1{0%,90%,100%{clip-path:inset(0 0 100% 0);transform:translateX(0)}92%{clip-path:inset(20% 0 60% 0);transform:translateX(-3px)}94%{clip-path:inset(50% 0 30% 0);transform:translateX(3px)}96%{clip-path:inset(10% 0 80% 0);transform:translateX(-2px)}}
        @keyframes g2{0%,88%,100%{clip-path:inset(0 0 100% 0);transform:translateX(0)}90%{clip-path:inset(60% 0 10% 0);transform:translateX(3px)}93%{clip-path:inset(30% 0 50% 0);transform:translateX(-3px)}97%{clip-path:inset(80% 0 5% 0);transform:translateX(2px)}}
      `}</style>
      {children}
      <span aria-hidden style={{ position:"absolute", inset:0, color:C.rose, animation:"g1 5s infinite" }}>{children}</span>
      <span aria-hidden style={{ position:"absolute", inset:0, color:C.violet, animation:"g2 5s 0.3s infinite" }}>{children}</span>
    </span>
  );
}

function NeonProgress({ value, current, total }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
        <span style={{ fontFamily:"'Outfit',sans-serif", fontSize:11, fontWeight:600, color:C.rose, letterSpacing:"0.15em", textTransform:"uppercase" }}>
          ✦ Progress
        </span>
        <span style={{ fontFamily:"'DM Mono',monospace", fontSize:11, color:"rgba(255,255,255,0.3)" }}>
          {current} / {total}
        </span>
      </div>
      <div style={{
        width:"100%", height:6, borderRadius:999,
        background:"rgba(255,255,255,0.05)",
        border:"1px solid rgba(255,255,255,0.06)",
        overflow:"hidden", position:"relative",
      }}>
        <div style={{
          height:"100%", width:`${value}%`,
          background:`linear-gradient(90deg, ${C.violetD}, ${C.rose}, ${C.gold})`,
          borderRadius:999,
          transition:"width 0.5s cubic-bezier(0.4,0,0.2,1)",
          boxShadow:`0 0 10px ${C.rose}80, 0 0 20px ${C.rose}40`,
        }}/>
        <div style={{
          position:"absolute", inset:0,
          background:"linear-gradient(90deg,transparent 0%,rgba(255,255,255,0.15) 50%,transparent 100%)",
          animation:"shimmer-bar 2s linear infinite",
        }}/>
      </div>
      <style>{`@keyframes shimmer-bar{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}`}</style>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div style={{
      background: C.card, border:`1px solid ${C.border}`,
      borderRadius:12, padding:"12px 16px", textAlign:"center",
      position:"relative", overflow:"hidden", minWidth:72,
    }}>
      <div style={{ position:"absolute", inset:0, background:`radial-gradient(circle at 50% 0%,${accent}18,transparent 70%)` }}/>
      <div style={{ fontFamily:"'DM Mono',monospace", fontSize:15, fontWeight:500, color:accent }}>{value}</div>
      <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:9, color:"rgba(255,255,255,0.25)", marginTop:3, letterSpacing:"0.12em", textTransform:"uppercase" }}>{label}</div>
    </div>
  );
}

function OptionButton({ label, text, onClick, state }) {
  const map = {
    default:  { border:"rgba(255,255,255,0.08)", bg:"rgba(255,255,255,0.02)", color:"rgba(255,255,255,0.7)", badge:"rgba(255,255,255,0.06)" },
    selected: { border:C.violet,                 bg:`rgba(192,132,252,0.08)`, color:C.violet,               badge:`rgba(192,132,252,0.15)` },
    disabled: { border:"rgba(255,255,255,0.03)", bg:"transparent",            color:"rgba(255,255,255,0.2)", badge:"transparent" },
  };
  const s = map[state] || map.default;
  const isDisabled = state === "disabled";

  return (
    <button
      onClick={onClick}
      disabled={isDisabled}
      style={{
        width:"100%", textAlign:"left",
        padding:"14px 18px", borderRadius:14,
        border:`1px solid ${s.border}`,
        background:s.bg, color:s.color,
        cursor: isDisabled ? "default" : "pointer",
        transition:"all 0.22s",
        display:"flex", alignItems:"center", gap:14,
        fontFamily:"'Outfit',sans-serif",
        fontSize:14, fontWeight:500,
        letterSpacing:"0.01em",
        boxShadow: state === "selected" ? `0 0 18px rgba(192,132,252,0.2)` : "none",
      }}
      onMouseEnter={e => {
        if (!isDisabled && state === "default") {
          e.currentTarget.style.border = `1px solid ${C.rose}60`;
          e.currentTarget.style.background = `rgba(244,114,182,0.06)`;
          e.currentTarget.style.color = "white";
        }
      }}
      onMouseLeave={e => {
        if (!isDisabled && state === "default") {
          e.currentTarget.style.border = `1px solid ${s.border}`;
          e.currentTarget.style.background = s.bg;
          e.currentTarget.style.color = s.color;
        }
      }}
    >
      <span style={{
        width:26, height:26, borderRadius:8, flexShrink:0,
        background:s.badge, border:`1px solid ${s.border}`,
        display:"flex", alignItems:"center", justifyContent:"center",
        fontFamily:"'DM Mono',monospace", fontSize:11, fontWeight:500,
      }}>{label}</span>
      <span style={{ flex:1 }}>{text}</span>
      {state === "selected" && <span style={{ fontSize:14 }}>◈</span>}
    </button>
  );
}

/* ─────────────────────────────────────────
   LANDING SCREEN (no wallet)
───────────────────────────────────────── */
function LandingScreen() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick(x => x + 1), 80);
    return () => clearInterval(t);
  }, []);
  const chars = "01ABCDEF".split("");

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"80vh", gap:36, textAlign:"center" }}>
      <style>{FONTS}{`
        @keyframes logo-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes ring-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes ring-spin-r{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}
        @keyframes fade-in-up{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      <div style={{ position:"relative", animation:"logo-float 3s ease-in-out infinite" }}>
        <div style={{ position:"absolute", inset:-22, border:`1px solid ${C.rose}30`, borderRadius:"50%", animation:"ring-spin 8s linear infinite", borderTopColor:C.rose }}/>
        <div style={{ position:"absolute", inset:-38, border:`1px solid ${C.violet}20`, borderRadius:"50%", animation:"ring-spin-r 12s linear infinite", borderBottomColor:C.violet }}/>
        <EthLogo size={60}/>
      </div>

      <div style={{ animation:"fade-in-up 0.8s ease both" }}>
        <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:11, fontWeight:600, letterSpacing:"0.4em", color:C.rose, marginBottom:10, textTransform:"uppercase" }}>
          ✦ Blockchain Certification Protocol ✦
        </div>
        <h2 style={{ fontFamily:"'Outfit',sans-serif", fontSize:"clamp(38px,6vw,66px)", fontWeight:800, color:"white", margin:0, lineHeight:1.05, letterSpacing:"-0.03em" }}>
          <GlitchText>EduChain</GlitchText>
        </h2>
        <div style={{ fontFamily:"'DM Mono',monospace", fontSize:12, color:"rgba(255,255,255,0.2)", marginTop:10 }}>
          v2.0.{tick % 100 > 50 ? chars[Math.floor(Math.random() * chars.length)] : "4"} · Sepolia Testnet
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, width:"100%", maxWidth:420, animation:"fade-in-up 0.8s 0.2s ease both" }}>
        {[
          { icon:"◈", label:"Questions", value:"10 Random" },
          { icon:"◎", label:"Pass Score", value:"≥ 60%" },
          { icon:"△", label:"Attempts",  value:"Max 3" },
          { icon:"⬡", label:"Reward",    value:"NFT Cert" },
        ].map((item, i) => (
          <div key={i} style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:18, color:C.rose, filter:`drop-shadow(0 0 6px ${C.rose})` }}>{item.icon}</span>
            <div>
              <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:13, fontWeight:700, color:"white" }}>{item.value}</div>
              <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:10, color:"rgba(255,255,255,0.25)", letterSpacing:"0.1em", textTransform:"uppercase" }}>{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{
        animation:"fade-in-up 0.8s 0.4s ease both",
        background:`linear-gradient(135deg,rgba(192,132,252,0.08),rgba(244,114,182,0.06))`,
        border:`1px solid ${C.rose}40`,
        borderRadius:16, padding:"18px 30px", maxWidth:380,
      }}>
        <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:13, fontWeight:600, color:C.rose, letterSpacing:"0.04em" }}>
          ✦ Connect MetaMask wallet to begin
        </div>
        <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:11, color:"rgba(255,255,255,0.25)", marginTop:5 }}>
          Your results will be minted as a Soulbound NFT
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   LOADING SCREEN
───────────────────────────────────────── */
function LoadingScreen({ message }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"60vh", gap:20, fontFamily:"'Outfit',sans-serif" }}>
      <style>{`@keyframes spin-ring{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      <div style={{
        width:56, height:56, borderRadius:"50%",
        border:`2px solid ${C.border}`,
        borderTopColor: C.rose,
        animation:"spin-ring 0.9s linear infinite",
      }}/>
      <div style={{ fontSize:14, color:"rgba(255,255,255,0.4)", letterSpacing:"0.08em" }}>
        {message}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   ERROR BANNER
───────────────────────────────────────── */
function ErrorBanner({ message, onRetry }) {
  return (
    <div style={{
      background:"rgba(248,113,113,0.08)",
      border:"1px solid rgba(248,113,113,0.25)",
      borderRadius:14, padding:"16px 20px",
      marginBottom:20,
      display:"flex", alignItems:"center", justifyContent:"space-between", gap:16,
      fontFamily:"'Outfit',sans-serif",
    }}>
      <div style={{ color:"#f87171", fontSize:13, lineHeight:1.5 }}>
        ⚠ {message}
      </div>
      {onRetry && (
        <button onClick={onRetry} style={{
          background:"transparent",
          border:`1px solid rgba(248,113,113,0.3)`,
          color:"#f87171", borderRadius:8,
          padding:"8px 16px", cursor:"pointer",
          fontSize:12, fontWeight:700, whiteSpace:"nowrap",
          fontFamily:"'Outfit',sans-serif",
        }}>
          Retry
        </button>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────
   MAIN QUIZ COMPONENT
───────────────────────────────────────── */
function Quiz({ account, onComplete }) {
  // ── session state ──
  const [sessionId, setSessionId]   = useState(null);
  const [questions, setQuestions]   = useState([]);
  const [loadingExam, setLoadingExam] = useState(false);
  const [examError, setExamError]   = useState("");

  // ── quiz state ──
  const [current, setCurrent]       = useState(0);
  const [answers, setAnswers]       = useState({});   // { questionIndex: answerIndex }
  const [selected, setSelected]     = useState(null);
  const [entering, setEntering]     = useState(false);

  // ── timer ──
  const [timeLeft, setTimeLeft]     = useState(30);
  const timerRef                    = useRef(null);

  // ── submission ──
  const [submitting, setSubmitting]         = useState(false);
  const [submitted, setSubmitted]           = useState(false);
  const [shouldAutoSubmit, setShouldAutoSubmit] = useState(false);
  const startTimeRef                        = useRef(Date.now());

  /* ─── AUTO-SUBMIT: watch flag set by timer on last question ─── */
  useEffect(() => {
    if (shouldAutoSubmit && !submitted && !submitting) {
      setShouldAutoSubmit(false);
      handleSubmit();
    }
  }, [shouldAutoSubmit]);

  /* ─── STEP 1: start exam → POST /start-exam ─── */
  useEffect(() => {
    if (!account) return;
    startExam();
  }, [account]);

  const startExam = async () => {
    setLoadingExam(true);
    setExamError("");
    try {
      const res = await axios.post(`${BACKEND_URL}/start-exam`, {
        studentAddress: account,
      });
      // backend returns: { sessionId, questions: [{id, question, options}] }
      // الـ correct answers مش بتيجي من الـ backend عشان الـ grading server-side
      setSessionId(res.data.sessionId);
      setQuestions(res.data.questions);
      // reset quiz state for fresh start
      setCurrent(0);
      setAnswers({});
      setSelected(null);
      setShouldAutoSubmit(false);
      startTimeRef.current = Date.now();
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || "Failed to load exam";
      // Handle specific backend errors
      if (err.response?.status === 403) {
        setExamError("Session error: " + msg + " — try reconnecting your wallet.");
      } else if (err.response?.status === 429) {
        setExamError("Too many requests. Please wait before retrying.");
      } else if (!err.response) {
        setExamError("Backend unavailable. Make sure the server is running on " + BACKEND_URL);
      } else {
        setExamError(msg);
      }
    } finally {
      setLoadingExam(false);
    }
  };

  /* ─── TIMER: reset on question change ─── */
  useEffect(() => {
    if (!questions.length) return;

    setTimeLeft(30);
    if (timerRef.current) clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // auto-skip: record -1 for unanswered, then move or trigger submit
          setAnswers(a => {
            const updated = a[current] === undefined ? { ...a, [current]: -1 } : a;
            return updated;
          });

          setTimeout(() => {
            setCurrent(c => {
              if (c < questions.length - 1) {
                setSelected(null);
                return c + 1;
              } else {
                // last question timed out → trigger auto-submit via flag
                setShouldAutoSubmit(true);
                return c;
              }
            });
          }, 300);

          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [current, questions.length]);

  /* ─── GUARD: no wallet ─── */
  if (!account) return <LandingScreen />;

  /* ─── GUARD: loading exam ─── */
  if (loadingExam) return <LoadingScreen message="Loading exam questions..." />;

  /* ─── GUARD: exam error ─── */
  if (examError) {
    return (
      <div style={{ maxWidth:640, margin:"0 auto", paddingTop:40 }}>
        <style>{FONTS}</style>
        <ErrorBanner message={examError} onRetry={startExam}/>
        <div style={{ textAlign:"center", color:"rgba(255,255,255,0.2)", fontFamily:"'Outfit',sans-serif", fontSize:13 }}>
          If the problem persists, make sure your wallet is connected to Sepolia and you have paid the exam fee.
        </div>
      </div>
    );
  }

  /* ─── GUARD: no questions yet ─── */
  if (!questions.length) return <LoadingScreen message="Preparing questions..." />;

  /* ─── GUARD: submitting ─── */
  if (submitting) return <LoadingScreen message="Submitting answers & running AI analysis..." />;

  // ── derived values ──
  const question    = questions[current];
  const progress    = ((current + 1) / questions.length) * 100;
  const isLast      = current === questions.length - 1;
  const allAnswered = Object.keys(answers).length === questions.length;
  const timerColor  = timeLeft <= 10 ? "#f87171" : timeLeft <= 20 ? C.gold : C.teal;

  /* ─── HANDLERS ─── */
const handleAnswer = (index) => {
    setSelected(index);
    setAnswers(prev => ({ ...prev, [current]: index }));
};

  const handleNext = () => {
    setEntering(true);
    setTimeout(() => {
      setCurrent(c => c + 1);
      setSelected(null);
      setEntering(false);
    }, 200);
  };

  /* ─── STEP 2: submit → POST /submit-answers ─── */
  const handleSubmit = async () => {
    if (submitted || submitting) return;

    // stop timer immediately
    if (timerRef.current) clearInterval(timerRef.current);

    setSubmitting(true);
    setSubmitted(true);

    const completionTime = Math.round((Date.now() - startTimeRef.current) / 1000);

    // Build answers array: one answer per question in order
    // -1 = skipped/unanswered
    const answersArray = questions.map((_, i) =>
      answers[i] !== undefined ? answers[i] : -1
    );

    try {
      const res = await axios.post(`${BACKEND_URL}/submit-answers`, {
        studentAddress: account,
        sessionId:      sessionId,
        answers:        answersArray,
        completionTime: completionTime,
      });

      // res.data contains: score, correct, ai_score, performance_level,
      // feedback, tx_hash, passed, tokenId, ipfsUrl, etc.
      onComplete({
        ...res.data,
        completionTime,
        total: questions.length,
      });
    } catch (err) {
      setSubmitting(false);
      setSubmitted(false);

      // ── specific error handling ──
      let errorMsg = "Submission failed";

      if (!err.response) {
        errorMsg = "Backend unavailable. Please try again.";
      } else if (err.response?.status === 409) {
        errorMsg = "Duplicate submission detected. Your answers were already submitted.";
      } else if (err.response?.status === 410) {
        errorMsg = "Session expired. Please reload and start a new exam.";
      } else if (err.response?.status === 403) {
        errorMsg = err.response.data?.detail || "Access denied. Make sure you have paid the exam fee.";
      } else {
        errorMsg = err.response?.data?.detail || err.message || errorMsg;
      }

      setExamError(errorMsg);
    }
  };

  const getOptionState = (index) => {
    if (selected === null) return "default";
    if (index === selected) return "selected";
    return "disabled";
  };

  /* ─── RENDER ─── */
  return (
    <div style={{ maxWidth:640, margin:"0 auto" }}>
      <style>{FONTS}{`
        @keyframes slide-in{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:translateX(0)}}
        @keyframes slide-out{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(-18px)}}
        @keyframes timer-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
        .q-enter{animation:slide-in 0.28s ease both}
        .q-exit{animation:slide-out 0.18s ease both}
      `}</style>

      {/* Submission error banner */}
      {examError && (
        <ErrorBanner message={examError} onRetry={() => setExamError("")}/>
      )}

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <div>
          <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:10, fontWeight:600, letterSpacing:"0.3em", color:C.rose, textTransform:"uppercase" }}>✦ Assessment</div>
          <div style={{ fontFamily:"'DM Mono',monospace", fontSize:18, fontWeight:500, color:"white", marginTop:2 }}>
            Block_<span style={{ color:C.violet }}>{String(current + 1).padStart(2, "0")}</span>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <StatCard label="Question" value={`${current + 1}/${questions.length}`} accent={C.violet}/>
          <StatCard label="Done"     value={`${Object.keys(answers).length}`}      accent={C.rose}/>
          <StatCard label="Session"  value={`#${sessionId}`}                        accent={C.gold}/>
        </div>
      </div>

      {/* Progress */}
      <NeonProgress value={progress} current={current + 1} total={questions.length}/>

      {/* Timer */}
      <div style={{ display:"flex", justifyContent:"center", marginBottom:16 }}>
        <div style={{
          fontFamily:"'DM Mono',monospace",
          fontSize:13, fontWeight:600,
          padding:"6px 20px", borderRadius:999,
          border:`1px solid ${timerColor}40`,
          background:`${timerColor}10`,
          color: timerColor,
          transition:"all 0.3s",
          boxShadow: timeLeft <= 10 ? `0 0 12px ${timerColor}40` : "none",
          animation: timeLeft <= 10 ? "timer-pulse 0.8s ease-in-out infinite" : "none",
        }}>
          {timeLeft <= 10 ? "⚠ " : "⏱ "}
          {String(timeLeft).padStart(2, "0")}s
        </div>
      </div>

      {/* Question card */}
      <div className={entering ? "q-exit" : "q-enter"} style={{
        background:`linear-gradient(135deg,rgba(255,255,255,0.025) 0%,rgba(192,132,252,0.04) 100%)`,
        border:`1px solid ${C.border}`,
        borderRadius:20, padding:"28px 24px", marginBottom:18,
        position:"relative", overflow:"hidden",
      }}>
        {/* corner accents */}
        <div style={{ position:"absolute", top:0, left:0, width:36, height:36, borderTop:`1.5px solid ${C.rose}40`, borderLeft:`1.5px solid ${C.rose}40`, borderRadius:"18px 0 0 0" }}/>
        <div style={{ position:"absolute", bottom:0, right:0, width:36, height:36, borderBottom:`1.5px solid ${C.violet}40`, borderRight:`1.5px solid ${C.violet}40`, borderRadius:"0 0 18px 0" }}/>

        <div style={{ fontFamily:"'DM Mono',monospace", fontSize:10, color:"rgba(255,255,255,0.2)", letterSpacing:"0.2em", marginBottom:14, textTransform:"uppercase" }}>
          Query // {String(current + 1).padStart(3, "0")}
        </div>

        <h3 style={{ fontFamily:"'Outfit',sans-serif", fontSize:17, fontWeight:700, color:"white", lineHeight:1.55, margin:"0 0 24px", letterSpacing:"-0.01em" }}>
          {question.question}
        </h3>

        <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
          {question.options.map((option, index) => (
            <OptionButton
              key={index}
              label={String.fromCharCode(65 + index)}
              text={option}
              onClick={() => handleAnswer(index)}
              state={getOptionState(index)}
            />
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ fontFamily:"'Outfit',sans-serif", fontSize:11, color:"rgba(255,255,255,0.2)", letterSpacing:"0.08em" }}>
          {allAnswered
            ? "✦ All answered"
            : `◈ ${questions.length - Object.keys(answers).length} remaining`}
        </div>

        {!isLast ? (
          <button
            onClick={handleNext}
            disabled={selected === null}
            style={{
              background: selected !== null
                ? `linear-gradient(135deg,${C.violetD},${C.roseD})`
                : "rgba(255,255,255,0.03)",
              border: selected !== null ? "none" : `1px solid ${C.border}`,
              color: selected !== null ? "white" : "rgba(255,255,255,0.2)",
              fontFamily:"'Outfit',sans-serif", fontWeight:700, fontSize:13,
              padding:"13px 26px", borderRadius:12,
              cursor: selected !== null ? "pointer" : "default",
              transition:"all 0.3s", letterSpacing:"0.06em",
              boxShadow: selected !== null ? `0 0 24px ${C.rose}50` : "none",
            }}
          >
            NEXT →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
            style={{
              background: allAnswered && !submitting
                ? `linear-gradient(135deg,${C.teal},#0891b2)`
                : "rgba(255,255,255,0.03)",
              border: allAnswered ? "none" : `1px solid ${C.border}`,
              color: allAnswered ? "white" : "rgba(255,255,255,0.2)",
              fontFamily:"'Outfit',sans-serif", fontWeight:700, fontSize:13,
              padding:"13px 26px", borderRadius:12,
              cursor: allAnswered && !submitting ? "pointer" : "default",
              transition:"all 0.3s", letterSpacing:"0.06em",
              boxShadow: allAnswered ? `0 0 24px rgba(45,212,191,0.4)` : "none",
            }}
          >
            {submitting ? "⏳ PROCESSING..." : "SUBMIT ✦"}
          </button>
        )}
      </div>
    </div>
  );
}

export default Quiz;

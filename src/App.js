import { useState, useEffect, useRef } from "react";
import React from 'react';

const COLORS = {
  bg: "#FAFAF7",
  card: "#FFFFFF",
  accent: "#1DB954",
  accentDark: "#179443",
  accentLight: "#E8F8EE",
  text: "#1A1A1A",
  textMid: "#5A5A5A",
  textLight: "#9A9A9A",
  border: "#EEECE6",
  warmGray: "#F5F3EE",
  red: "#E84545",
  redLight: "#FFF0F0",
  orange: "#E8920D",
  orangeLight: "#FFF8EC",
};

const people = [
  { name: "Vasu", avatar: "V", color: "#6C5CE7" },
  { name: "Arjun", avatar: "A", color: "#E17055" },
  { name: "Priya", avatar: "P", color: "#00B894" },
];

const receiptItems = [
  { item: "Milk 2L", price: 5.49, for: [0, 1, 2] },
  { item: "Chicken Breast 1kg", price: 14.99, for: [0, 1, 2] },
  { item: "Basmati Rice 5kg", price: 12.99, for: [0, 1, 2] },
  { item: "Protein Bars (12pk)", price: 18.49, for: [0] },
  { item: "Oat Milk Latte", price: 5.99, for: [1] },
  { item: "Organic Shampoo", price: 11.49, for: [2] },
];

const pastExpenses = [
  { desc: "Uber to Airport", amount: 34.50, paidBy: 1, date: "Mar 15", settled: false },
  { desc: "Netflix Monthly", amount: 22.99, paidBy: 0, date: "Mar 1", settled: true },
  { desc: "Pizza Night", amount: 47.80, paidBy: 2, date: "Feb 28", settled: true },
];

function AnimatedNumber({ value, prefix = "$" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 600;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + (end - start) * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    tick();
  }, [value]);
  return <span>{prefix}{display.toFixed(2)}</span>;
}

function ScanAnimation({ onComplete }) {
  const [phase, setPhase] = useState(0);
  const [scanLine, setScanLine] = useState(0);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 400);
    const t2 = setTimeout(() => setPhase(2), 2200);
    const t3 = setTimeout(() => {
      setPhase(3);
      receiptItems.forEach((item, i) => {
        setTimeout(() => setItems(prev => [...prev, item]), i * 300);
      });
    }, 3000);
    const t4 = setTimeout(() => onComplete(), 5200);
    return () => [t1, t2, t3, t4].forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (phase === 1) {
      const interval = setInterval(() => {
        setScanLine(prev => (prev >= 100 ? 0 : prev + 2));
      }, 30);
      return () => clearInterval(interval);
    }
  }, [phase]);

  return (
    <div style={{ padding: "20px" }}>
      {phase < 3 && (
        <div style={{
          background: COLORS.warmGray,
          borderRadius: 16,
          padding: 24,
          position: "relative",
          overflow: "hidden",
          minHeight: 200,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          border: `2px dashed ${phase >= 1 ? COLORS.accent : COLORS.border}`,
          transition: "border-color 0.3s"
        }}>
          {phase >= 1 && (
            <div style={{
              position: "absolute",
              top: `${scanLine}%`,
              left: 0,
              right: 0,
              height: 3,
              background: `linear-gradient(90deg, transparent, ${COLORS.accent}, transparent)`,
              boxShadow: `0 0 20px ${COLORS.accent}40`,
              transition: "top 0.03s linear"
            }} />
          )}
          <div style={{ fontSize: 40, marginBottom: 8 }}>
            {phase === 0 ? "📸" : phase === 1 ? "🔍" : "✨"}
          </div>
          <div style={{ fontSize: 15, fontWeight: 600, color: COLORS.text }}>
            {phase === 0 ? "Uploading receipt..." : phase === 1 ? "AI scanning items..." : "Processing complete!"}
          </div>
          <div style={{ fontSize: 13, color: COLORS.textLight, marginTop: 4 }}>
            {phase === 0 ? "Freshco_receipt_mar17.jpg" : phase === 1 ? "Reading line items and prices" : "6 items detected"}
          </div>
        </div>
      )}
      {phase >= 3 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 20 }}>✅</span>
            <span style={{ fontSize: 15, fontWeight: 700, color: COLORS.text }}>6 items detected from receipt</span>
          </div>
          {items.map((item, i) => (
            <div key={i} style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 14px",
              background: COLORS.card,
              borderRadius: 10,
              marginBottom: 6,
              border: `1px solid ${COLORS.border}`,
              animation: "fadeSlideIn 0.3s ease-out",
              opacity: 1,
            }}>
              <span style={{ fontSize: 14, color: COLORS.text, fontWeight: 500 }}>{item.item}</span>
              <span style={{ fontSize: 14, color: COLORS.accent, fontWeight: 700 }}>${item.price.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SplitwiseRedesign() {
  const [screen, setScreen] = useState("home");
  const [scanDone, setScanDone] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [acceptedSplits, setAcceptedSplits] = useState({});
  const [nudgeSent, setNudgeSent] = useState(false);
  const [showNudgePreview, setShowNudgePreview] = useState(false);

  const total = receiptItems.reduce((s, i) => s + i.price, 0);
  const sharedItems = receiptItems.filter(i => i.for.length === 3);
  const personalItems = receiptItems.filter(i => i.for.length === 1);
  const sharedTotal = sharedItems.reduce((s, i) => s + i.price, 0);
  const perPersonShared = sharedTotal / 3;

  const PhoneFrame = ({ children }) => (
    <div style={{
      width: 375,
      minHeight: 680,
      maxHeight: 780,
      background: COLORS.bg,
      borderRadius: 40,
      border: `8px solid #1A1A1A`,
      boxShadow: "0 25px 80px rgba(0,0,0,0.18), 0 8px 30px rgba(0,0,0,0.1)",
      position: "relative",
      overflow: "hidden",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      <div style={{
        height: 34,
        background: COLORS.bg,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
        paddingBottom: 4,
      }}>
        <div style={{ width: 120, height: 5, background: "#1A1A1A", borderRadius: 10 }} />
      </div>
      <div style={{ overflowY: "auto", maxHeight: 700 }}>
        {children}
      </div>
    </div>
  );

  const NavBar = ({ title, onBack }) => (
    <div style={{
      padding: "12px 20px",
      display: "flex",
      alignItems: "center",
      gap: 12,
      borderBottom: `1px solid ${COLORS.border}`,
      background: COLORS.bg,
      position: "sticky",
      top: 0,
      zIndex: 10,
    }}>
      {onBack && (
        <button onClick={onBack} style={{
          background: "none", border: "none", cursor: "pointer",
          fontSize: 20, color: COLORS.accent, padding: 0, lineHeight: 1
        }}>←</button>
      )}
      <span style={{ fontSize: 18, fontWeight: 700, color: COLORS.text }}>{title}</span>
    </div>
  );

  const Tab = ({ icon, label, active, onClick }) => (
    <button onClick={onClick} style={{
      flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
      background: "none", border: "none", cursor: "pointer", padding: "10px 0",
      color: active ? COLORS.accent : COLORS.textLight,
      fontWeight: active ? 700 : 500, fontSize: 10,
      transition: "color 0.2s",
    }}>
      <span style={{ fontSize: 20 }}>{icon}</span>
      {label}
    </button>
  );

  const BottomTabs = () => (
    <div style={{
      display: "flex",
      borderTop: `1px solid ${COLORS.border}`,
      background: COLORS.card,
      position: "sticky",
      bottom: 0,
    }}>
      <Tab icon="🏠" label="Home" active={screen === "home"} onClick={() => setScreen("home")} />
      <Tab icon="📸" label="Scan" active={screen === "scan"} onClick={() => { setScreen("scan"); setScanDone(false); setShowSuggestions(false); setAcceptedSplits({}); }} />
      <Tab icon="💬" label="Nudge" active={screen === "nudge"} onClick={() => { setScreen("nudge"); setNudgeSent(false); setShowNudgePreview(false); }} />
    </div>
  );

  // HOME SCREEN
  const HomeScreen = () => (
    <>
      <div style={{ padding: "20px 20px 8px" }}>
        <div style={{ fontSize: 13, color: COLORS.textLight, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Splitwise Reimagined</div>
        <div style={{ fontSize: 26, fontWeight: 800, color: COLORS.text, lineHeight: 1.2 }}>
          The Apartment 🏠
        </div>
        <div style={{ fontSize: 13, color: COLORS.textMid, marginTop: 4 }}>3 members · Last active today</div>
      </div>

      {/* Balance Cards */}
      <div style={{ padding: "12px 20px", display: "flex", gap: 10 }}>
        <div style={{
          flex: 1, background: COLORS.accentLight, borderRadius: 14, padding: "14px 16px",
        }}>
          <div style={{ fontSize: 11, color: COLORS.accentDark, fontWeight: 600, marginBottom: 4 }}>You are owed</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.accentDark }}>
            <AnimatedNumber value={34.50} />
          </div>
        </div>
        <div style={{
          flex: 1, background: COLORS.redLight, borderRadius: 14, padding: "14px 16px",
        }}>
          <div style={{ fontSize: 11, color: COLORS.red, fontWeight: 600, marginBottom: 4 }}>You owe</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.red }}>
            <AnimatedNumber value={0} />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div style={{ padding: "8px 20px" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.textLight, letterSpacing: 0.5, marginBottom: 10 }}>RECENT ACTIVITY</div>
        {pastExpenses.map((e, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "14px 0",
            borderBottom: i < pastExpenses.length - 1 ? `1px solid ${COLORS.border}` : "none",
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: people[e.paidBy].color + "18",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, fontWeight: 700, color: people[e.paidBy].color,
            }}>
              {people[e.paidBy].avatar}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>{e.desc}</div>
              <div style={{ fontSize: 12, color: COLORS.textLight }}>{people[e.paidBy].name} paid · {e.date}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text }}>${e.amount.toFixed(2)}</div>
              <div style={{
                fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 6,
                background: e.settled ? COLORS.accentLight : COLORS.orangeLight,
                color: e.settled ? COLORS.accent : COLORS.orange,
              }}>
                {e.settled ? "Settled" : "Pending"}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Feature Callout */}
      <div style={{
        margin: "12px 20px 20px",
        background: `linear-gradient(135deg, ${COLORS.accent}10, ${COLORS.accent}05)`,
        borderRadius: 16,
        padding: "16px 18px",
        border: `1px solid ${COLORS.accent}20`,
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.accent, marginBottom: 4 }}>✨ New: AI Receipt Scanner</div>
        <div style={{ fontSize: 12, color: COLORS.textMid, lineHeight: 1.5 }}>
          Snap a photo of any receipt. AI reads items, prices, and suggests who owes what. Try it in the Scan tab.
        </div>
      </div>
    </>
  );

  // SCAN SCREEN
  const ScanScreen = () => (
    <>
      <NavBar title="Smart Receipt Scanner" onBack={() => setScreen("home")} />
      {!scanDone ? (
        <ScanAnimation onComplete={() => setScanDone(true)} />
      ) : !showSuggestions ? (
        <div style={{ padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <span style={{ fontSize: 20 }}>🧾</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text }}>Freshco - Mar 17, 2026</div>
              <div style={{ fontSize: 12, color: COLORS.textLight }}>6 items · Receipt image attached</div>
            </div>
          </div>

          {receiptItems.map((item, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 14px", background: COLORS.card, borderRadius: 10,
              marginBottom: 6, border: `1px solid ${COLORS.border}`,
            }}>
              <span style={{ fontSize: 14, color: COLORS.text, fontWeight: 500 }}>{item.item}</span>
              <span style={{ fontSize: 14, color: COLORS.accent, fontWeight: 700 }}>${item.price.toFixed(2)}</span>
            </div>
          ))}

          <div style={{
            display: "flex", justifyContent: "space-between",
            padding: "14px 14px", marginTop: 8,
            background: COLORS.warmGray, borderRadius: 12,
          }}>
            <span style={{ fontSize: 15, fontWeight: 800, color: COLORS.text }}>Total</span>
            <span style={{ fontSize: 15, fontWeight: 800, color: COLORS.accent }}>${total.toFixed(2)}</span>
          </div>

          <button onClick={() => setShowSuggestions(true)} style={{
            width: "100%", padding: "16px", marginTop: 16,
            background: COLORS.accent, color: "white",
            border: "none", borderRadius: 14, fontSize: 15, fontWeight: 700,
            cursor: "pointer", transition: "transform 0.1s",
          }}
            onMouseDown={e => e.target.style.transform = "scale(0.97)"}
            onMouseUp={e => e.target.style.transform = "scale(1)"}
          >
            ✨ AI Smart Split
          </button>
        </div>
      ) : (
        <div style={{ padding: 20 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, marginBottom: 4 }}>AI Split Suggestion</div>
          <div style={{ fontSize: 12, color: COLORS.textLight, marginBottom: 16 }}>Based on item analysis and past group behavior</div>

          {/* Shared Items */}
          <div style={{
            background: COLORS.accentLight, borderRadius: 14, padding: "14px 16px", marginBottom: 12,
            border: `1px solid ${COLORS.accent}20`,
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.accent, marginBottom: 8 }}>🏠 HOUSEHOLD (Split 3 ways)</div>
            {sharedItems.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: COLORS.textMid, padding: "3px 0" }}>
                <span>{item.item}</span>
                <span>${item.price.toFixed(2)}</span>
              </div>
            ))}
            <div style={{ borderTop: `1px solid ${COLORS.accent}30`, marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 700, color: COLORS.accentDark }}>
              <span>Each person pays</span>
              <span>${perPersonShared.toFixed(2)}</span>
            </div>
          </div>

          {/* Personal Items */}
          {personalItems.map((item, i) => (
            <div key={i} style={{
              background: COLORS.orangeLight, borderRadius: 14, padding: "12px 16px", marginBottom: 8,
              border: `1px solid ${COLORS.orange}20`,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.orange }}>👤 PERSONAL</div>
                <div style={{ fontSize: 13, color: COLORS.textMid }}>{item.item}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.orange }}>${item.price.toFixed(2)}</div>
                <div style={{ fontSize: 11, color: COLORS.textLight }}>{people[item.for[0]].name} only</div>
              </div>
            </div>
          ))}

          {/* Summary */}
          <div style={{ background: COLORS.warmGray, borderRadius: 14, padding: "14px 16px", marginTop: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.text, marginBottom: 10 }}>Each person owes:</div>
            {people.map((p, i) => {
              const personal = personalItems.filter(it => it.for.includes(i)).reduce((s, it) => s + it.price, 0);
              const owes = perPersonShared + personal;
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 0" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: p.color + "18", display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 12, fontWeight: 700, color: p.color,
                    }}>{p.avatar}</div>
                    <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.text }}>{p.name}</span>
                  </div>
                  <span style={{ fontSize: 15, fontWeight: 800, color: COLORS.text }}>${owes.toFixed(2)}</span>
                </div>
              );
            })}
          </div>

          <button style={{
            width: "100%", padding: "16px", marginTop: 16,
            background: COLORS.accent, color: "white",
            border: "none", borderRadius: 14, fontSize: 15, fontWeight: 700,
            cursor: "pointer",
          }}
            onClick={() => setScreen("home")}
          >
            ✓ Confirm & Add Expense
          </button>
        </div>
      )}
    </>
  );

  // NUDGE SCREEN
  const NudgeScreen = () => (
    <>
      <NavBar title="Smart Settle-Up" onBack={() => setScreen("home")} />
      <div style={{ padding: 20 }}>
        <div style={{
          background: COLORS.orangeLight, borderRadius: 16, padding: "18px 18px", marginBottom: 16,
          border: `1px solid ${COLORS.orange}20`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: people[1].color + "18",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 700, color: people[1].color,
            }}>A</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.text }}>Arjun owes you</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.orange }}>$34.50</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: COLORS.textMid, marginBottom: 4 }}>
            From: Uber to Airport · Mar 15
          </div>
          <div style={{ fontSize: 12, color: COLORS.textLight }}>
            Overdue by 4 days
          </div>
        </div>

        {!showNudgePreview ? (
          <button onClick={() => setShowNudgePreview(true)} style={{
            width: "100%", padding: "16px",
            background: COLORS.card, color: COLORS.accent,
            border: `2px solid ${COLORS.accent}`,
            borderRadius: 14, fontSize: 15, fontWeight: 700, cursor: "pointer",
          }}>
            👀 Preview Friendly Nudge
          </button>
        ) : (
          <div style={{
            background: COLORS.card, borderRadius: 16, padding: 18,
            border: `1px solid ${COLORS.border}`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
          }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.textLight, marginBottom: 10 }}>NUDGE PREVIEW</div>
            <div style={{
              background: COLORS.warmGray, borderRadius: 12, padding: "14px 16px",
              fontSize: 13, color: COLORS.text, lineHeight: 1.6,
            }}>
              <div style={{ marginBottom: 8 }}>Hey Arjun! 👋</div>
              <div style={{ marginBottom: 8 }}>
                Quick reminder — you owe <strong>$34.50</strong> from the <strong>Uber to Airport</strong> on Mar 15.
              </div>
              <div style={{
                background: COLORS.card, borderRadius: 8, padding: "10px 12px",
                border: `1px solid ${COLORS.border}`, marginBottom: 8,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <span>🧾</span>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text }}>Receipt attached</div>
                  <div style={{ fontSize: 11, color: COLORS.textLight }}>Tap to view ride details</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: COLORS.textLight }}>No rush — just keeping things tidy! 🤝</div>
            </div>

            <button
              onClick={() => setNudgeSent(true)}
              disabled={nudgeSent}
              style={{
                width: "100%", padding: "14px", marginTop: 14,
                background: nudgeSent ? COLORS.warmGray : COLORS.accent,
                color: nudgeSent ? COLORS.accent : "white",
                border: "none", borderRadius: 12, fontSize: 14, fontWeight: 700,
                cursor: nudgeSent ? "default" : "pointer",
                transition: "all 0.3s",
              }}>
              {nudgeSent ? "✓ Nudge Sent!" : "Send Nudge"}
            </button>
          </div>
        )}

        <div style={{
          marginTop: 20, padding: "14px 16px",
          background: COLORS.accentLight, borderRadius: 12,
          border: `1px solid ${COLORS.accent}20`,
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.accent, marginBottom: 4 }}>💡 Why this works</div>
          <div style={{ fontSize: 12, color: COLORS.textMid, lineHeight: 1.5 }}>
            The receipt attachment removes awkwardness — it's not you nagging, it's just facts. Context turns a "pay me" into a friendly reminder.
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #f0ece3 0%, #e8e4db 50%, #ddd8ce 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "30px 20px",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: 3, color: "#999", textTransform: "uppercase", marginBottom: 6 }}>
          Wealthsimple Launchpad Submission
        </div>
        <h1 style={{ fontSize: 32, fontWeight: 800, color: COLORS.text, margin: 0, lineHeight: 1.2 }}>
          Splitwise, <span style={{ color: COLORS.accent }}>Reimagined</span>
        </h1>
        <p style={{ fontSize: 14, color: COLORS.textMid, marginTop: 6, maxWidth: 400 }}>
          AI-powered receipt scanning, smart splits, and nudges that don't ruin friendships.
        </p>
      </div>

      <PhoneFrame>
        {screen === "home" && <HomeScreen />}
        {screen === "scan" && <ScanScreen />}
        {screen === "nudge" && <NudgeScreen />}
        <BottomTabs />
      </PhoneFrame>

      <div style={{
        display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap", justifyContent: "center",
      }}>
        {[
          { label: "📸 Scan Receipt", s: "scan" },
          { label: "💬 Smart Nudge", s: "nudge" },
          { label: "🏠 Home", s: "home" },
        ].map(({ label, s }) => (
          <button key={s} onClick={() => { setScreen(s); if (s === "scan") { setScanDone(false); setShowSuggestions(false); setAcceptedSplits({}); } if (s === "nudge") { setNudgeSent(false); setShowNudgePreview(false); } }}
            style={{
              padding: "10px 20px",
              background: screen === s ? COLORS.text : COLORS.card,
              color: screen === s ? "white" : COLORS.text,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.2s",
            }}>
            {label}
          </button>
        ))}
      </div>
      <p style={{ fontSize: 11, color: COLORS.textLight, marginTop: 16 }}>Built by Vasu Tevar · React Prototype</p>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        * { box-sizing: border-box; }
        button:hover { opacity: 0.92; }
      `}</style>
    </div>
  );
}
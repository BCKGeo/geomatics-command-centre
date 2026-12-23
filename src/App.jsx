import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, NavLink, Link, useLocation as useRouterLocation } from "react-router-dom";
import { ThemeProvider, useTheme } from "./context/ThemeContext.jsx";
import { LocationProvider, useLocation } from "./context/LocationContext.jsx";
import { NAV } from "./data/nav.js";
import { LoadErrorBoundary } from "./components/ui/LoadErrorBoundary.jsx";

// Pages: lazy-loaded so each tab is its own chunk
const CommandCentre = lazy(() => import("./components/pages/CommandCentre.jsx").then(m => ({ default: m.CommandCentre })));
const FlightOps = lazy(() => import("./components/pages/FlightOps.jsx").then(m => ({ default: m.FlightOps })));
const Geodesy = lazy(() => import("./components/pages/Geodesy.jsx").then(m => ({ default: m.Geodesy })));
const SpatialOps = lazy(() => import("./components/pages/SpatialOps.jsx").then(m => ({ default: m.SpatialOps })));
const Recon = lazy(() => import("./components/pages/Recon.jsx").then(m => ({ default: m.Recon })));
const Provincial = lazy(() => import("./components/pages/Provincial.jsx").then(m => ({ default: m.Provincial })));
const SurveyTools = lazy(() => import("./components/pages/SurveyTools.jsx").then(m => ({ default: m.SurveyTools })));
const Codex = lazy(() => import("./components/pages/Codex.jsx").then(m => ({ default: m.Codex })));
const Career = lazy(() => import("./components/pages/Career.jsx").then(m => ({ default: m.Career })));
const MissionBrief = lazy(() => import("./components/pages/MissionBrief.jsx").then(m => ({ default: m.MissionBrief })));
const Terms = lazy(() => import("./components/pages/Terms.jsx").then(m => ({ default: m.Terms })));
// Quick lookup: loaded on first open so the index data stays out of the first paint
const Lookup = lazy(() => import("./components/ui/Lookup.jsx").then(m => ({ default: m.Lookup })));


function LocationChip({ B, insetStyle }) {
  const { cityName, locSource, locLoading, requestLocation, resetLocation, lat, lon } = useLocation();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const isDefault = locSource === "default";

  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          ...insetStyle,
          padding: "4px 12px",
          cursor: "pointer",
          display: "flex", alignItems: "center", gap: 6,
          borderColor: isDefault ? B.gold : undefined,
          minHeight: 38,
        }}
      >
        <span style={{ fontSize: 14 }}>{locLoading ? "\u23F3" : "\uD83D\uDCCD"}</span>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 10, color: isDefault ? B.gold : B.textDim, letterSpacing: 1, fontFamily: B.font }}>
            {isDefault ? "SET LOCATION" : "LOCATION"}
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: isDefault ? B.gold : B.text, fontFamily: B.font, whiteSpace: "nowrap", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis" }}>
            {cityName}
          </div>
        </div>
      </button>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", right: 0, zIndex: 9999,
          background: B.surface, border: `2px solid ${B.borderHi}`, borderRadius: 4,
          padding: 10, minWidth: 220, fontFamily: B.font,
          boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
        }}>
          <div style={{ fontSize: 11, color: B.text, marginBottom: 6 }}>
            {Math.abs(lat).toFixed(4)}&deg;{lat >= 0 ? "N" : "S"}, {Math.abs(lon).toFixed(4)}&deg;{lon >= 0 ? "E" : "W"}
          </div>
          <div style={{ display: "flex", gap: 4 }}>
            <button
              onClick={() => { requestLocation(); }}
              style={{ flex: 1, padding: "6px 8px", fontSize: 11, fontFamily: B.font, background: B.pri, color: "#fff", border: "none", borderRadius: 3, cursor: "pointer" }}
            >
              {locLoading ? "\u23F3 Acquiring..." : "\uD83D\uDCCD Use GPS"}
            </button>
            {!isDefault && (
              <button
                onClick={() => { resetLocation(); setOpen(false); }}
                style={{ padding: "6px 8px", fontSize: 10, fontFamily: B.font, background: "none", color: B.textDim, border: `1px solid ${B.border}`, borderRadius: 3, cursor: "pointer" }}
              >
                Reset
              </button>
            )}
          </div>
          {isDefault && (
            <div style={{ fontSize: 9, color: B.gold, marginTop: 6 }}>
              Weather, declination, and survey tools use this position
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Leaf components for high-frequency state: keeps the 65ms typewriter and
// 1s clock ticks from re-rendering the entire Layout tree (nav + active page).
function Typewriter({ B }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const words = ["GEOMATICS", "GEODESY", "REMOTE SENSING", "GIS", "SPATIAL AI", "LiDAR", "PHOTOGRAMMETRY", "RPAS"];
    let wi = 0, ci = 0, deleting = false, pause = 0;
    const t = setInterval(() => {
      const word = words[wi];
      if (pause > 0) { pause--; return; }
      if (!deleting) { ci++; setText(word.substring(0, ci)); if (ci === word.length) { deleting = true; pause = 28; } }
      else { ci--; setText(word.substring(0, ci)); if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; pause = 6; } }
    }, 65);
    return () => clearInterval(t);
  }, []);

  return <div style={{ fontSize: 10, color: B.textDim, marginTop: 4, letterSpacing: ".2em", fontFamily: B.font }} className="tagline">{text}</div>;
}

function ClockStrip({ B, insetStyle }) {
  const [utc, setUtc] = useState(new Date());
  const [fieldTz, setFieldTz] = useState("");
  const userTz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "America/Toronto";

  useEffect(() => {
    const t = setInterval(() => setUtc(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const getFieldTzTime = () => {
    if (!fieldTz) return "--:--:--";
    return utc.toLocaleTimeString("en-CA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: fieldTz });
  };

  return (
    <>
      <div style={{ ...insetStyle, padding: "4px 12px", textAlign: "center" }}>
        <div style={{ fontSize: 10, color: B.textDim, letterSpacing: 2, fontFamily: B.font }}>ZULU</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: B.gold, fontFamily: B.font, letterSpacing: 2, fontVariantNumeric: "tabular-nums", textShadow: `0 0 8px ${B.gold}44` }}>{utc.toISOString().substring(11, 19)}Z</div>
      </div>
      <div style={{ ...insetStyle, padding: "4px 12px", textAlign: "center" }}>
        <div style={{ fontSize: 10, color: B.textDim, letterSpacing: 2, fontFamily: B.font }}>LOCAL</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: B.text, fontFamily: B.font, letterSpacing: 2, fontVariantNumeric: "tabular-nums" }}>{utc.toLocaleTimeString("en-CA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: userTz })}</div>
      </div>
      <div style={{ ...insetStyle, padding: "4px 12px", textAlign: "center", minWidth: 100 }}>
        <select value={fieldTz} onChange={e => setFieldTz(e.target.value)} style={{ fontFamily: B.font, fontSize: 10, color: B.textDim, background: "transparent", border: "none", letterSpacing: 1, cursor: "pointer", textAlign: "center", width: "100%", padding: 0, outline: "none", WebkitAppearance: "none", appearance: "none" }}>
          <option value="">FIELD TZ</option>
          <option value="Pacific/Honolulu">HST (UTC-10)</option>
          <option value="America/Anchorage">AKST (UTC-9)</option>
          <option value="America/Los_Angeles">PST (UTC-8)</option>
          <option value="America/Denver">MST (UTC-7)</option>
          <option value="America/Chicago">CST (UTC-6)</option>
          <option value="America/New_York">EST (UTC-5)</option>
          <option value="America/Halifax">AST (UTC-4)</option>
          <option value="America/St_Johns">NST (UTC-3:30)</option>
          <option value="Europe/London">GMT (UTC+0)</option>
          <option value="Europe/Paris">CET (UTC+1)</option>
          <option value="Europe/Helsinki">EET (UTC+2)</option>
          <option value="Asia/Dubai">GST (UTC+4)</option>
          <option value="Asia/Kolkata">IST (UTC+5:30)</option>
          <option value="Asia/Tokyo">JST (UTC+9)</option>
          <option value="Australia/Sydney">AEST (UTC+10)</option>
          <option value="Pacific/Auckland">NZST (UTC+12)</option>
        </select>
        <div style={{ fontSize: 16, fontWeight: 700, color: B.sec, fontFamily: B.font, letterSpacing: 2, fontVariantNumeric: "tabular-nums" }}>{getFieldTzTime()}</div>
      </div>
    </>
  );
}

function NotFound() {
  const { B } = useTheme();
  return (
    <div style={{ padding: 40, textAlign: "center", fontFamily: B.font }}>
      <h2 style={{ margin: "0 0 8px", fontSize: 16, color: B.text }}>Page not found</h2>
      <Link to="/" style={{ fontSize: 12, color: B.pri }}>Back to the Command Centre</Link>
    </div>
  );
}

function Layout() {
  const { theme, B, toggleTheme } = useTheme();
  const routerLocation = useRouterLocation();
  const navRef = useRef(null);
  const [lookupOpen, setLookupOpen] = useState(false);

  // Global shortcuts: "/" (outside a text field) or Ctrl/Cmd+K open the lookup.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); setLookupOpen(o => !o); return; }
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      const tag = t?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t?.isContentEditable) return;
      e.preventDefault();
      setLookupOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Auto-center active nav tab on route change
  useEffect(() => {
    requestAnimationFrame(() => {
      const el = navRef.current?.querySelector('.nav-active');
      el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
  }, [routerLocation.pathname]);

  const insetStyle = { background: B.inset, border: `2px solid ${B.border}`, borderTopColor: B.bvD, borderLeftColor: B.bvD, borderBottomColor: B.bvL, borderRightColor: B.bvL };

  return (
    <div style={{ minHeight: "100vh", background: B.bg, color: B.text, fontFamily: B.sans }}>
      <style>{`
        @keyframes spin-north {0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)}}
        @keyframes blink-cursor {0%,100%{opacity:1} 50%{opacity:0}}
        @keyframes pulse-ring {0%,100%{box-shadow:0 0 6px currentColor} 50%{box-shadow:0 0 24px currentColor}}
        .scanlines {pointer-events:none;position:fixed;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(${theme==="dark"?"0,0,0":"100,100,100"},.03) 2px,rgba(${theme==="dark"?"0,0,0":"100,100,100"},.03) 4px);z-index:9999}
        .north-arrow-svg {animation:spin-north 12s linear infinite}
        .north-arrow-svg:hover {animation-duration:1.5s}
        .tagline::after {content:'_';animation:blink-cursor .6s step-end infinite;color:${B.priBr}}

        /* Scrollable tab bars: shared */
        .nav-strip::-webkit-scrollbar,.survey-tabs::-webkit-scrollbar,.prov-btns::-webkit-scrollbar,.spatial-tabs::-webkit-scrollbar{display:none}
        .nav-strip,.survey-tabs,.prov-btns,.spatial-tabs{scrollbar-width:none}

        /* Targeted media queries: behavior changes only */
        @media(max-width:768px){
          .cmd-hero{grid-template-columns:1fr !important}
          .cmd-split{grid-template-columns:1fr !important}
          .survey-tabs,.prov-btns{overflow-x:auto;flex-wrap:nowrap !important;-webkit-overflow-scrolling:touch;scroll-snap-type:x mandatory;mask-image:linear-gradient(to right,transparent,black 20px,black calc(100% - 20px),transparent);-webkit-mask-image:linear-gradient(to right,transparent,black 20px,black calc(100% - 20px),transparent)}
          .survey-tabs>*,.prov-btns>*{scroll-snap-align:center}
          .nav-strip{overflow-x:auto;flex-wrap:nowrap !important;-webkit-overflow-scrolling:touch;scroll-snap-type:x mandatory;mask-image:linear-gradient(to right,transparent,black 20px,black calc(100% - 20px),transparent);-webkit-mask-image:linear-gradient(to right,transparent,black 20px,black calc(100% - 20px),transparent)}
          .nav-strip>*{scroll-snap-align:center}
          .recon-pipeline{flex-direction:column !important}
          .recon-pipeline .arrow-h{display:none !important}
          .recon-pipeline .arrow-v{display:block !important}
          .mission-steps{flex-direction:column !important}
          .spatial-tabs button{font-size:10px;padding:4px 8px}
        }
        @media(min-width:769px){
          .recon-pipeline .arrow-v{display:none !important}
        }
        @media(max-width:1100px){.lookup-label{display:none !important}}
        @media(max-width:768px){.lookup-hint{display:none !important}}
        @media(max-width:480px){
          .header-inner{flex-direction:column;align-items:flex-start}
          .clock-row{flex-wrap:wrap}
          .footer-wrap{flex-direction:column;align-items:center;text-align:center}
        }
        @media print{.no-print{display:none !important}}

        /* Component styles */
        .lnk{display:flex;align-items:center;justify-content:space-between;text-decoration:none;background:transparent;transition:all .12s;border:1px solid transparent;border-radius:5px}
        .lnk:hover{background:${B.surface};border-color:${B.borderHi}}
        .lnk-card{display:flex;align-items:center;justify-content:space-between;text-decoration:none;background:transparent;transition:all .12s;border:1px solid transparent;border-radius:5px}
        .lnk-card:hover{background:${B.priBr}10;border-color:${B.priBr}28}
        .station-card{transition:all .15s}
        .station-card:hover{background:${B.surfaceHi} !important;border-color:${B.pri} !important}
        .codex-row{border:1px solid transparent;transition:border-color .12s;border-radius:4px}
        .codex-row:hover{border-color:${B.border}}
        a.nav-active{background:${B.surface};border:2px solid ${B.borderHi};border-top-color:${B.bvL};border-left-color:${B.bvL};border-bottom-color:${B.bvD};border-right-color:${B.bvD};color:${B.text};font-weight:700}
      `}</style>

      <div className="scanlines" />
      {lookupOpen && (
        <LoadErrorBoundary B={B}>
          <Suspense fallback={null}>
            <Lookup onClose={() => setLookupOpen(false)} />
          </Suspense>
        </LoadErrorBoundary>
      )}
      <div style={{ height: 3, background: `linear-gradient(90deg,${B.pri},${B.priBr},${B.acc})` }} />

      {/* Header */}
      <div style={{ background: `linear-gradient(180deg,${B.headerGrad},${B.bg})`, borderBottom: `2px solid ${B.border}`, padding: "12px 24px" }}>
        <div className="header-inner" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 44, height: 44, background: `linear-gradient(135deg,${theme === "dark" ? "#0a1530" : B.surfaceHi},${B.surface})`, border: `2px solid ${B.borderHi}`, borderTopColor: B.bvL, borderLeftColor: B.bvL, borderBottomColor: B.bvD, borderRightColor: B.bvD, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="32" height="32" viewBox="0 0 44 44" fill="none" className="north-arrow-svg">
                <polygon points="22,6 28,30 22,25 16,30" fill={B.priBr} opacity="0.9" />
                <polygon points="22,25 28,30 22,38 16,30" fill={B.sec} opacity="0.4" />
                <circle cx="22" cy="22" r="2" fill="#fff" />
              </svg>
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: B.text, letterSpacing: ".15em", fontFamily: B.display, lineHeight: 1 }}>BCK<span style={{ color: B.priBr }}>Geo</span></h1>
              <Typewriter B={B} />
            </div>
          </div>
          <div className="clock-row" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button onClick={() => setLookupOpen(true)} title="Search the site (/ or Ctrl+K)" aria-label="Search the site" aria-haspopup="dialog" aria-expanded={lookupOpen}
              style={{ ...insetStyle, padding: "4px 12px", minHeight: 38, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, color: B.textDim, fontFamily: B.font }}>
              <span style={{ fontSize: 14 }}>{"\uD83D\uDD0D"}</span>
              <span className="lookup-label" style={{ fontSize: 10, letterSpacing: 1 }}>SEARCH</span>
              <span className="lookup-hint" style={{ fontSize: 9, border: `1px solid ${B.border}`, borderRadius: 3, padding: "1px 5px", color: B.textDim }}>/</span>
            </button>
            <button onClick={toggleTheme} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              style={{ background: B.surface, border: `2px solid ${B.borderHi}`, borderTopColor: B.bvL, borderLeftColor: B.bvL, borderBottomColor: B.bvD, borderRightColor: B.bvD, width: 38, height: 38, minHeight: 38, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18, padding: 0, color: B.text, transition: "all .15s" }}>
              {theme === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19"}
            </button>
            <LocationChip B={B} insetStyle={insetStyle} />
            <ClockStrip B={B} insetStyle={insetStyle} />
          </div>
        </div>

        {/* Navigation */}
        <div ref={navRef} className="nav-strip" style={{ display: "flex", gap: 2, marginTop: 10, flexWrap: "wrap" }}>
          {NAV.map(n => (
            <NavLink key={n.path} to={n.path} end={n.path === "/"}
              className={({ isActive }) => isActive ? "nav-active" : ""}
              style={{
                background: "transparent",
                border: "2px solid transparent",
                padding: "8px 14px",
                minHeight: 36,
                color: B.textDim,
                fontSize: 11,
                fontWeight: 500,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 5,
                fontFamily: B.font,
                letterSpacing: ".08em",
                transition: "all .1s",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}>
              <span style={{ fontSize: 12 }}>{n.icon}</span>{n.label}
            </NavLink>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ padding: "clamp(10px, 2.5vw, 14px) clamp(10px, 3vw, 20px)", maxWidth: 1600, margin: "0 auto" }}>
        {/* Keyed by path so moving to another page clears a failed one */}
        <LoadErrorBoundary key={routerLocation.pathname} B={B}>
        <Suspense fallback={<div style={{ padding: 40, textAlign: "center", color: B.textDim, fontFamily: B.font, fontSize: 12, letterSpacing: 2 }}>LOADING...</div>}>
        <Routes>
          <Route path="/" element={<CommandCentre />} />
          <Route path="/flight-ops" element={<FlightOps />} />
          <Route path="/geodesy" element={<Geodesy />} />
          <Route path="/gis" element={<SpatialOps />} />
          <Route path="/remote-sensing" element={<Recon />} />
          <Route path="/jurisdictions" element={<Provincial />} />
          <Route path="/survey-tools" element={<SurveyTools />} />
          <Route path="/codex" element={<Codex />} />
          <Route path="/career" element={<Career />} />
          <Route path="/mission-brief" element={<MissionBrief />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
        </LoadErrorBoundary>
      </div>

      {/* Footer */}
      <div className="no-print" style={{ borderTop: `2px solid ${B.border}`, padding: "10px clamp(12px, 3vw, 24px)", marginTop: 16, paddingBottom: "calc(10px + env(safe-area-inset-bottom, 0px))" }}>
        <div className="footer-wrap" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: B.pri, fontFamily: B.display, letterSpacing: ".1em" }}>BCKGeo</span>
          <div style={{ fontSize: 10, color: B.textDim, fontFamily: B.sans }}>Weather: Open-Meteo {"\u00B7"} Space Wx: NOAA SWPC {"\u00B7"} Mag Dec: WMM2025 {"\u00B7"} <Link to="/terms" style={{ color: B.pri, textDecoration: "none" }}>Terms of Use</Link> {"·"} <a href="https://github.com/sponsors/BCKGeo" target="_blank" rel="noopener noreferrer" style={{ color: B.pri, textDecoration: "none" }}>Sponsor on GitHub</a></div>
        </div>
        <div className="footer-disclaimer" style={{ fontSize: 9, color: B.textDim, fontFamily: B.sans, lineHeight: 1.5, marginTop: 6, textAlign: "center" }}>
          Reference and estimation tool only. Not for legal survey, navigation, or regulatory compliance. Verify all data against authoritative sources. No warranty expressed or implied.
        </div>
        <div style={{ height: 3, background: `linear-gradient(90deg,${B.pri},${B.sec},${B.gold},${B.acc},${B.priBr})`, marginTop: 8 }} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <ThemeProvider>
        <LocationProvider>
          <Layout />
        </LocationProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

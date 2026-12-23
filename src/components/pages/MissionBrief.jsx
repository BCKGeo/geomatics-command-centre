import { Link } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext.jsx";
import { GLOSSARY } from "../../data/glossary.js";

// Derived from the glossary so the count can't drift when terms are added.
const TERM_COUNT = Object.values(GLOSSARY).reduce((n, terms) => n + terms.length, 0);
const DISCIPLINE_COUNT = Object.keys(GLOSSARY).length;

export function MissionBrief() {
  const { B } = useTheme();
  const cardStyle = { background: `linear-gradient(135deg,${B.surface},${B.surfaceHi})`, border: `2px solid ${B.border}`, borderTopColor: B.bvL, borderLeftColor: B.bvL, borderBottomColor: B.bvD, borderRightColor: B.bvD, borderRadius: 0, padding: 16 };
  const sectionTitle = { margin: "0 0 8px 0", fontSize: 13, fontWeight: 700, color: B.sec };
  const bodyText = { fontSize: 12, color: B.text, lineHeight: 1.7 };
  const itemLabel = { fontWeight: 600, color: B.text };
  const itemDesc = { color: B.textMid };

  const tabs = [
    { label: "Command Centre", desc: "Real-time weather, space weather, Kp index, GNSS conditions traffic light, satellite tracking." },
    { label: "Flight Ops", desc: "2025 Canadian RPAS framework: operation categories, pilot certs, pre-flight checklist, weather minimums, SFOC decision helper." },
    { label: "Geodesy", desc: "NRCan CSRS-PPP, datum references, RTK network providers, observation time guide, GNSS constellation status." },
    { label: "GIS", desc: "CRS reference (13 projections), UTM zone map, GDAL quick ref, spatial analysis operations, format guides." },
    { label: "Remote Sensing", desc: "Overlap guides, spectral indices, accuracy specs, processing software comparison, LAS classification, point cloud formats." },
    { label: "Jurisdictions", desc: "Provincial intel for all 13 jurisdictions plus federal, and an interactive map of more than 2,800 Canadian municipalities." },
    { label: "Survey Tools", desc: "12 calculators: coordinates, inverse, forward, scale, area, intersections, curves, photo scale, mag dec, units, traverse closure, levelling." },
    { label: "Codex", desc: `${TERM_COUNT} domain-specific terms across ${DISCIPLINE_COUNT} disciplines.` },
    { label: "Career", desc: "CPD hour log kept in your browser, certification pathways (AScT, BCLS, CLS, RPAS Advanced) cited to the certifying bodies, primary reading list, and the geomatics news wire." },
    { label: "Mission Brief", desc: "This project brief: purpose, data sources, privacy, support." },
  ];

  return (
    <div style={{ maxWidth: 720, display: "flex", flexDirection: "column", gap: 12 }}>
      {/* News Wire pointer: the wire lives on the Career page now */}
      <div style={{ ...cardStyle, padding: "10px 16px", fontSize: 12, color: B.textMid }}>
        {"📰"} The geomatics news wire moved to <Link to="/career#news" style={{ color: B.pri, textDecoration: "none", fontWeight: 600 }}>Career: News Wire</Link>.
      </div>

      {/* What This Is */}
      <div style={cardStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <span>{"\u24D8"}</span>
          <h2 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: B.priBr }}>What This Is</h2>
        </div>
        <div style={{ ...bodyText, display: "flex", flexDirection: "column", gap: 8 }}>
          <p style={{ margin: 0 }}>A geomatics operations dashboard built by a working professional, for working professionals.</p>
          <p style={{ margin: 0 }}>Consolidates the tools, feeds, and references that field geomatics technologists actually need, instead of 47 browser tabs.</p>
          <p style={{ margin: 0 }}>Built from 18+ years of survey, mapping, and remote sensing experience across western Canada.</p>
        </div>
      </div>

      {/* Why It Exists */}
      <div style={cardStyle}>
        <h3 style={sectionTitle}>Why It Exists</h3>
        <div style={{ ...bodyText, display: "flex", flexDirection: "column", gap: 6 }}>
          <p style={{ margin: 0 }}><span style={itemDesc}>Real-time space weather affects GNSS accuracy and PPP convergence.</span></p>
          <p style={{ margin: 0 }}><span style={itemDesc}>Weather affects field schedules.</span></p>
          <p style={{ margin: 0 }}><span style={itemDesc}>Magnetic declination matters for every compass-referenced survey.</span></p>
          <p style={{ margin: 0 }}><span style={itemDesc}>Data portals are scattered across 13 jurisdictions plus federal.</span></p>
          <p style={{ margin: 0 }}><span style={itemDesc}>RPAS regulations change constantly.</span></p>
          <p style={{ margin: 0, marginTop: 4 }}>This puts it all in one place with no tracking, no accounts, no cookies.</p>
        </div>
      </div>

      {/* What It Covers */}
      <div style={cardStyle}>
        <h3 style={sectionTitle}>What It Covers</h3>
        <div style={{ ...bodyText, display: "flex", flexDirection: "column", gap: 6 }}>
          {tabs.map(o => (
            <p key={o.label} style={{ margin: 0 }}><b style={itemLabel}>{o.label}:</b> <span style={itemDesc}>{o.desc}</span></p>
          ))}
        </div>
      </div>

      {/* Data Sources */}
      <div style={cardStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <span>{"\uD83D\uDCE1"}</span>
          <h3 style={{ margin: 0, fontSize: 13, fontWeight: 700, color: B.sec }}>Data Sources</h3>
        </div>
        <div style={{ display: "grid", gap: 2 }}>
          {[
            { n: "NOAA Space Weather Prediction Center", u: "https://www.swpc.noaa.gov/", d: "Kp index, solar wind, X-ray flux" },
            { n: "Open-Meteo", u: "https://open-meteo.com/", d: "Local weather forecasts and conditions" },
            { n: "WMM2025", u: "https://www.ncei.noaa.gov/products/world-magnetic-model", d: "World Magnetic Model (2025 to 2030 validity)" },
            { n: "BigDataCloud", u: "https://www.bigdatacloud.com/", d: "Reverse geocoding (browser-side only)" },
            { n: "Canada.ca News API", u: "https://www.canada.ca/en/news.html", d: "Transport Canada and NRCan releases (bundled at build time)" },
            { n: "BC Gov News", u: "https://news.gov.bc.ca/ministries/water-land-and-natural-resource-operations", d: "Water, Land and Natural Resource Operations releases" },
            { n: "LTSA, ACLS, ASTTBC, GoGeomatics", u: "https://ltsa.ca/", d: "Professional body and trade press RSS feeds" },
          ].map(l => (
            <a key={l.u} href={l.u} target="_blank" rel="noopener noreferrer" className="lnk"
              style={{ padding: "8px 12px", color: B.text, fontSize: 12 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{l.n}</div>
                <div style={{ fontSize: 10, color: B.textMid, marginTop: 1 }}>{l.d}</div>
              </div>
              <span style={{ color: B.textDim, fontSize: 11 }}>{"\u2192"}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Privacy */}
      <div style={cardStyle}>
        <h3 style={sectionTitle}>Privacy</h3>
        <div style={{ ...bodyText, display: "flex", flexDirection: "column", gap: 6 }}>
          <p style={{ margin: 0 }}>Zero tracking. No cookies, no analytics, no accounts, no data collection.</p>
          <p style={{ margin: 0 }}>The CPD hour log on the Career page is kept in your browser&apos;s local storage only; nothing is sent anywhere, and the export is a file built on your device.</p>
          <p style={{ margin: 0 }}>Location is opt-in and never stored server-side.</p>
          <p style={{ margin: 0 }}>Live API requests go directly from browser to source. News feeds and satellite elements are bundled at build time, so no third-party site sees you read them.</p>
        </div>
      </div>

      {/* Support */}
      <div style={cardStyle}>
        <h3 style={sectionTitle}>Support</h3>
        <div style={bodyText}>
          <p style={{ margin: 0 }}>Free, no ads, no tracking. If it saves you time in the field, you can <a href="https://github.com/sponsors/BCKGeo" target="_blank" rel="noopener noreferrer" style={{ color: B.pri, textDecoration: "none", fontWeight: 600 }}>sponsor BCKGeo on GitHub</a>.</p>
        </div>
      </div>

      {/* Built With */}
      <div style={cardStyle}>
        <h3 style={sectionTitle}>Built With</h3>
        <div style={{ ...bodyText, display: "flex", flexDirection: "column", gap: 6 }}>
          <p style={{ margin: 0 }}>React, Vite, Cloudflare Pages.</p>
          <p style={{ margin: 0 }}>Open APIs, no backend, no database.</p>
          <p style={{ margin: 0 }}>Client-side only. Everything runs in the browser.</p>
        </div>
      </div>
    </div>
  );
}

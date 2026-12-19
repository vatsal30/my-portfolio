import { ImageResponse } from "next/og";

export const alt = "Personal finance calculators for India: SIP, goal SIP, SWP, FI number, budget and corpus by age";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const bars = [8, 14, 21, 29, 38, 48, 60, 73, 88, 100];

export default function FinanceOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: "72px 80px",
          gap: 60,
          background: "linear-gradient(135deg, #0b0b0f 0%, #1a1325 55%, #0f1d18 100%)",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ fontSize: 26, color: "#a1a1aa", letterSpacing: 4 }}>VECTORBUILDS.DEV / TOOLKIT</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ fontSize: 80, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>Finance calculators</div>
            <div style={{ fontSize: 32, color: "#c084fc" }}>SIP · Goal SIP · SWP · FI number · Budget · Corpus</div>
          </div>
          <div style={{ fontSize: 24, color: "#a1a1aa" }}>India-first. Runs in your browser. Stores nothing.</div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 12, width: 360, paddingBottom: 8 }}>
          {bars.map((h, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", width: 26, height: `${h * 4.4}px` }}>
              <div style={{ height: `${(i / 9) * 48}%`, background: "#34d399", borderTopLeftRadius: 4, borderTopRightRadius: 4 }} />
              <div style={{ flex: 1, background: "#a855f7" }} />
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}

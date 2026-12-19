import { ImageResponse } from "next/og";
import { yearsOfExperience } from "@/content/career";

export const alt = "Vatsal Vora, Senior Software Engineer: backend, distributed systems and applied AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0b0b0f 0%, #1a1325 55%, #0f1d18 100%)",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#a1a1aa", letterSpacing: 4 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: "#a855f7" }} />
          VECTORBUILDS.DEV
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>Vatsal Vora</div>
          <div style={{ fontSize: 40, color: "#e4e4e7" }}>Senior Software Engineer</div>
          <div style={{ fontSize: 34, color: "#c084fc" }}>Backend · Distributed systems · Applied AI</div>
        </div>
        <div style={{ display: "flex", gap: 40, fontSize: 24, color: "#a1a1aa" }}>
          <span>{yearsOfExperience()} yrs in production</span>
          <span>700+ enterprise customers</span>
          <span>Pune, India</span>
        </div>
      </div>
    ),
    size,
  );
}

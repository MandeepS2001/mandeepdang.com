import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content.server";

export const alt = "Mandeep Dang — a builder on a journey from India to Trinidad to Melbourne";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Deterministic star field so the image is stable between builds.
function stars() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 90 }, () => ({ x: rnd() * 1200, y: rnd() * 630, r: rnd() < 0.15 ? 2.4 : 1.2, o: 0.3 + rnd() * 0.6 }));
}

export default function OpengraphImage() {
  const { site } = getContent();
  const stops = [
    { code: "DEL", place: "India" },
    { code: "POS", place: "Trinidad & Tobago" },
    { code: "MEL", place: "Australia" },
  ];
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
          background: "radial-gradient(ellipse at 80% 20%, #2a1f45 0%, #0b1022 45%, #070b16 100%)",
          color: "#ece8df",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {stars().map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              width: s.r * 2,
              height: s.r * 2,
              borderRadius: 999,
              background: "#ece8df",
              opacity: s.o,
            }}
          />
        ))}
        {/* globe */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: 70,
            width: 560,
            height: 560,
            borderRadius: 999,
            border: "2px solid rgba(143,162,255,0.35)",
            background: "radial-gradient(circle at 35% 30%, #18213f 0%, #0a0f20 65%)",
            boxShadow: "0 0 120px rgba(143,162,255,0.18)",
          }}
        />
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 5, color: "#f4a63a", textTransform: "uppercase" }}>
          mandeepdang.com
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 112, fontFamily: "serif", lineHeight: 1, letterSpacing: -2 }}>
            {site.name}
          </div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 22, color: "rgba(236,232,223,0.75)" }}>
            Full-stack developer · ServiceNow · AI
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {stops.map((s, i) => (
            <div key={s.code} style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 40, color: i === 2 ? "#f4a63a" : "#ece8df", fontFamily: "monospace" }}>{s.code}</div>
                <div style={{ fontSize: 18, letterSpacing: 3, color: "#8a93a8", textTransform: "uppercase" }}>{s.place}</div>
              </div>
              {i < stops.length - 1 && (
                <div style={{ width: 110, height: 2, background: "linear-gradient(90deg, rgba(236,232,223,0.15), #f4a63a, rgba(236,232,223,0.15))" }} />
              )}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}

import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 30% 25%, #1a2240 0%, #070b16 70%)",
          color: "#ece8df",
          fontSize: 84,
          fontFamily: "serif",
          letterSpacing: -4,
        }}
      >
        M<span style={{ color: "#f4a63a" }}>D</span>
      </div>
    ),
    size,
  );
}

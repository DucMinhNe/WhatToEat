import { ImageResponse } from "next/og";

export const runtime = "edge";

export const alt = "angiday — Hôm nay ăn gì?";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background:
            "radial-gradient(ellipse at top left, #DBEAFE 0%, #ffffff 55%), linear-gradient(180deg, #ffffff 0%, #F8FAFC 100%)",
          fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
          padding: 80,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            marginBottom: 48,
          }}
        >
          <div
            style={{
              position: "relative",
              width: 120,
              height: 120,
              borderRadius: 28,
              background: "#0064E0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 92,
              fontWeight: 800,
              letterSpacing: "-0.06em",
            }}
          >
            a
            <div
              style={{
                position: "absolute",
                top: 6,
                right: 6,
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: "#FACC15",
              }}
            />
          </div>
          <div
            style={{
              fontSize: 110,
              fontWeight: 800,
              letterSpacing: "-0.05em",
              color: "#0F172A",
            }}
          >
            angiday
          </div>
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            color: "#0F172A",
            letterSpacing: "-0.02em",
            textAlign: "center",
          }}
        >
          Hôm nay ăn gì?
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 32,
            color: "#475569",
            textAlign: "center",
            fontWeight: 500,
          }}
        >
          Vuốt 1 phát · Quán gần bạn · Khỏi nghĩ.
        </div>
      </div>
    ),
    { ...size },
  );
}

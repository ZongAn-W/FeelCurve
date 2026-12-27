import { ImageResponse } from "next/og";

export const alt = "FeelCurve — Tune motion, paste to AI.";
export const size = {
  width: 1200,
  height: 630,
};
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
          background:
            "radial-gradient(circle at 78% 18%, rgba(81, 87, 255, 0.34), transparent 54%), linear-gradient(145deg, #0B0C12 0%, #070709 100%)",
          color: "#F7F7F8",
          padding: "56px 68px 48px",
          fontFamily: "Helvetica, Arial, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
            paddingBottom: "22px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <svg
              width="44"
              height="44"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient id="ogBg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#646AFF" />
                  <stop offset="55%" stopColor="#4C52F4" />
                  <stop offset="100%" stopColor="#2D30C4" />
                </linearGradient>
              </defs>
              <rect width="32" height="32" rx="8.5" fill="url(#ogBg)" />
              <rect
                x="0.6"
                y="0.6"
                width="30.8"
                height="30.8"
                rx="7.9"
                stroke="#FFFFFF"
                strokeOpacity="0.24"
                strokeWidth="1.2"
              />
              <path
                d="M8.2 23.6C8.2 14.1 12.4 8.2 21.5 8.2H24L22.2 12.1H20.3C15.3 12.1 12.9 15.1 12.4 21.8L12.2 23.6H8.2Z"
                fill="#FFFFFF"
              />
              <path
                d="M14.7 19.6C15.3 16.4 17.3 14.9 20.6 14.9H23L21.5 18.2H19.9C18.5 18.2 17.8 18.7 17.5 19.6H14.7Z"
                fill="#E0E5FF"
              />
              <circle cx="22.8" cy="21.7" r="2.15" fill="#D8FF5D" />
            </svg>
            <div
              style={{
                display: "flex",
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: "-0.025em",
                color: "#FFFFFF",
              }}
            >
              FeelCurve
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: 3,
              fontSize: 13,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "rgba(255, 255, 255, 0.56)",
            }}
          >
            <span>Micro-interactions</span>
            <span style={{ color: "#9DA2FF" }}>feelcurve.com</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div
              style={{
                display: "flex",
                fontSize: 98,
                fontWeight: 700,
                letterSpacing: "-0.06em",
                lineHeight: 0.96,
                color: "#FFFFFF",
              }}
            >
              Tune motion,
            </div>
            <div
              style={{
                display: "flex",
                color: "#9DA2FF",
                fontSize: 98,
                fontWeight: 700,
                letterSpacing: "-0.06em",
                lineHeight: 0.96,
              }}
            >
              paste to AI.
            </div>
          </div>

          <svg
            width="190"
            height="190"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="ogMark" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#646AFF" />
                <stop offset="55%" stopColor="#4C52F4" />
                <stop offset="100%" stopColor="#2D30C4" />
              </linearGradient>
            </defs>
            <rect width="32" height="32" rx="8.5" fill="url(#ogMark)" />
            <rect
              x="0.6"
              y="0.6"
              width="30.8"
              height="30.8"
              rx="7.9"
              stroke="#FFFFFF"
              strokeOpacity="0.26"
              strokeWidth="1.2"
            />
            <path
              d="M8.2 23.6C8.2 14.1 12.4 8.2 21.5 8.2H24L22.2 12.1H20.3C15.3 12.1 12.9 15.1 12.4 21.8L12.2 23.6H8.2Z"
              fill="#FFFFFF"
            />
            <path
              d="M14.7 19.6C15.3 16.4 17.3 14.9 20.6 14.9H23L21.5 18.2H19.9C18.5 18.2 17.8 18.7 17.5 19.6H14.7Z"
              fill="#E0E5FF"
            />
            <circle cx="22.8" cy="21.7" r="2.15" fill="#D8FF5D" />
          </svg>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.12)",
            paddingTop: "18px",
            fontSize: 14,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "rgba(255, 255, 255, 0.56)",
          }}
        >
          <span>Live previews · Exact parameters · Ready-to-paste prompts</span>
          <span style={{ display: "flex", color: "#D8FF5D", fontWeight: 700 }}>
            FEELCURVE
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}

import { ImageResponse } from "next/og";
import { defaultSocialImageAlt, siteName } from "@/lib/seo/config";

export const alt = defaultSocialImageAlt;
export const size = {
  height: 630,
  width: 1200
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "stretch",
          background: "#090a12",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          fontFamily: "Arial, Helvetica, sans-serif",
          height: "100%",
          justifyContent: "space-between",
          padding: "72px",
          width: "100%"
        }}
      >
        <div
          style={{
            alignItems: "center",
            display: "flex",
            gap: "18px"
          }}
        >
          <div
            style={{
              background: "#f4e600",
              borderRadius: "999px",
              height: "22px",
              width: "92px"
            }}
          />
          <span
            style={{
              color: "#f4e600",
              fontSize: "28px",
              fontWeight: 700,
              textTransform: "uppercase"
            }}
          >
            Digital Growth
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
          <h1
            style={{
              color: "#ffffff",
              fontSize: "92px",
              fontWeight: 800,
              letterSpacing: "0",
              lineHeight: 0.92,
              margin: 0,
              maxWidth: "860px",
              textTransform: "uppercase"
            }}
          >
            {siteName}
          </h1>
          <p
            style={{
              color: "rgba(255,255,255,0.78)",
              fontSize: "34px",
              lineHeight: 1.25,
              margin: 0,
              maxWidth: "860px"
            }}
          >
            Websites, marketing, local visibility, advertising, design and
            video for businesses ready to grow online.
          </p>
        </div>
        <div
          style={{
            background:
              "linear-gradient(90deg, #090f60 0%, #f4e600 52%, #65dcd1 100%)",
            borderRadius: "999px",
            height: "18px",
            width: "100%"
          }}
        />
      </div>
    ),
    size
  );
}

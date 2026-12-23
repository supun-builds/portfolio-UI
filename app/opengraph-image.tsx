import { ImageResponse } from "next/og";
import { getPortfolio } from "@/lib/api";

export const alt = "Supun Silva, full stack developer portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const { profile } = await getPortfolio();
  const name = profile.fullName || "Supun Silva";
  const headline = profile.headline || "Building Smart Solutions.";

  return new ImageResponse(
    (
      <div style={{ height: "100%", width: "100%", display: "flex", backgroundColor: "#0a090b", color: "#f3ebdf" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px" }}>
          <div style={{ display: "flex", fontSize: "30px" }}>{name}</div>
          <div style={{ display: "flex", fontSize: "80px", lineHeight: 1, letterSpacing: "-0.02em", textTransform: "uppercase" }}>{headline}</div>
          <div style={{ display: "flex", fontSize: "24px", color: "#d9b061" }}>Full stack developer in Sri Lanka</div>
        </div>
        <div style={{ display: "flex", width: "440px", height: "100%", backgroundColor: "#d11f42" }}>
          {profile.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profile.avatarUrl} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 29%" }} />
          )}
        </div>
      </div>
    ),
    { ...size }
  );
}

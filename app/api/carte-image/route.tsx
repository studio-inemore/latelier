import { ImageResponse } from "next/og";

export const runtime = "edge";
export const dynamic = "force-dynamic";

const W = 1200;
const H = 852; // ratio 1748/1240 de bon-cadeau-template.png
const BRUN = "#7A5540";
const CACAO = "#3A2A22";

const eur = (centimes: number) => `${(centimes / 100).toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;
const soinDe = (intitule: string) => /^Carte cadeau : (.+)$/.exec(intitule)?.[1] ?? "à valoir sur le soin de votre choix";

const vignette = (s?: string | null) => (s && s.trim() ? s.trim() : null);

const ZONE = {
  droit: { left: "4.06%", top: "65.73%", width: "42.05%", height: "10.24%" },
  pour: { left: "12.87%", top: "80.89%", width: "33.18%", height: "3.79%" },
  de: { left: "24.6%", top: "86.13%", width: "21.62%", height: "3.87%" },
  message: { left: "3.9%", top: "45.5%", width: "42%", height: "13%" },
  code: { left: "4.06%", top: "92.8%", width: "42%", height: "3.2%" },
} as const;

const b64 = (buf: Buffer | ArrayBuffer) => {
  const arrayBuffer = buf instanceof ArrayBuffer ? buf : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  let s = "";
  const bytes = new Uint8Array(arrayBuffer);
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const origin = new URL(req.url).origin;
  const montant = Number(searchParams.get("montant")); // centimes
  const intitule = searchParams.get("intitule") ?? "";
  const pour = searchParams.get("pour") ?? "";
  const de = searchParams.get("de") ?? "";
  const message = searchParams.get("message") ?? "";
  const code = searchParams.get("code") ?? "";

  if (!Number.isFinite(montant) || montant <= 0) return new Response("bad_request", { status: 400 });

  const [bg, f1, f2, f3] = await Promise.all([
    fetch(`${origin}/images/bon-cadeau-template.png`, { cache: "no-store" }).then((r) => r.arrayBuffer()).catch(() => null),
    fetch(`${origin}/fonts/cormorant-500.ttf`, { cache: "no-store" }).then((r) => r.arrayBuffer()).catch(() => null),
    fetch(`${origin}/fonts/cormorant-500i.ttf`, { cache: "no-store" }).then((r) => r.arrayBuffer()).catch(() => null),
    fetch(`${origin}/fonts/asap-500.ttf`, { cache: "no-store" }).then((r) => r.arrayBuffer()).catch(() => null),
  ]);

  if (!bg) return new Response("template_not_found", { status: 502 });

  const prix = montant >= 2000 ? eur(montant) : null;
  const nomSoin = vignette(intitule) ? soinDe(intitule) : "à valoir sur le soin de votre choix";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundImage: `url(data:image/png;base64,${b64(bg)})`,
          backgroundSize: "100% 100%",
          fontFamily: f1 ? "Cormorant" : "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            color: CACAO,
            ...ZONE.droit,
          }}
        >
          {prix && <div style={{ fontSize: 49, fontWeight: 500, lineHeight: 1 }}>{prix}</div>}
          <div style={{ fontSize: 25, fontStyle: "italic", lineHeight: 1.2, marginTop: prix ? 6 : 0 }}>{nomSoin}</div>
        </div>
        {vignette(pour) && (
          <div style={{ position: "absolute", display: "flex", alignItems: "center", fontSize: 26, fontWeight: 500, color: CACAO, ...ZONE.pour }}>
            {vignette(pour)}
          </div>
        )}
        {vignette(de) && (
          <div style={{ position: "absolute", display: "flex", alignItems: "center", fontSize: 26, fontWeight: 500, color: CACAO, ...ZONE.de }}>
            {vignette(de)}
          </div>
        )}
        {vignette(message) && (
          <div style={{ position: "absolute", display: "flex", alignItems: "flex-start", fontSize: 28, fontStyle: "italic", lineHeight: 1.25, color: BRUN, ...ZONE.message }}>
            {`« ${vignette(message)} »`}
          </div>
        )}
        {code && (
          <div style={{ position: "absolute", display: "flex", alignItems: "center", fontFamily: "Asap", fontSize: 20, fontWeight: 500, letterSpacing: "0.06em", color: BRUN, ...ZONE.code }}>
            {`Code : ${code}`}
          </div>
        )}
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        ...(f1 ? [{ name: "Cormorant", data: f1, weight: 500, style: "normal" as const }] : []),
        ...(f2 ? [{ name: "Cormorant", data: f2, weight: 500, style: "italic" as const }] : []),
        ...(f3 ? [{ name: "Asap", data: f3, weight: 500, style: "normal" as const }] : []),
      ] as any,
    },
  );
}

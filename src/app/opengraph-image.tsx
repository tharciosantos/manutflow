import { ImageResponse } from "next/og";

/**
 * AUD-13: imagem de compartilhamento gerada no build (sem arquivo binário novo
 * no repositório). 1200×630 é o tamanho recomendado para OG/Twitter.
 */
export const alt = "ManutFlow — gestão de manutenção, ativos e ordens de serviço";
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
          justifyContent: "center",
          padding: "72px",
          background: "#0A0A0A",
          color: "#FAFAFA",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            padding: "56px",
            borderRadius: 20,
            background: "#141414",
            border: "2px solid #27272A",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 16,
                background: "#FAFAFA",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 38,
                fontWeight: 800,
                color: "#0A0A0A",
              }}
            >
              MF
            </div>
            <div style={{ fontSize: 64, fontWeight: 700, color: "#FAFAFA" }}>ManutFlow</div>
          </div>
          <div style={{ marginTop: 36, fontSize: 36, color: "#E4E4E7", lineHeight: 1.3 }}>
            Gestão de manutenção, ativos e ordens de serviço
          </div>
          <div style={{ marginTop: 24, fontSize: 26, color: "#A1A1AA" }}>
            CMMS com SLAs dinâmicos e auditoria de eventos
          </div>
        </div>
      </div>
    ),
    size,
  );
}

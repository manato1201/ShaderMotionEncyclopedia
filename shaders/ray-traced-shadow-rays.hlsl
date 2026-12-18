// 細い格子でも崩れない硬い影(シャドウレイ)(HLSL / Shader Model 6.0)
// 着色点から光源へシャドウレイを飛ばし、格子・球の距離場で遮蔽を
// 直接調べる。影の縁は解像度に依存せず硬い。
// On = 1 が技法側、0 が比較側(遮蔽を調べず影が消える)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float LightAngle;  // 光源の向きの振れ (既定 0.6)
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 uv = In.uv;
    float ph = frac(Time / Loop);
  float3 ro = float3(0.0, 1.35, 4.6);
  float3 rd = normalize(float3((uv.x - 0.5) * 1.8, (uv.y - 0.5) * 1.1 - 0.18, -1.35));
  float3 lightPos = float3(sin(ph * TAU) * 2.2 * LightAngle, 3.2, 1.6);
  float tHit = 0.0;
  float hitKind = 0.0;
  for (int k = 0; k < 90; k++) {
    float3 q = ro + rd * tHit;
    float dGround = q.y;
    float dFigure = length(q - float3(0.85, 0.62, -0.7)) - 0.62;
    float3 barQ = float3(q.x - floor(q.x / 0.42 + 0.5) * 0.42, q.y - 1.05, q.z + 0.15);
    float dBarsV = length(max(abs(barQ) - float3(0.035, 1.05, 0.035), float3(0.0, 0.0, 0.0)));
    float3 barQ2 = float3(q.x, q.y - floor(q.y / 0.42 + 0.5) * 0.42, q.z + 0.15);
    float dBarsH = length(max(abs(barQ2) - float3(2.4, 0.035, 0.035), float3(0.0, 0.0, 0.0)));
    float dBars = min(dBarsV, dBarsH);
    float d = min(dGround, min(dFigure, dBars));
    if (d < 0.002) {
      hitKind = d == dGround ? 1.0 : (d == dFigure ? 2.0 : 3.0);
      break;
    }
    tHit += max(d * 0.85, 0.005);
    if (tHit > 14.0) break;
  }
  float3 col = lerp(float3(0.55, 0.68, 0.85), float3(0.82, 0.88, 0.95), uv.y);
  float value = 0.0;
  if (hitKind > 0.5) {
    float3 q = ro + rd * tHit;
    float3 nrm = float3(0.0, 1.0, 0.0);
    float3 base = float3(0.62, 0.60, 0.56);
    if (hitKind > 1.5 && hitKind < 2.5) { nrm = normalize(q - float3(0.85, 0.62, -0.7)); base = float3(0.80, 0.45, 0.35); }
    if (hitKind > 2.5) { nrm = float3(0.0, 0.0, 1.0); base = float3(0.25, 0.27, 0.32); }
    float3 toLight = lightPos - q;
    float lightDist = length(toLight);
    float3 ldir = toLight / lightDist;
    float shadow = 1.0;
    if (On > 0.5) {
      float ts = 0.03;
      for (int k = 0; k < 64; k++) {
        float3 sq = q + nrm * 0.01 + ldir * ts;
        float dFigure = length(sq - float3(0.85, 0.62, -0.7)) - 0.62;
        float3 barQ = float3(sq.x - floor(sq.x / 0.42 + 0.5) * 0.42, sq.y - 1.05, sq.z + 0.15);
        float dBarsV = length(max(abs(barQ) - float3(0.035, 1.05, 0.035), float3(0.0, 0.0, 0.0)));
        float3 barQ2 = float3(sq.x, sq.y - floor(sq.y / 0.42 + 0.5) * 0.42, sq.z + 0.15);
        float dBarsH = length(max(abs(barQ2) - float3(2.4, 0.035, 0.035), float3(0.0, 0.0, 0.0)));
        float d = min(dFigure, min(dBarsV, dBarsH));
        if (d < 0.002) { shadow = 0.0; break; }
        ts += max(d * 0.85, 0.006);
        if (ts > lightDist) break;
      }
    }
    float ndl = max(dot(nrm, ldir), 0.0);
    col = base * (0.22 + 0.95 * ndl * shadow);
    value = shadow;
  }
    return float4(col, 1.0);
}

// 隅に溜まる陰(HBAO)(HLSL / Shader Model 6.0)
// 各方向へ深度を辿って地平線角度を求め、遮蔽率を推定するHBAO。
// 手続き的な深度場(部屋の隅・棚・家具)に対して計算する。
// On = 1 が技法側、0 が比較側(隅まで一様に明るい)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Radius;  // 探索半径(UV) (既定 0.16)
    float Strength;  // 陰の強さ (既定 1)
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
  float d0 = 1.0;
  if (uv.x < 0.30) d0 = 0.55;
  if (uv.y > 0.68 && uv.x > 0.45) d0 = 0.62;
  float2 boxD = abs(uv - float2(0.72, 0.30)) - float2(0.16, 0.20);
  if (max(boxD.x, boxD.y) < 0.0) d0 = 0.45;
  float occ = 0.0;
  for (int dirI = 0; dirI < 8; dirI++) {
    float ang = float(dirI) / 8.0 * TAU + ph * 0.4;
    float2 dir = float2(cos(ang), sin(ang));
    float horizon = 0.0;
    for (int stepI = 1; stepI <= 6; stepI++) {
      float dist = Radius * float(stepI) / 6.0;
      float2 q = uv + dir * dist;
      float ds = 1.0;
      if (q.x < 0.30) ds = 0.55;
      if (q.y > 0.68 && q.x > 0.45) ds = 0.62;
      float2 bd = abs(q - float2(0.72, 0.30)) - float2(0.16, 0.20);
      if (max(bd.x, bd.y) < 0.0) ds = 0.45;
      float elev = atan2(max(d0 - ds, 0.0) * 1.4, dist);
      horizon = max(horizon, elev);
    }
    occ += sin(horizon);
  }
  occ /= 8.0;
  float ao = On > 0.5 ? clamp(1.0 - occ * 1.15 * Strength, 0.25, 1.0) : 1.0;
  float3 base = lerp(float3(0.72, 0.68, 0.62), float3(0.88, 0.85, 0.80), uv.y);
  if (d0 < 0.6) base *= 0.82;
  float edge = (1.0 - smoothstep(0.002, 0.006, abs(uv.x - 0.30))) + (1.0 - smoothstep(0.002, 0.006, abs(uv.y - 0.68))) * smoothstep(0.45, 0.47, uv.x);
  float3 col = base * ao;
  col *= 1.0 - clamp(edge, 0.0, 1.0) * 0.25;
  float value = 1.0 - ao;
    return float4(col, 1.0);
}

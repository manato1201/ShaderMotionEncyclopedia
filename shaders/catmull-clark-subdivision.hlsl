// 細分割曲面(Catmull-Clark)(HLSL / Shader Model 6.0)
// 立方体ケージにCatmull-Clark規則(面点・辺点・頂点更新)を1段階適用する。
// 頂点は (F+2R+(n-3)P)/n で更新され角が丸まる。
// On = 1 が技法側、0 が比較側(粗い制御ケージのまま)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Level;  // 細分割の段階(補間) (既定 1)
    float Count;  // 既定 26
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float morph = On > 0.5 ? (1.0 - abs(1.0 - 2.0 * ph)) * Level : 0.0;
  int idx = int(u * 25.999);
  float3 cage = float3(0.0, 0.0, 0.0);
  float3 subdiv = float3(0.0, 0.0, 0.0);
  float kind = 0.0;
  if (idx < 8) {
    float sx = (idx == 1 || idx == 3 || idx == 5 || idx == 7) ? 1.0 : -1.0;
    float sy = (idx >= 2 && idx <= 3) || idx >= 6 ? 1.0 : -1.0;
    float sz = idx >= 4 ? 1.0 : -1.0;
    cage = float3(sx, sy, sz) * 0.95;
    subdiv = cage * 0.72;
    kind = 0.0;
  } else if (idx < 20) {
    int e = idx - 8;
    float s1 = (e == 1 || e == 3 || e == 5 || e == 7 || e == 9 || e == 11) ? 0.95 : -0.95;
    float s2 = e - (e / 4) * 4 >= 2 ? 0.95 : -0.95;
    if (e < 4) cage = float3(0.0, s2, s1);
    else if (e < 8) cage = float3(s2, 0.0, s1);
    else cage = float3(s2, s1, 0.0);
    subdiv = cage * 0.86;
    kind = 0.5;
  } else {
    int f = idx - 20;
    if (f == 0) cage = float3(0.95, 0.0, 0.0);
    if (f == 1) cage = float3(-0.95, 0.0, 0.0);
    if (f == 2) cage = float3(0.0, 0.95, 0.0);
    if (f == 3) cage = float3(0.0, -0.95, 0.0);
    if (f == 4) cage = float3(0.0, 0.0, 0.95);
    if (f == 5) cage = float3(0.0, 0.0, -0.95);
    subdiv = cage * 0.95;
    kind = 1.0;
  }
  float rot = ph * TAU * 0.5;
  float3 pos = lerp(cage, subdiv, morph);
  float3 center = float3(pos.x * cos(rot) - pos.z * sin(rot), 1.15 + pos.y, pos.x * sin(rot) + pos.z * cos(rot));
  float shade = kind;
  float pscale = kind > 0.9 ? 1.5 : (kind > 0.4 ? 1.15 : 1.35);
  float3 col = kind > 0.9 ? float3(0.95, 0.65, 0.25) : (kind > 0.4 ? float3(0.35, 0.75, 0.55) : float3(0.30, 0.50, 0.90));
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}

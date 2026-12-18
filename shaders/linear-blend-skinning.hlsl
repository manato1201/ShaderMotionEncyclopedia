// 線形ブレンドスキニング(関節の皮膚)(HLSL / Shader Model 6.0)
// 頂点を2つの骨変換の重み付き平均 p=w·M1p+(1-w)·M2p で変形する。
// 重みは肘の前後で滑らかに遷移。off は重みが段差になる。
// On = 1 が技法側、0 が比較側(境目で折れて潰れる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float BlendWidth;  // 重み遷移の幅(m) (既定 0.55)
    float Count;  // 既定 64
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 col : COLOR0; };
VSOut VSMain(VSIn In)
{
    float i = float(In.inst);
    float u = i / max(Count - 1.0, 1.0);
    float ph = frac(Time / Loop);
  float bend = 0.25 + (1.0 - abs(1.0 - 2.0 * ph)) * 1.15;
  float x = -1.25 + u * 2.5;
  float ringAng = frac(u * 13.0) * TAU;
  float rad = 0.30 - abs(x) * 0.045;
  float py = cos(ringAng) * rad;
  float pz = sin(ringAng) * rad;
  float w = 0.0;
  if (On > 0.5) {
    float k = clamp((x + BlendWidth) / (2.0 * BlendWidth), 0.0, 1.0);
    w = k * k * (3.0 - 2.0 * k);
  } else {
    w = x > 0.0 ? 1.0 : 0.0;
  }
  float x2 = x * cos(bend) - py * sin(bend);
  float y2 = x * sin(bend) + py * cos(bend);
  float3 center = float3(x * (1.0 - w) + x2 * w, 1.15 + py * (1.0 - w) + y2 * w, pz);
  float shade = w;
  float pscale = 1.05;
  float3 col = lerp(float3(0.85, 0.64, 0.50), float3(0.92, 0.72, 0.58), w);
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(center + In.pos * pscale * 1.35, 1.0)));
    Out.col = col * (0.55 + 0.45 * shade);
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    return float4(In.col, 1.0);
}

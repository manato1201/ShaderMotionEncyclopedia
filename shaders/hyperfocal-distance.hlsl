// 過焦点距離(近景から遠景までピント)(HLSL / Shader Model 6.0)
// 錯乱円の大きさ |1/焦点距離-1/被写体距離| に比例するぼけ量を
// 近景・中景・遠景ごとに計算する。on は焦点を過焦点2.4mに置く。
// On = 1 が技法側、0 が比較側(手前か奥のどちらかがぼける)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Hyperfocal;  // 過焦点距離(m) (既定 2.4)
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
  float focus = On > 0.5 ? Hyperfocal : lerp(1.2, 9.0, 1.0 - abs(1.0 - 2.0 * ph));
  float cocNear = clamp(abs(1.0 / focus - 1.0 / 1.2) * 0.16, 0.0, 0.09);
  float cocMid = clamp(abs(1.0 / focus - 1.0 / 2.4) * 0.16, 0.0, 0.09);
  float cocFar = clamp(abs(1.0 / focus - 1.0 / 30.0) * 0.16, 0.0, 0.09);
  float3 col = lerp(float3(0.72, 0.82, 0.90), float3(0.45, 0.65, 0.88), uv.y);
  float ridge = 0.62 + 0.14 * sin(uv.x * 7.0 + 1.2) + 0.06 * sin(uv.x * 19.0);
  float mtn = (1.0 - smoothstep(ridge - cocFar, ridge + cocFar, uv.y));
  col = lerp(col, float3(0.38, 0.48, 0.60), mtn * 0.9);
  float snow = smoothstep(ridge - 0.10 + cocFar, ridge - 0.13 - cocFar, uv.y) * mtn;
  col = lerp(col, float3(0.95, 0.97, 0.99), snow * 0.85);
  float field = (1.0 - smoothstep(0.34 - cocMid, 0.34 + cocMid, uv.y));
  col = lerp(col, float3(0.36, 0.58, 0.34), field);
  float treeD = length(float2((uv.x - 0.68) * 1.6, uv.y - 0.44)) - 0.13;
  float tree = (1.0 - smoothstep(-cocMid, cocMid, treeD));
  col = lerp(col, float3(0.16, 0.38, 0.22), tree);
  float trunk = (1.0 - smoothstep(0.018 - cocMid, 0.018 + cocMid, abs(uv.x - 0.68))) * (1.0 - smoothstep(0.44, 0.46, uv.y)) * smoothstep(0.28, 0.30, uv.y);
  col = lerp(col, float3(0.36, 0.25, 0.16), trunk);
  float flower = 0.0;
  for (int k = 0; k < 7; k++) {
    float2 fc = float2(0.10 + float(k) * 0.13, 0.10 + 0.045 * sin(float(k) * 2.7));
    float fd = length(float2((uv.x - fc.x) * 1.6, uv.y - fc.y)) - 0.045;
    flower = max(flower, (1.0 - smoothstep(-cocNear, cocNear, fd)));
  }
  col = lerp(col, float3(0.92, 0.45, 0.55), flower);
  float cloudBand = exp(-pow((uv.x - frac(ph * 1.0 + 0.2) * 1.4 + 0.2) * 3.0, 2.0)) * smoothstep(0.55, 0.85, uv.y);
  col *= 1.0 - cloudBand * 0.18;
  float value = cocNear * 10.0 + cloudBand * 0.2;
    return float4(col, 1.0);
}

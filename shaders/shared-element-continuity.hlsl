// 共通要素遷移(写真カードがそのまま拡大)(HLSL / Shader Model 6.0)
// FLIP遷移:要素の矩形(位置・大きさ)を補間し、中身も一緒に拡大する。
// off はフェードアウトして別の場所にフェードインする。
// On = 1 が技法側、0 が比較側(消えて別の場所に現れる)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Duration;  // 遷移にかかる秒数 (既定 1.2)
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
  float tSec = ph * 4.0;
  float lt = tSec < 2.0 ? tSec : 4.0 - tSec;
  float k = clamp(lt / Duration, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  float2 fromC = float2(0.24, 0.34);
  float2 toC = float2(0.54, 0.58);
  float fromW = 0.30;
  float toW = 0.78;
  float2 center = lerp(fromC, toC, k);
  float w = lerp(fromW, toW, k);
  float alpha = 1.0;
  if (On < 0.5) {
    if (k < 0.5) { center = fromC; w = fromW; alpha = 1.0 - k * 2.0; }
    else { center = toC; w = toW; alpha = k * 2.0 - 1.0; }
  }
  float2 local = (uv - center) / float2(w, w * 0.72);
  float inRect = (1.0 - smoothstep(0.50, 0.52, abs(local.x))) * (1.0 - smoothstep(0.50, 0.52, abs(local.y)));
  float3 photo = lerp(float3(0.25, 0.55, 0.80), float3(0.65, 0.85, 0.95), local.y + 0.5);
  photo = lerp(photo, float3(0.30, 0.55, 0.35), (1.0 - smoothstep(-0.20, -0.05, local.y)));
  photo += float3(0.95, 0.75, 0.30) * (1.0 - smoothstep(0.12, 0.16, length(local - float2(0.28, 0.24))));
  float3 col = float3(0.12, 0.13, 0.18);
  float listCard = (1.0 - smoothstep(0.0, 0.02, abs(uv.x - 0.24) - 0.15)) * (1.0 - smoothstep(0.0, 0.02, abs(uv.y - 0.34) - 0.11));
  col = lerp(col, float3(0.22, 0.24, 0.30), listCard * 0.8);
  col = lerp(col, photo, inRect * alpha);
  float value = inRect * alpha;
    return float4(col, 1.0);
}

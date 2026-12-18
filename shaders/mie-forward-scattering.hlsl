// 雲の白さと太陽の暈(HLSL / Shader Model 6.0)
// Henyey-Greenstein位相関数(g=0.85)で前方散乱の暈を計算し、雲は
// 波長によらない白、空はレイリー的な青に分ける。off は等方散乱のみ。
// On = 1 が技法側、0 が比較側(青灰色の雲・暈なし)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float G;  // 前方散乱の強さg (既定 0.85)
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
  float2 p = float2(uv.x * 1.7, uv.y);
  float2 sun = float2(0.52, 0.78);
  float2 toSun = sun - p;
  float cosTheta = clamp(1.0 - length(toSun) * 0.85, -1.0, 1.0);
  float g = On > 0.5 ? G : 0.0;
  float denom = 1.0 + g * g - 2.0 * g * cosTheta;
  float phaseFn = (1.0 - g * g) / (12.5663706 * pow(max(denom, 0.0001), 1.5));
  float3 col = lerp(float3(0.62, 0.76, 0.90), float3(0.22, 0.45, 0.78), uv.y);
  col += float3(1.0, 0.88, 0.60) * clamp(phaseFn * 0.55, 0.0, 0.85);
  col += float3(1.0, 0.95, 0.80) * (1.0 - smoothstep(0.035, 0.055, length(toSun)));
  float cloud = 0.0;
  for (int k = 0; k < 5; k++) {
    float2 cc = float2(0.18 + float(k) * 0.34 + 0.05 * sin(ph * TAU + float(k) * 1.7), 0.34 + 0.13 * sin(float(k) * 2.3));
    float d = length(float2((p.x - cc.x) / 0.30, (p.y - cc.y) / 0.13));
    cloud = max(cloud, (1.0 - smoothstep(0.55, 1.0, d)));
  }
  float3 cloudCol = On > 0.5 ? float3(0.97, 0.98, 0.99) : float3(0.45, 0.53, 0.64);
  float shade = 0.82 + 0.18 * uv.y;
  col = lerp(col, cloudCol * shade, cloud * 0.92);
  float value = clamp(phaseFn * 0.4, 0.0, 1.0);
    return float4(col, 1.0);
}

// 皮膚の表面下散乱(SSS)(HLSL / Shader Model 6.0)
// 双極子近似の拡散プロファイルRd(r)で明暗境界をぼかし、薄い部分の
// 透過を加える。境界が赤くにじむのがSSSの芯。
// On = 1 が技法側、0 が比較側(境界のはっきりした陰影)。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float Scatter;  // 散乱距離(mm) (既定 2.4)
    float Wrap;  // ラップ量 (既定 0.55)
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
  float2 p = float2((uv.x - 0.42) * 1.55, uv.y - 0.52);
  float r2 = dot(p, p);
  float sphere = (1.0 - smoothstep(0.40, 0.42, sqrt(r2)));
  float3 nrm = float3(p.x / 0.42, p.y / 0.42, sqrt(max(1.0 - r2 / 0.1764, 0.0)));
  float lightAng = sin(ph * TAU) * 0.7;
  float3 lightDir = normalize(float3(sin(lightAng) - 0.55, 0.45, 0.75));
  float ndl = dot(nrm, lightDir);
  float wrapDiff = clamp((ndl + Wrap) / (1.0 + Wrap), 0.0, 1.0);
  float sigma = Scatter * 0.16;
  float profile = exp(-abs(ndl) / max(sigma, 0.01)) * 0.5;
  float diffuse = On > 0.5 ? wrapDiff : clamp(ndl, 0.0, 1.0);
  float3 skin = float3(0.92, 0.68, 0.55);
  float3 col = lerp(float3(0.10, 0.11, 0.16), float3(0.22, 0.24, 0.32), uv.y);
  float3 lit = skin * (0.16 + 0.95 * diffuse);
  lit += float3(0.75, 0.22, 0.14) * profile * On * 0.55;
  col = lerp(col, lit, sphere);
  float2 earP = float2((uv.x - 0.80) * 1.55, uv.y - 0.55);
  float ear = (1.0 - smoothstep(0.14, 0.16, length(float2(earP.x / 0.55, earP.y))));
  float transmit = On > 0.5 ? exp(-0.35 / max(sigma, 0.01)) : 0.0;
  float3 earCol = skin * (0.25 + 0.55 * clamp(ndl, 0.0, 1.0)) + float3(0.85, 0.25, 0.16) * transmit * 1.4;
  col = lerp(col, earCol, ear);
  float value = profile * On;
    return float4(col, 1.0);
}

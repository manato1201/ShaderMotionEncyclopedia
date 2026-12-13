// 横ずれのグリッチ登場(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算。エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float3   BaseColor;
    float    Amp;
    float3   AccentColor;
    float    Band;
    float3   LightDir;
    float    _pad0;
    float3   LightColor;
    float    _pad1;
    float3   SkyColor;
    float    _pad2;
    float3   GroundColor;
    float    _pad3;
};

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float3 posW : TEXCOORD1; float glitch : TEXCOORD2; };

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return frac(p.x * p.y);
}

VSOut VSMain(VSIn v)
{
    float band = clamp(floor((v.pos.y + 0.575) / Band), 0.0, 11.0);  // 上端の頂点も 12 本目に入れる
    float r = Hash21(float2(band, floor(Time * 8.0)));
    float shift = (r - 0.5) * 2.0 * Amp;
    if (r > 0.92) shift *= 2.2;
    float3 p = v.pos + float3(shift, 0.0, 0.0);
    VSOut o;
    float4 world = mul(World, float4(p, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    o.glitch = clamp(abs(shift) / max(Amp, 1e-4), 0.0, 1.0);
    return o;
}

float3 Shade(float3 normalW, float3 posW, float accentMix)
{
    float3 N = normalize(normalW);
    float3 V = normalize(CameraPos - posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), 48.0) * 0.25 * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 col = BaseColor * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return col + AccentColor * accentMix;
}

float4 PSMain(VSOut i) : SV_Target
{
    return float4(Shade(i.normalW, i.posW, i.glitch * 0.30), 1.0);
}

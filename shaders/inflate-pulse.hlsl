// 拍動する膨らみ(HLSL / Shader Model 6.0)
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
    float    On;
    float3   AccentColor;
    float    Amp;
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
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float3 posW : TEXCOORD1; float pulse : TEXCOORD2; };

VSOut VSMain(VSIn v)
{
    float pulse = 0.5 + 0.5 * sin(6.2831853 * Time / 2.0);
    float3 p = v.pos + v.normal * (Amp * On * pulse);
    VSOut o;
    float4 world = mul(World, float4(p, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    o.pulse = pulse * On;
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
    return float4(Shade(i.normalW, i.posW, i.pulse * 0.18), 1.0);
}

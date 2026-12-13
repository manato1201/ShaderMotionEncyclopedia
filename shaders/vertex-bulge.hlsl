// 膨らみの変形(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: 頂点を法線の向きへ距離の重みで押し出す。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    Time;
    float3   LightDir;
    float    On;
    float3   LightColor;
    float    _pad0;
    float3   SkyColor;
    float    _pad1;
    float3   GroundColor;
    float    _pad2;
    float    Amount;
    float    Sigma;
};

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; };
struct VSOut {
    float4 pos : SV_Position;
    float3 normalW : TEXCOORD0;
    float3 posW : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 p = v.pos;
    float3 n = v.normal;
    float ang = Time * 6.2831853 / 6.0;
    float3 center = normalize(float3(sin(ang) * 0.8, 0.45, cos(ang) * 0.8));
    float d = length(normalize(v.pos) - center);
    float wgt = exp(-d * d / (2.0 * Sigma * Sigma));
    p += n * (Amount * On * wgt);
    float4 world = mul(World, float4(p, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, n));
    o.posW = world.xyz;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    float3 albedo = float3(0.30, 0.62, 0.58);
    float spec = pow(saturate(dot(N, H)), 60.0) * 0.4 * ndl;
    float3 col = albedo * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
    return float4(col, 1.0);
}

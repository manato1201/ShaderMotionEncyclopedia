// Voxel化(ボクセル化)(HLSL / Shader Model 6.0)
// GLSL 版と同じ格子吸着を頂点シェーダーで書いた簡略版。Extra = 格子の間隔。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ObjParams : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CamPos;
    float TimeSec;
    float Amount;
    float EffectOn;
    float Extra;
    float _pad0;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};
struct VSOut
{
    float4 pos     : SV_Position;
    float3 posW    : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float2 uv      : TEXCOORD2;
};

float Hash31(float3 p)
{
    p = frac(p * 0.3183099 + float3(0.1, 0.17, 0.13));
    p *= 17.0;
    return frac(p.x * p.y * p.z * (p.x + p.y + p.z));
}

VSOut VSMain(VSIn i)
{
    VSOut o;
    float3 p = i.pos;
    if (EffectOn > 0.5)
    {
        float cell = max(Extra, 0.01);
        p = (floor(p / cell) + 0.5) * cell;
    }
    float4 w = mul(World, float4(p, 1.0));
    o.posW = w.xyz;
    o.normalW = normalize(mul((float3x3)World, i.normal));
    o.uv = i.uv;
    o.pos = mul(ViewProj, w);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 N = normalize(i.normalW);
    float3 lightDir = normalize(float3(-0.4, 0.75, 0.5));
    float ndl = max(dot(N, lightDir), 0.0);
    float cellHash = Hash31(floor(i.posW / max(Extra, 0.01)));
    float3 baseCol = float3(0.25, 0.5, 0.85) * lerp(1.0, 0.82 + cellHash * 0.36, EffectOn * clamp(Amount, 0.0, 1.0));
    float3 col = baseCol * (0.25 + 0.9 * ndl);
    return float4(col, 1.0);
}

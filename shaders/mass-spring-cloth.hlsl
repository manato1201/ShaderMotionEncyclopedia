// 質点とばねの布(波が伝わる)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 質点の奥行きは、行ごとに位相が遅れる波 z = A·(行の割合)·sin(kx − ωt − 遅れ·行)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Spacing;
    float Amp;
    float Lag;
};

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    uint id : SV_InstanceID;
};

struct VSOut
{
    float4 pos : SV_Position;
    float3 normal : TEXCOORD0;
    float frac : TEXCOORD1;
};

float3 CenterOf(float i, float t)
{
    float col = fmod(i, 9.0);
    float row = floor(i / 9.0);
    float x = (col - 4.0) * Spacing;
    float depth = row / 6.0;
    float w = 6.2831853 * 3.0 / Loop;
    float z = Amp * depth * sin(1.8 * x - Lag * row - w * t);
    float sag = 0.05 * depth * (1.0 - pow(x / (4.0 * Spacing), 2.0));
    return float3(x, 2.3 - row * Spacing - sag, z);
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float3 center = CenterOf(i, Time);
    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.frac = i / max(Count - 1.0, 1.0);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(0.25, 0.85, 0.78), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}

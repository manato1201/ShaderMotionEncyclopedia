// 浮力で浮く(喫水と揺れ)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 浮く物体は喫水を中心に減衰しながら揺れる。沈む割合は密度比で決まる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Draft;
    float Amp;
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
    float x = fmod(t, Loop);
    if (i < 0.5)
    {
        float tau = max(x - 0.4, 0.0);
        float w = 3.14159265;
        float depth = Draft - Amp * exp(-0.12 * w * tau) * cos(w * tau);
        float back = smoothstep(4.8, 5.8, x);
        depth = lerp(depth, Draft - Amp, back);
        return float3(0.0, 1.05 - depth + 0.25, 0.0);
    }
    float k = i - 1.0;
    return float3(-0.95 + k * 0.27, 1.05 + 0.02 * sin(3.14159265 * t + k), 0.45);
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

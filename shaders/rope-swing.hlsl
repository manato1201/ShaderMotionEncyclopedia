// ロープの揺れ(先が遅れる)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 区間ごとの角度 θ(s) = A·cos(ωt − 遅れ·s) を積み上げると、しなるロープになる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Physics : register(b0)
{
    float4x4 ViewProj;
    float Time; // 秒
    float Loop;
    float Count;
    float Length;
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
    float s = i / (Count - 1.0);
    float w = 6.2831853 / Loop;
    float2 p = float2(0.0, 0.0);
    float n = 24.0;
    float ds = Length * s / n;
    for (int k = 0; k < 24; k++)
    {
        float u = ((float)k + 0.5) / n * s;
        float theta = Amp * cos(w * t - Lag * u);
        p += ds * float2(sin(theta), -cos(theta));
    }
    return float3(p.x, 2.35 + p.y, 0.0);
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
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(1.0, 0.69, 0.34), i.frac);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}

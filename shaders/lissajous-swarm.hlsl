// リサージュの群れを頂点シェーダーで飛ばす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID から固定のハッシュで周波数の組(整数)と位相を選び、x・y・z を別々の sin で動かす。Loop 秒で元に戻る。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer LissajousSwarm : register(b0)
{
    float4x4 ViewProj;
    float3   Center;
    float    Time;      // 秒
    float3   Amp;       // 各軸の振れ幅
    float    Loop;      // 元に戻るまでの秒数
    float    Seed;
    float3   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  hue    : TEXCOORD1;
};

float Hash(float i, float s)
{
    return frac(sin(i * 91.3458 + s * 47.853) * 43758.5453);
}

VSOut VSMain(VSIn v)
{
    float id = (float)v.id;
    float3 f = float3(1.0 + floor(Hash(id, Seed) * 3.0),
                      2.0 + floor(Hash(id, Seed + 1.0) * 3.0),
                      1.0 + floor(Hash(id, Seed + 2.0) * 2.0));
    float3 ph = 6.2831853 * float3(Hash(id, Seed + 3.0), Hash(id, Seed + 4.0), Hash(id, Seed + 5.0));
    float w = 6.2831853 / Loop;
    float3 p = Center + Amp * sin(f * w * Time + ph);

    VSOut o;
    o.pos = mul(ViewProj, float4(p + v.pos, 1.0));
    o.normal = v.normal;
    o.hue = Hash(id, Seed + 6.0);
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(0.6, 0.55, 1.0), step(0.8, i.hue));
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}

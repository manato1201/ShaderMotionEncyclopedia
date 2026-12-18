// 降る灰(HLSL / Shader Model 6.0)
// 灰の落下と横揺れを頂点シェーダーで再現する。SV_InstanceID から灰の種を作り、
// 落下回数は整数なので頭と尻で位置が一致する。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(8)
    float    EffectOn;  // 1 = 灰あり / 0 = 焼け跡だけ(比較用)
    float    Height;    // 落ち始めの高さ(3.4)
};

static const float TAU = 6.28318530718;

float Hash1(float i, float seed)
{
    return frac(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float i = float(v.id);
    float ph = frac(Time / Loop);
    float falls = Hash1(i, 109.0) > 0.5 ? 2.0 : 1.0;
    float fall = frac(Hash1(i, 107.0) + ph * falls);
    float sway = Hash1(i, 127.0) * TAU;
    float3 center = float3(
        -3.2 + Hash1(i, 101.0) * 6.4 + sin(ph * TAU * 2.0 + sway) * 0.18 + fall * 0.35,
        Height * (1.0 - fall) + 0.03,
        -2.4 + Hash1(i, 103.0) * 3.6 + cos(ph * TAU * 3.0 + sway) * 0.1);
    center = lerp(float3(0.0, -1.0, 0.0), center, EffectOn);
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.6, 0.6, 0.4));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = float3(0.62, 0.60, 0.57);
    return float4(base * (0.3 + 0.8 * ndl), 1.0);
}

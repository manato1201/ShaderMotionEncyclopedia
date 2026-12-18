// マイクロインタラクション(HLSL / Shader Model 6.0)
// いいねボタンから弾ける粒子の位置を頂点シェーダーで求める。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;       // 秒
    float    Loop;       // ループ秒数(4)
    float    EffectOn;   // 1 = 反応あり / 0 = 色だけ(比較用)
    float    BurstSpeed; // 粒子の速さの倍率(1)
};

static const float TAU = 6.28318530718;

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
    float lt = frac(Time / Loop) * Loop;
    float age = -1.0;
    if (lt >= 0.6) age = lt - 0.6;
    if (lt >= 2.2) age = lt - 2.2;
    float ang = i / 18.0 * TAU + fmod(i, 2.0) * 0.17;
    float speed = (0.85 + fmod(i, 3.0) * 0.22) * BurstSpeed;
    float d = speed * age * (1.0 - age * 0.55);
    float3 center = float3(cos(ang) * d, 1.0 + sin(ang) * d - 0.35 * age * age, 0.0);
    float alive = step(0.0, age) * step(age, 0.7) * EffectOn;
    center = lerp(float3(0.0, 1.0, 0.0), center, alive);
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = float3(0.95, 0.30, 0.42);
    return float4(base * (0.45 + 0.8 * ndl), 1.0);
}

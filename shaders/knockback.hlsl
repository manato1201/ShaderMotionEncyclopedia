// ノックバック(HLSL / Shader Model 6.0)
// 足元の土煙の粒子を頂点シェーダーで置く。後退距離は指数減衰で GLSL 版と同じ関数。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(4)
    float    EffectOn;  // 1 = 吹き飛ぶ / 0 = 踏みとどまる(比較用)
    float    Distance;  // 吹き飛び距離(1.6)
};

float Hash1(float i, float seed)
{
    return frac(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

float Displacement(float lt, float on)
{
    if (on < 0.5 || lt < 1.0) return 0.0;
    if (lt < 2.6) return Distance * (1.0 - exp(-3.0 * (lt - 1.0)));
    float u = (lt - 2.6) / 1.4;
    float peak = Distance * (1.0 - exp(-4.8));
    return peak * (1.0 - smoothstep(0.0, 1.0, u));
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
    float lt = frac(Time / Loop) * Loop;
    float disp = Displacement(lt, EffectOn);
    float vel = (Displacement(lt + 0.01, EffectOn) - Displacement(lt - 0.01, EffectOn)) / 0.02;
    float slide = saturate(abs(vel) / 2.5);
    float age = frac(Hash1(i, 3.0) + lt * 1.4);
    float3 center = float3(0.15 + disp - age * 0.7 + (Hash1(i, 5.0) - 0.5) * 0.4,
                           0.12 + age * 0.3,
                           (Hash1(i, 7.0) - 0.5) * 0.55);
    center.y -= (1.0 - slide) * 1.0;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = float3(0.72, 0.62, 0.48);
    return float4(base * (0.35 + 0.8 * ndl), 1.0);
}

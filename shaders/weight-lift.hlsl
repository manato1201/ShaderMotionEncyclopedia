// 重さの表現を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// ワールド座標の x が負の箱を重い方、正の箱を軽い方として、同じ高さ Lift まで持ち上げる。
// 重い方は持ち上げ前に 12% 沈み、1.2s から 1.8s の smootherstep で遅く上がって 3.0s に到達する。
// 軽い方は 3% だけ沈み、0.8s から 0.8s の easeOutCubic で素早く上がって 1.6s に到達する。
// OnFlag が 0 のときは、どちらも 0.6s から 1.6s の smoothstep で同じ動きになる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer WeightLift : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;     // 秒
    float    Loop;     // ループの長さ(秒)
    float    Lift;     // 持ち上げ高さ
    float    OnFlag;   // 1 で重さの演技、0 で同じ動き
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  heavy   : TEXCOORD1;
};

float Seg(float t, float a, float b)
{
    return saturate((t - a) / (b - a));
}
float Smooth01(float u) { return u * u * (3.0 - 2.0 * u); }
float Smoother01(float u) { return u * u * u * (u * (u * 6.0 - 15.0) + 10.0); }
float EaseOutCubic(float u) { return 1.0 - pow(1.0 - u, 3.0); }
float EaseInCubic(float u) { return u * u * u; }
float SinkPulse(float t, float a, float b, float c)
{
    return Smooth01(Seg(t, a, b)) - Smooth01(Seg(t, b, c));
}

// 戻り値は (持ち上げ量, 縦の縮み率)
float2 LiftState(float t, float heavy)
{
    if (OnFlag < 0.5)
    {
        float y = Lift * (Smooth01(Seg(t, 0.6, 2.2)) - Smooth01(Seg(t, 3.6, 5.2)));
        return float2(y, 1.0);
    }
    if (heavy > 0.5)
    {
        float y = Lift * (Smoother01(Seg(t, 1.2, 3.0)) - Smoother01(Seg(t, 3.6, 5.2)));
        float squash = 1.0 - 0.12 * SinkPulse(t, 0.6, 1.2, 1.9)
                           - 0.08 * SinkPulse(t, 5.2, 5.45, 6.0);
        return float2(y, squash);
    }
    float y = Lift * (EaseOutCubic(Seg(t, 0.8, 1.6)) - EaseInCubic(Seg(t, 3.6, 4.2)));
    float squash = 1.0 - 0.03 * SinkPulse(t, 0.6, 0.8, 1.1)
                       - 0.06 * SinkPulse(t, 4.2, 4.35, 4.8);
    return float2(y, squash);
}

VSOut VSMain(VSIn v)
{
    float4 world = mul(World, float4(v.pos, 1.0));
    float heavy = world.x < 0.0 ? 1.0 : 0.0;
    float2 state = LiftState(fmod(Time, Loop), heavy);
    world.y = world.y * state.y + state.x;   // 底(y=0)を基準に縮めてから持ち上げる

    VSOut o;
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.heavy = heavy;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(1.0, 0.69, 0.34), float3(0.16, 0.18, 0.20), i.heavy);
    float3 col = base * (0.25 + 0.75 * ndl);
    return float4(col, 1.0);
}

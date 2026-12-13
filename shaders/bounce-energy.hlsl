// 弾むたびに低くなる球を頂点シェーダーで動かす(HLSL / Shader Model 6.0)
// 反発係数 e で跳ね返る速さが e 倍になるので、最高点は e の2乗倍ずつ下がる。
// for ループで飛行時間を積算し、今が何回目の弾みの中かを決めて放物線の高さを求める。
// 弾み終わって静止したあと、5.2秒からループの終わりまで元の高さへ持ち上げて循環させる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer BounceEnergy : register(b0)
{
    float4x4 ViewProj;
    float    Time;        // 秒
    float    Loop;        // ループ秒数
    float    Restitution; // 反発係数
    float    Height0;     // 初めの高さ
    float    Gravity;     // 重力加速度
    float    Radius;      // 球の半径
    float    LiftStart;   // 持ち上げを始める時刻(秒)
};

struct VSIn
{
    float3 pos    : POSITION;   // 球(中心が原点)
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos    : SV_Position;
    float3 normal : TEXCOORD0;
    float  h      : TEXCOORD1;
};

// 球の下端と床の間の高さ
float BounceHeight(float t)
{
    float x = fmod(t, Loop);
    if (x < 0.0) x += Loop;
    if (x >= LiftStart)
    {
        // 静止した球を元の高さへ持ち上げる(smoothstep で両端とも速度0)
        float u = (x - LiftStart) / (Loop - LiftStart);
        return Height0 * u * u * (3.0 - 2.0 * u);
    }
    float fallTime = sqrt(2.0 * Height0 / Gravity);
    if (x < fallTime)
    {
        return Height0 - 0.5 * Gravity * x * x;  // 最初の自由落下
    }
    float elapsed = fallTime;
    float apex = Height0;
    for (int k = 1; k <= 16; k++)
    {
        apex *= Restitution * Restitution;  // 最高点は毎回 e の2乗倍
        float flight = 2.0 * sqrt(2.0 * apex / Gravity);
        if (x < elapsed + flight)
        {
            float tau = x - elapsed;
            float v = sqrt(2.0 * Gravity * apex);  // 跳ね上がりの速さ
            return v * tau - 0.5 * Gravity * tau * tau;
        }
        elapsed += flight;
    }
    return 0.0;  // 弾み終わって静止
}

VSOut VSMain(VSIn v)
{
    float h = BounceHeight(Time);
    float3 center = float3(0.0, Radius + h, 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.h = h / Height0;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.85, 0.32, 0.27), float3(1.0, 0.62, 0.42), i.h);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}

// 弾んで止まる動きを頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// 時刻 τ が何回目の弾みの区間かを、空中の時間 2·t0·e^n を順に引いて決め、その区間の放物線で高さを出す。
// SV_InstanceID ごとに反発係数 e を変えて並べる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer BounceDecay : register(b0)
{
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    Height;        // 落とす高さ h0
    float    Gravity;       // 重力加速度
    float    Spacing;       // 並べる間隔
    float    Radius;        // 球の半径
    float2   _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos         : SV_Position;
    float3 normal      : TEXCOORD0;
    float  restitution : TEXCOORD1;
};

float BounceAt(float tau, float e)
{
    if (tau <= 0.0) return Height;
    float t0 = sqrt(2.0 * Height / Gravity);
    if (tau < t0) return Height - 0.5 * Gravity * tau * tau;
    float rest = tau - t0;
    float en = 1.0;
    [loop]
    for (int n = 1; n <= 40; n++)
    {
        en *= e;
        float air = 2.0 * t0 * en;
        if (air < 1e-3) break;
        if (rest < air)
        {
            float v = Gravity * t0 * en;
            return v * rest - 0.5 * Gravity * rest * rest;
        }
        rest -= air;
    }
    return 0.0;
}

VSOut VSMain(VSIn v)
{
    float i = (float)v.id;
    float e = i < 0.5 ? 0.4 : (i < 1.5 ? 0.6 : (i < 2.5 ? 0.75 : 0.9));
    float x = fmod(Time, Loop);
    float y = BounceAt(x - 0.3, e);
    float back = smoothstep(Loop - 1.0, Loop - 0.2, x);
    y = lerp(y, Height, back);
    float3 center = float3((i - 1.5) * Spacing, Radius + y, 0.0);

    VSOut o;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normal = v.normal;
    o.restitution = e;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(1.0, 0.69, 0.34), (i.restitution - 0.4) / 0.5);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}

// 遅れてついてくる(フォロースルー)を頂点シェーダーで動かす(HLSL / Shader Model 6.0・インスタンス描画)
// SV_InstanceID 番目の継ぎ目の位置を、根元から節の角度を足し合わせて求める。角度は減衰ばねの段階応答(解析解)の和。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer FollowThrough : register(b0)
{
    float4x4 ViewProj;
    float3   Pivot;        // 支点
    float    Time;         // 秒
    float2   MoveA;        // (時刻, 変化量・度)
    float2   MoveB;
    float    Loop;
    float    Start;        // 始まりの角度(度)
    float    RodLength;
    float    LinkLength;
    float    Freq;         // 根元のばねの振動数(Hz)
    float    FreqDrop;     // 節ごとに振動数を下げる割合
    float    DampDrop;     // 節ごとに減衰比を下げる量
    float    Delay;        // 節 1 つぶんの遅れ(秒)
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
    float  index  : TEXCOORD1;
};

float Spring(float t, float freq, float damping)
{
    if (t <= 0.0) return 0.0;
    float w = 6.2831853 * freq;
    if (damping >= 0.999) return 1.0 - (1.0 + w * t) * exp(-w * t);
    float wd = w * sqrt(1.0 - damping * damping);
    float e = exp(-damping * w * t);
    return 1.0 - e * (cos(wd * t) + damping * w / wd * sin(wd * t));
}

float Response(float2 move, float t, float f, float z, float lag)
{
    return move.y * (Spring(t - move.x - lag, f, z) + Spring(t + Loop - move.x - lag, f, z));
}

float LinkAngle(float k, float t)
{
    float f = Freq * (1.0 - FreqDrop * k);
    float z = 1.0 - DampDrop * k;
    float lag = k * Delay;
    return radians(Start + Response(MoveA, t, f, z, lag) + Response(MoveB, t, f, z, lag));
}

VSOut VSMain(VSIn v)
{
    float2 p = float2(0, 0);
    for (uint k = 0; k <= v.id; k++)
    {
        float a = LinkAngle((float)k, Time);
        float len = k == 0 ? RodLength : LinkLength;
        p += float2(-sin(a), cos(a)) * len;
    }
    VSOut o;
    o.pos = mul(ViewProj, float4(Pivot + float3(p, 0.0) + v.pos, 1.0));
    o.normal = v.normal;
    o.index = v.id / 5.0;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = saturate(dot(normalize(i.normal), L));
    float3 baseCol = lerp(float3(0.89, 0.87, 0.84), float3(1.0, 0.69, 0.34), i.index);
    return float4(baseCol * (0.2 + 0.8 * ndl), 1.0);
}

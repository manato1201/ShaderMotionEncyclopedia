// ダッシュ(HLSL / Shader Model 6.0)
// 速度線の粒子を頂点シェーダーで流す。速度カーブは GLSL 版と同じ区分関数。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(4)
    float    EffectOn;  // 1 = ダッシュ / 0 = ジョグ(比較用)
    float    TopSpeed;  // 最高速度(9.0)
};

float Hash1(float i, float seed)
{
    return frac(sin(i * 127.1 + seed * 311.7) * 43758.5453);
}

float DashSpeed(float lt, float on)
{
    if (on < 0.5) return 3.0;
    if (lt < 0.6) return 0.4 * (1.0 - lt / 0.6);
    if (lt < 1.2) return TopSpeed * smoothstep(0.6, 1.2, lt);
    if (lt < 3.0) return TopSpeed - (lt - 1.2) * 0.55;
    float u = lt - 3.0;
    return (TopSpeed - 0.99) * (1.0 - smoothstep(0.0, 1.0, u)) + 0.4 * smoothstep(0.0, 1.0, u);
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
    float  speed   : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float i = float(v.id);
    float lt = frac(Time / Loop) * Loop;
    float speed = DashSpeed(lt, EffectOn);
    float flow = frac(Hash1(i, 3.0) + Time * speed * 0.14);
    float3 center = float3(2.6 - flow * 5.6,
                           0.25 + Hash1(i, 5.0) * 1.7,
                           -0.9 + Hash1(i, 7.0) * 1.8);
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    o.speed = speed;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(float3(0.6, 0.65, 0.7), float3(1.0, 0.85, 0.6),
                       saturate((i.speed - 3.0) / 6.0));
    return float4(base * (0.4 + 0.8 * ndl), 1.0);
}

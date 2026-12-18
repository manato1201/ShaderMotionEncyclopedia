// カメラの遅延追従(HLSL / Shader Model 6.0)
// 背景の柱を頂点シェーダーで置き、カメラの遅れぶん見かけの位置をずらす。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(8)
    float    EffectOn;  // 1 = 遅延追従 / 0 = 剛体の追従(比較用)
    float    LagPhase;  // 位相の遅れ(0.55)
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
    float  lag     : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float i = float(v.id);
    float a = frac(Time / Loop) * TAU;
    float subjectX = sin(a) * 2.6;
    float cameraX = EffectOn > 0.5 ? sin(a - LagPhase) * 2.6 * 0.82 : subjectX;
    float col = fmod(i, 9.0);
    float row = floor(i / 9.0);
    float3 center = float3(-6.0 + col * 1.5 - cameraX,
                           0.6 + row * 1.8,
                           -2.6 - row * 1.2);
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    o.lag = subjectX - cameraX;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(float3(0.55, 0.58, 0.62), float3(1.0, 0.7, 0.4), saturate(abs(i.lag)));
    return float4(base * (0.35 + 0.85 * ndl), 1.0);
}

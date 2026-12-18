// アニメーションレイヤー(HLSL / Shader Model 6.0)
// 関節 12 個の位置を頂点シェーダーで求める。重みの混ぜ方は GLSL 版と同じ。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(6)
    float    EffectOn;  // 1 = 上半身レイヤーあり / 0 = 歩行だけ(比較用)
    float    Weight;    // レイヤーの重みの倍率(1)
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
    float  weight  : TEXCOORD1;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float i = float(v.id);
    float lt = frac(Time / Loop) * Loop;
    float w = EffectOn * Weight * smoothstep(0.8, 1.6, lt) * (1.0 - smoothstep(4.4, 5.2, lt));
    float a = frac(Time / Loop) * TAU * 6.0;
    float sL = sin(a);
    float sR = sin(a + 3.14159265);
    float wave = sin(frac(Time / Loop) * TAU * 12.0);
    float3 center = float3(0.0, 1.0, 0.0);
    if (i < 0.5) center = float3(0.0, 0.98 + abs(cos(a)) * 0.045, 0.0);
    else if (i < 1.5) center = float3(0.0, 1.38, 0.0);
    else if (i < 2.5) center = float3(w * 0.08, 1.72, 0.0);
    else if (i < 3.5) center = float3(-0.3, 1.48, 0.0);
    else if (i < 4.5) center = float3(-0.32, 1.16, -0.55 * sR * (1.0 - w * 0.4) * 0.32);
    else if (i < 5.5) center = float3(-0.34, 0.88, -0.55 * sR * (1.0 - w * 0.4) * 0.6);
    else if (i < 6.5) center = float3(0.3, 1.48, 0.0);
    else if (i < 7.5) center = lerp(float3(0.32, 1.16, -0.55 * sL * 0.32), float3(0.52, 1.78, 0.0), w);
    else if (i < 8.5) center = lerp(float3(0.34, 0.88, -0.55 * sL * 0.6),
                                    float3(0.52 + wave * 0.16, 2.06, 0.0), w);
    else if (i < 9.5) center = float3(-0.14, 0.52, -0.58 * sL * 0.45);
    else if (i < 10.5) center = float3(-0.14, 0.06, -0.58 * sL * 0.85);
    else center = float3(0.14, 0.06, -0.58 * sR * 0.85);
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    o.weight = w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(float3(0.45, 0.65, 0.85), float3(1.0, 0.72, 0.4), i.weight);
    return float4(base * (0.35 + 0.85 * ndl), 1.0);
}

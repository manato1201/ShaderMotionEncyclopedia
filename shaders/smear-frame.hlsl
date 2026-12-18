// スミアフレーム(HLSL / Shader Model 6.0)
// スミアの扇の上の点を頂点シェーダーで置く。剣の角度カーブは GLSL 版と同じ。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;        // 秒
    float    Loop;        // ループ秒数(4)
    float    EffectOn;    // 1 = スミアあり / 0 = 通常の振り(比較用)
    float    SmearAmount; // スミアの濃さの倍率(1)
};

static const float DEG = 0.01745329252;

float SwingAngle(float lt2)
{
    if (lt2 < 0.7) return 150.0 + 12.0 * smoothstep(0.0, 0.7, lt2);
    if (lt2 < 0.88)
    {
        float u = (lt2 - 0.7) / 0.18;
        return 162.0 + (-202.0) * (u * u * (3.0 - 2.0 * u));
    }
    if (lt2 < 1.3) return -40.0 + 6.0 * smoothstep(0.88, 1.3, lt2);
    float u = (lt2 - 1.3) / 0.7;
    return -34.0 + 184.0 * smoothstep(0.0, 1.0, u);
}

float BladeAngle(float t, float loop)
{
    float lt = frac(t / loop) * loop;
    return SwingAngle(fmod(lt, 2.0));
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
    float eps = 0.008;
    float angVel = (BladeAngle(Time + eps, Loop) - BladeAngle(Time - eps, Loop)) / (2.0 * eps);
    float angle = BladeAngle(Time, Loop);
    float back = BladeAngle(Time - 0.09, Loop);
    float fromDeg = max(angle, back);
    float toDeg = min(angle, back);
    float ai = fmod(i, 8.0) / 7.0;
    float ri = floor(i / 8.0) / 3.0;
    float a = lerp(fromDeg, toDeg, ai) * DEG;
    float r = lerp(0.25, 1.42, ri);
    float3 center = float3(-0.35 + cos(a) * r, 1.62 + sin(a) * r, -0.3);
    float opacity = EffectOn * SmearAmount * saturate(abs(angVel) / 1600.0) * 0.55;
    center.z -= (1.0 - step(0.01, opacity)) * 2.0;
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = float3(0.65, 0.85, 1.0);
    return float4(base * (0.4 + 0.8 * ndl), 1.0);
}

// 水しぶき(HLSL / Shader Model 6.0)
// 水滴の弾道を頂点シェーダーで再現する。SV_InstanceID から水滴の種を作り、
// 着水時刻からの経過だけで位置を決める。GLSL 版と同じ計算。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;      // 秒
    float    Loop;      // ループ秒数(4)
    float    EffectOn;  // 1 = 水しぶきあり / 0 = 静かな水面(比較用)
    float    Gravity;   // 9.8
};

static const float TAU = 6.28318530718;

float Hash1(float i, float seed)
{
    return frac(sin(i * 127.1 + seed * 311.7) * 43758.5453);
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
    float ang = Hash1(i, 31.0) * TAU;
    float spread = 0.25 + Hash1(i, 37.0) * 0.75;
    float speed = 1.2 + (1.0 - spread) * 1.4 + Hash1(i, 41.0) * 0.4;
    float tilt = 0.35 + spread * 0.75;
    float3 vel = float3(cos(ang) * sin(tilt) * speed,
                        cos(tilt) * speed * 1.35,
                        sin(ang) * sin(tilt) * speed);
    float age = lt - 0.7 - Hash1(i, 47.0) * 0.12;
    float3 center = float3(vel.x * age,
                           0.35 + vel.y * age - 0.5 * Gravity * age * age,
                           vel.z * age);
    float alive = step(0.0, age) * step(0.35, center.y) * EffectOn;
    center = lerp(float3(0.0, -1.0, 0.0), center, alive);
    o.pos = mul(ViewProj, float4(center + v.pos, 1.0));
    o.normalW = v.normal;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.4, 0.8, 0.5));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = float3(0.55, 0.82, 0.90);
    return float4(base * (0.35 + 0.85 * ndl), 1.0);
}

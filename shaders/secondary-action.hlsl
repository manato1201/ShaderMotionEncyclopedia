// セカンダリアクションを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算: SV_InstanceID の 12 点。節ごとに位相を遅らせる。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    Loop;
    float2   _pad;
};

static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; uint inst : SV_InstanceID; };
struct VSOut { float4 pos : SV_Position; float3 normalW : TEXCOORD0; float kind : TEXCOORD1; };

VSOut VSMain(VSIn v)
{
    VSOut o;
    float phase = fmod(Time, Loop) / Loop * TAU;
    float a = phase * 2.0;
    float jump = 0.42 * (0.5 - 0.5 * cos(a));
    float3 head = float3(0.0, 1.62 + jump, 0.0);
    float3 pts[12];
    pts[0] = head;
    pts[1] = float3(0.0, 0.92 + jump, 0.0);
    float raise = 0.5 - 0.5 * cos(a);
    pts[2] = float3(0.25, 1.15 + jump + raise * 0.75, 0.34);
    pts[3] = float3(0.25, 1.15 + jump + raise * 0.75, -0.34);
    float3 p = head + float3(-0.10, 0.10, 0.0);
    for (int i = 0; i < 5; i++)
    {
        float fi = float(i);
        float swing = sin(a - 0.55 * (fi + 1.0)) * (0.16 + 0.10 * fi);
        float ang = -0.55 + swing - jump * 0.35;
        p += float3(-cos(ang) * 0.13, sin(ang) * 0.13 - 0.13 * 0.55, 0.0);
        pts[4 + i] = p;
    }
    p = float3(-0.06, 1.46 + jump, 0.10);
    for (int iLp = 0; iLp < 4; iLp++)
    {
        float fi = float(iLp + 2);
        float swing = sin(a - 0.75 * (fi + 1.0) + 0.6) * (0.22 + 0.13 * fi);
        p += float3(-cos(swing) * 0.15, sin(swing) * 0.15 - 0.15 * 0.30, 0.012);
        if (iLp >= 1) pts[8 + iLp] = p;
    }
    o.pos = mul(ViewProj, float4(pts[min(v.inst, 11u)] + v.pos, 1.0));
    o.normalW = v.normal;
    o.kind = float(v.inst) / 11.0;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 base = lerp(float3(0.95, 0.75, 0.55), float3(0.85, 0.25, 0.30), i.kind);
    return float4(base * (0.25 + 0.85 * ndl), 1.0);
}

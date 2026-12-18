// 投げてキャッチ(HLSL / Shader Model 6.0)
// 二人がボールを投げ合う。off はボールが地面を転がって往復する。
// On = 0 が比較の off。時刻はループで割った余りで使うので、頭と尻が一致する。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CamPos;
    float    Time;
    float    Loop;
    float    On;
    float    Intensity;
    float    FogNear;
    float    FogFar;
    float3   ColorA;
    float    _pad0;
    float3   ColorB;
    float    _pad1;
    float3   LightDir;
    float    _pad2;
    float3   LightColor;
    float    _pad3;
    float3   SkyColor;
    float    _pad4;
    float3   GroundColor;
    float    _pad5;
    float3   FogColor;
    float    _pad6;
};
static const float TAU = 6.28318530718;
struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut {
    float4 pos : SV_Position;
    float2 uv : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 worldPos : TEXCOORD2;
    float depth : TEXCOORD3;
    float shade : TEXCOORD4;
};

float3 MotionOffset(float t, float on)
{
    float x = -1.6; float y = 1.25;
    for (int i = 0; i < 2; i++)
    {
        float start = i == 0 ? 0.4 : 2.4;
        float from = i == 0 ? -1.6 : 1.6;
        float to = -from;
        float u = (t - start) / 0.9;
        if (u >= 0.0 && u <= 1.0)
        {
            x = lerp(from, to, u);
            y = on > 0.5 ? 1.25 + 1.05 * 4.0 * u * (1.0 - u) : 0.16;
        }
    }
    if (t >= 1.3 && t < 2.4) { x = 1.6; y = on > 0.5 ? 1.25 : 0.16; }
    if (t >= 3.3) { x = -1.6; y = on > 0.5 ? 1.25 : 0.16; }
    return float3(x, y, 0.0);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float t = fmod(Time, Loop);
    float3 offset = MotionOffset(t, On) * Intensity;
    float4 world = mul(World, float4(v.pos + offset, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.worldPos = world.xyz;
    o.depth = clip.w;
    o.shade = clamp(0.35 + length(offset) * 0.35, 0.0, 1.0);
    return o;
}
float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(ColorA, ColorB, i.shade * 0.55);
    return float4(base * (0.22 + 0.85 * ndl), 1.0);
}

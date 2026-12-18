// タイムストップ(HLSL / Shader Model 6.0)
// 落ちる球と羽根が空中で止まり、色が冷たく沈んでから再開する。off は落ち続ける。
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

float Smooth01(float x) { float t = saturate(x); return t * t * (3.0 - 2.0 * t); }
float3 MotionOffset(float t, float on)
{
    float y;
    if (on > 0.5)
    {
        if (t < 1.2) { float u = t / 1.2; y = 2.9 - 1.2 * u * u; }
        else if (t < 3.4) y = 1.7;
        else if (t < 4.8)
        {
            float u = (t - 3.4) / 1.4;
            if (u < 0.55) { float v = u / 0.55; y = 1.7 - 1.35 * v * v; }
            else { float v = (u - 0.55) / 0.45; y = 0.35 + abs(sin(v * 3.14159265 * 2.0)) * 0.35 * (1.0 - v); }
        }
        else y = 0.35 + 2.55 * Smooth01((t - 4.8) / 1.2);
    }
    else
    {
        if (t < 1.7) { float u = t / 1.7; y = 2.9 - 2.55 * u * u; }
        else if (t < 4.8) { float u = (t - 1.7) / 3.1; y = 0.35 + abs(sin(u * 3.14159265 * 3.0)) * 0.45 * (1.0 - u); }
        else y = 0.35 + 2.55 * Smooth01((t - 4.8) / 1.2);
    }
    float cold = (on > 0.5 && t >= 1.2 && t < 3.4) ? 1.0 : 0.0;
    return float3(0.0, y, cold);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float t = fmod(Time, Loop);
    float3 offset = MotionOffset(t, On) * Intensity;
    float4 world = mul(World, float4(v.pos + float3(0.0, (offset.y - 1.7) * 0.55, 0.0), 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.worldPos = world.xyz;
    o.depth = clip.w;
    o.shade = clamp(0.35 + offset.y * 0.15 + offset.z * 0.2, 0.0, 1.0);
    return o;
}
float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = max(dot(normalize(i.normalW), L), 0.0);
    float3 base = lerp(ColorA, ColorB, i.shade * 0.55);
    return float4(base * (0.22 + 0.85 * ndl), 1.0);
}

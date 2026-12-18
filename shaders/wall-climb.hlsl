// 壁登り(HLSL / Shader Model 6.0)
// レンガ壁の出っ張りを手足交互に掛けて登り、降りてくる。off は滑り落ちる。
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
    float height;
    if (on > 0.5)
    {
        float u = t < 3.0 ? t / 3.0 : (t - 3.0) / 3.0;
        height = 1.6 * (t < 3.0 ? Smooth01(u) : 1.0 - Smooth01(u));
    }
    else
    {
        float u = fmod(t, 3.0) / 3.0;
        height = u < 0.55 ? 0.55 * Smooth01(u / 0.55) : 0.55 * (1.0 - Smooth01((u - 0.55) / 0.18));
        height = max(height, 0.0);
    }
    float sway = sin(t / 1.5 * TAU) * 0.05 * on;
    return float3(sway, height, 0.0);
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

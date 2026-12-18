// 魂の炎(HLSL / Shader Model 6.0)
// 台座の上に青い魂の炎が浮かび、火の粉が昇る。off はろうそくの小さな橙の炎。
// 時間は位相 phase = Time / Loop * 2π で使い、係数はすべて整数倍なのでループの頭と尻が一致する。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。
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
};
VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 clip = mul(ViewProj, world);
    o.pos = clip;
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.worldPos = world.xyz;
    o.depth = clip.w;
    return o;
}
float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float Noise(float2 p)
{
    float2 i = floor(p); float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), u.x),
                lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), u.x), u.y);
}
float Fbm(float2 p)
{
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * Noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return v;
}
float3 ApplyFog(float3 col, float depth)
{
    float fog = saturate((depth - FogNear) / max(FogFar - FogNear, 0.001));
    return lerp(col, FogColor, fog);
}

float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float2 uv = i.uv;
    float size = lerp(0.42, 1.0, On);
    float y = uv.y / size;
    float sway = (sin(phase * 2.0 + y * 4.5) * 0.045 + sin(phase * 3.0 + y * 7.0) * 0.02) * y;
    float x = (uv.x - 0.5) - sway;
    float wob = Fbm(float2(uv.x * 4.0, uv.y * 4.0 - sin(phase) * 0.8));
    float width = 0.30 * pow(max(1.0 - y, 0.0), 0.65) * (0.85 + 0.3 * wob) + 0.015;
    float d = abs(x) / width;
    float body = smoothstep(1.0, 0.25, d) * smoothstep(0.0, 0.10, y) * smoothstep(1.05, 0.72, y);
    float core = smoothstep(0.55, 0.0, d) * smoothstep(0.02, 0.22, y) * smoothstep(0.78, 0.35, y);
    float flicker = 0.88 + 0.12 * sin(phase * 4.0) + 0.06 * sin(phase * 7.0);
    float3 outer = lerp(float3(1.0, 0.42, 0.08), ColorB, On);
    float3 inner = lerp(float3(1.0, 0.85, 0.45), ColorA, On);
    float3 col = (outer * body * 1.5 + inner * core * 2.2) * flicker * Intensity;
    float alpha = clamp(body * 0.9 + core * 0.6, 0.0, 1.0);
    return float4(col, alpha);
}

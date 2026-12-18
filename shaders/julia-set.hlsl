// ジュリア集合(HLSL / Shader Model 6.0)
// 額の中の円盤にジュリア集合が渦巻き、形を変え続ける。off は暗い円盤。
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
    float2 p = (i.uv - 0.5) * 3.1;
    float disc = smoothstep(1.52, 1.48, length(p));
    float2 c = float2(-0.4, 0.6) + 0.18 * float2(cos(phase), sin(phase));
    float2 z = p;
    float esc = 64.0;
    for (int k = 0; k < 64; k++)
    {
        z = float2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
        if (dot(z, z) > 4.0) { esc = float(k); break; }
    }
    float m = log(esc + 1.0) / log(65.0);
    float3 col = lerp(float3(0.01, 0.015, 0.05), ColorA, smoothstep(0.0, 0.55, m));
    col = lerp(col, float3(0.55, 0.25, 0.85), smoothstep(0.5, 0.8, m));
    col = lerp(col, ColorB, smoothstep(0.8, 0.98, m));
    col *= 0.35 + 0.65 * step(esc, 63.0) + 0.8 * smoothstep(0.86, 1.0, m);
    float3 dark = float3(0.015, 0.018, 0.03) + float3(0.02, 0.02, 0.02) * smoothstep(1.5, 0.0, length(p));
    col = lerp(dark, col * Intensity, On);
    col = lerp(float3(0.05, 0.045, 0.04), col, disc);
    col = ApplyFog(col, i.depth);
    return float4(col, 1.0);
}

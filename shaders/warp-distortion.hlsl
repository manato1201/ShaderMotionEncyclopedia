// ワープ歪曲(HLSL / Shader Model 6.0)
// リングの向こうの星空が渦を巻いて吸い込まれる。off は歪んでいない星空。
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

float StarLayer(float2 uv, float scale, float phase, float seed)
{
    float2 g = uv * scale;
    float2 cell = floor(g);
    float rnd = Hash21(cell + seed);
    float2 f = frac(g) - 0.5;
    float2 offs = (float2(Hash21(cell + seed + 17.0), Hash21(cell + seed + 43.0)) - 0.5) * 0.7;
    float d = length(f - offs);
    float core = smoothstep(0.10, 0.0, d);
    float tw = 0.7 + 0.3 * sin(phase * 3.0 + rnd * TAU);
    return core * step(0.82, rnd) * tw;
}
float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float2 p = (i.uv - 0.5) * float2(1.78, 1.0);
    float r = length(p);
    float ang = atan2(p.y, p.x);
    float swirl = On * 2.6 * exp(-r * 2.4) * (0.65 + 0.35 * sin(phase));
    float a2 = ang + swirl;
    float r2 = r * lerp(1.0, 0.72 + 0.28 * smoothstep(0.0, 0.9, r), On);
    float2 q = float2(cos(a2), sin(a2)) * r2;
    float2 uv2 = q / float2(1.78, 1.0) + 0.5;
    float3 col = lerp(float3(0.008, 0.010, 0.030), float3(0.05, 0.03, 0.12), smoothstep(0.9, 0.0, r));
    col += ColorB * StarLayer(uv2, 60.0, phase, 3.0) * 0.9;
    col += float3(1.0, 1.0, 1.0) * StarLayer(uv2, 34.0, phase, 9.0) * 0.8;
    col += ColorA * StarLayer(uv2, 90.0, phase, 21.0) * 0.6;
    float streak = pow(0.5 + 0.5 * sin(ang * 18.0 - phase * 2.0 + r * 9.0), 6.0);
    col += lerp(ColorA, ColorB, r) * streak * exp(-r * 2.2) * On * Intensity * 0.8;
    col += ColorB * exp(-r * 7.0) * (0.35 + 0.65 * On) * Intensity;
    col = ApplyFog(col, i.depth);
    return float4(col, 1.0);
}

// 吹雪(HLSL / Shader Model 6.0)
// 雪原の小屋と松の前を、横風に流される雪と白い霞が横切る。off は穏やかな雪。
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
    float3 col = lerp(float3(0.62, 0.70, 0.80), float3(0.30, 0.40, 0.55), uv.y);
    float ridge = 0.34 + 0.10 * Fbm(float2(uv.x * 5.0, 3.7));
    float mtn = smoothstep(ridge, ridge - 0.01, uv.y);
    col = lerp(col, float3(0.45, 0.55, 0.68), mtn * 0.8);
    float ground = smoothstep(0.30, 0.28, uv.y);
    col = lerp(col, float3(0.88, 0.92, 0.97), ground);
    float streak = Fbm(float2(uv.x * 2.0 + uv.y * 6.0, uv.y * 14.0) + float2(sin(phase) * 0.6, cos(phase) * 0.2));
    float bands = 0.5 + 0.5 * sin((uv.x * 7.0 + uv.y * 3.0) * TAU - phase * 3.0 + streak * 4.0);
    float whiteout = On * (0.35 + 0.45 * streak) * (0.55 + 0.45 * bands);
    col = lerp(col, float3(0.96, 0.98, 1.0), clamp(whiteout, 0.0, 0.92) * Intensity);
    float2 g = uv * float2(46.0, 26.0);
    float2 cell = floor(g);
    float rnd = Hash21(cell);
    float2 f = frac(g) - 0.5;
    float slide = frac(rnd + Time / Loop * 3.0);
    float d = abs(f.y - (f.x * -0.45) + (slide - 0.5) * 0.8);
    float flake = smoothstep(0.06, 0.0, d) * step(0.55, rnd) * (0.25 + 0.75 * On);
    col += float3(1.0, 1.0, 1.0) * flake * 0.55;
    col = ApplyFog(col, i.depth);
    return float4(col, 1.0);
}

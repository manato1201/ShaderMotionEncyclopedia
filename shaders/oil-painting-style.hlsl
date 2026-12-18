// 油絵風(HLSL / Shader Model 6.0)
// 額に入った山の風景画。on で筆跡と色段階が現れる。off は滑らかな風景。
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

float3 Landscape(float2 uv)
{
    float3 sky = lerp(float3(0.98, 0.80, 0.52), float3(0.35, 0.55, 0.85), smoothstep(0.45, 1.0, uv.y));
    float sun = smoothstep(0.13, 0.11, length((uv - float2(0.72, 0.74)) * float2(1.4, 1.0)));
    sky += float3(1.0, 0.85, 0.45) * sun * 0.9;
    float ridge1 = 0.62 - 0.20 * Fbm(float2(uv.x * 4.0, 1.3));
    float mtn = smoothstep(ridge1, ridge1 - 0.008, uv.y);
    float3 col = lerp(sky, float3(0.30, 0.38, 0.58), mtn);
    float ridge2 = 0.44 - 0.13 * Fbm(float2(uv.x * 6.0, 7.9));
    float hill = smoothstep(ridge2, ridge2 - 0.008, uv.y);
    col = lerp(col, float3(0.22, 0.45, 0.30), hill);
    float field = smoothstep(0.30, 0.29, uv.y);
    float3 fieldCol = lerp(float3(0.85, 0.65, 0.25), float3(0.45, 0.62, 0.28), smoothstep(0.0, 0.3, uv.y));
    fieldCol *= 0.9 + 0.2 * sin(uv.x * 40.0 + uv.y * 30.0);
    col = lerp(col, fieldCol, field);
    float tree = smoothstep(0.09, 0.07, length((uv - float2(0.18, 0.36)) * float2(1.4, 1.0)));
    col = lerp(col, float3(0.12, 0.30, 0.18), tree);
    return col;
}
float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float2 uv = i.uv;
    float brush = Fbm(float2(uv.x * 7.0, uv.y * 42.0));
    float2 puv = uv + On * float2(brush - 0.5, (Fbm(uv * 30.0) - 0.5) * 0.4) * 0.035;
    float3 col = Landscape(puv);
    float3 quant = floor(col * 6.0 + 0.5) / 6.0;
    col = lerp(col, quant, On * 0.85);
    float stroke = Fbm(float2(uv.x * 9.0, uv.y * 55.0));
    col *= 1.0 + On * (stroke - 0.5) * 0.38 * Intensity;
    float weave = sin(uv.x * 900.0) * sin(uv.y * 700.0);
    col *= 1.0 + On * weave * 0.045;
    col += On * float3(0.06, 0.05, 0.03) * smoothstep(0.62, 0.85, stroke);
    col *= 0.98 + 0.02 * sin(phase * 2.0);
    col = ApplyFog(col, i.depth);
    return float4(col, 1.0);
}

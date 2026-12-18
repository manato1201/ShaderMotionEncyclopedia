// パララックスマッピング(HLSL / Shader Model 6.0)
// レンガ壁の前をカメラが横に移動し、目地の奥行きが見える。off は平らな柄。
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

float BrickHeight(float2 uv, out float2 id)
{
    float2 g = uv * float2(6.0, 4.0);
    float row = floor(g.y);
    g.x += fmod(row, 2.0) * 0.5;
    id = float2(floor(g.x), row);
    float2 f = frac(g);
    float2 d = min(f, 1.0 - f);
    float edge = min(d.x * 1.4, d.y * 2.2);
    return smoothstep(0.0, 0.14, edge);
}
float4 PSMain(VSOut i) : SV_Target
{
    float phase = Time / Loop * TAU;
    float3 V = normalize(CamPos - i.worldPos);
    float2 id0;
    float h0 = BrickHeight(i.uv, id0);
    float2 offset = (V.xy / max(V.z, 0.35)) * 0.06 * On * Intensity;
    float2 uv1 = i.uv - offset * (1.0 - h0);
    float2 id1;
    float h1 = BrickHeight(uv1, id1);
    float2 uv2 = i.uv - offset * (1.0 - h1);
    float2 id;
    float h = BrickHeight(uv2, id);
    float vary = Hash21(id * 7.31);
    float3 brick = ColorA * (0.72 + 0.5 * vary);
    brick *= 0.9 + 0.2 * Noise(uv2 * 90.0);
    float3 mortar = ColorB * 0.55;
    float3 col = lerp(mortar, brick, smoothstep(0.08, 0.55, h));
    float3 L = normalize(LightDir);
    col *= 0.45 + 0.75 * h * (0.5 + 0.5 * L.x + 0.5);
    col *= 0.97 + 0.03 * sin(phase * 2.0);
    col = ApplyFog(col, i.depth);
    return float4(col, 1.0);
}

// 水彩画風(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 風景の色面の境界をノイズでにじませ、縁に顔料が溜まる濃い輪郭と紙の粒を重ねる。平坦な色面の絵が、水を含んだ紙に描いた水彩画の質感に変わる。
// On = 0 は比較の off(平坦な色面の風景)。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(8)
    float    On;            // 1 = 効果あり / 0 = 比較の off
    float    Amount;        // 効果の進み具合 0..1
    float3   CamPos;
    float    _pad0;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
    float3   FogColor;
    float    _pad5;
    float    FogNear;
    float    FogFar;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float2 uv      : TEXCOORD0;
    float3 world   : TEXCOORD1;
    float3 normalW : TEXCOORD2;
    float  depth   : TEXCOORD3;
    float  flash   : TEXCOORD4;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pos = v.pos;
    float3 nrm = v.normal;
    float2 uv = v.uv;
    float vFlash = 0.0;

    float4 world = mul(World, float4(pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.uv = v.uv;
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, nrm));
    o.depth = o.pos.w;
    o.flash = vFlash;
    return o;
}

float Hash21(float2 p)
{
    p = frac(p * float2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return frac(p.x * p.y);
}
float Noise2(float2 p)
{
    float2 i = floor(p), f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), u.x),
                lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), u.x), u.y);
}
#define hash21 Hash21
#define noise2 Noise2

float4 PSMain(VSOut i) : SV_Target
{
    float2 vUv = i.uv;
    float3 vWorld = i.world;
    float3 vNormalW = i.normalW;
    float vDepth = i.depth;
    float vFlash = i.flash;
    float3 col = float3(0.0, 0.0, 0.0);
    float alpha = 1.0;
float2 p = vUv;
 float bleed = (noise2(p * 9.0) - 0.5) * 0.07 * On;
 float wob = sin(p.x * 9.0 + Time / Loop * 6.2831853) * 0.004 * On;
 float sky = smoothstep(0.52, 0.56, p.y + bleed);
 float farM = smoothstep(0.40, 0.44, p.y + 0.10 * sin(p.x * 5.0 + 1.0) + bleed);
 float nearM = smoothstep(0.22, 0.26, p.y + 0.08 * sin(p.x * 7.0 + 3.0) + bleed);
 float field = smoothstep(0.10, 0.14, p.y + bleed * 0.5);
 float3 colr = float3(0.30, 0.50, 0.82);
 colr = lerp(float3(0.16, 0.30, 0.55), colr, sky);
 colr = lerp(float3(0.10, 0.32, 0.20), colr, farM);
 colr = lerp(float3(0.05, 0.26, 0.11), colr, nearM);
 colr = lerp(float3(0.52, 0.42, 0.13), colr, field);
 float sunD = length((p - float2(0.74, 0.74)) * float2(1.4, 1.0));
 colr = lerp(float3(0.95, 0.62, 0.14), colr, smoothstep(0.10, 0.16 + bleed, sunD));
 float cloud = smoothstep(0.10, 0.03, length((p - float2(0.28 + wob, 0.80)) * float2(1.0, 2.6)));
 colr = lerp(colr, float3(0.97, 0.97, 0.97), cloud * 0.85);
 float edge = 0.0;
 edge += exp(-abs(p.y + 0.10 * sin(p.x * 5.0 + 1.0) - 0.42) * 60.0);
 edge += exp(-abs(p.y + 0.08 * sin(p.x * 7.0 + 3.0) - 0.24) * 60.0);
 edge += exp(-abs(sunD - 0.13) * 50.0);
 colr *= 1.0 - clamp(edge, 0.0, 1.0) * 0.28 * On;
 float mottle = 0.92 + 0.16 * noise2(p * 14.0);
 colr *= lerp(1.0, mottle, On);
 float grain = hash21(floor(p * 420.0));
 colr *= lerp(1.0, 0.94 + 0.10 * grain, On);
 col = colr;
 alpha = 1.0;
    float fog = saturate((vDepth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}

// 積雪(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 上を向いた面ほど雪が積もる、という法線の向きの判定に、ノイズで崩した境界と厚みの押し出しを重ねる。屋根・岩・松の枝の上に白い層が少しずつ厚くなり、降雪と合わせて冬の景色になる。
// On = 0 は比較の off(雪のない屋根と岩)。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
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
    float3   SnowColor;
    float    _padE;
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
float up = smoothstep(0.2, 0.9, nrm.y);
 pos += nrm * up * Amount * On * 0.09;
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
float up = smoothstep(0.35, 0.75, normalize(vNormalW).y);
 float n = noise2(vWorld.xz * 3.0 + vWorld.yy * 2.0);
 float cover = smoothstep(1.05 - Amount * 0.85, 1.12 - Amount * 0.85, up * 0.80 + n * 0.30);
 cover *= On;
 float3 base = lerp(float3(0.16,0.13,0.11), float3(0.30,0.24,0.19), noise2(vWorld.xy * 4.0));
 float3 N = normalize(vNormalW);
 float dif = 0.35 + 0.65 * max(dot(N, normalize(LightDir)), 0.0);
 float3 snow = SnowColor * dif;
 float sparkle = step(0.997, hash21(floor(vWorld.xz * 90.0) + floor(vWorld.yy * 90.0)));
 snow += sparkle * 0.6 * cover;
 col = lerp(base * dif, snow, cover);
 alpha = 1.0;
    float fog = saturate((vDepth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}

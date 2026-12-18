// マンデルブロ集合(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 複素平面の各点で z²+c を繰り返し、発散までの回数で色を付ける。境界へズームするほど同じ渦巻き構造が現れ続ける、フラクタルの代表的な絵になる。
// On = 0 は比較の off(全体像で静止)。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float    Time;          // 秒
    float    Loop;          // ループ秒数(10)
    float    On;            // 1 = 効果あり / 0 = 比較の off
    float    Amount;        // 効果の進み具合 0..1
    float   Zoom;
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
float2 center = float2(-0.743643887, 0.131825904);
 float scale = 1.55 / max(Zoom, 1.0);
 float2 c = center + (vUv - 0.5) * float2(scale * 1.5, scale);
 float2 z = float2(0.0, 0.0);
 float iter = 0.0;
 for (int iLp = 0; iLp < 120; iLp++) {
   z = float2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c;
   if (dot(z, z) > 256.0) break;
   iter += 1.0;
 }
 float smoothIter = iter - log2(max(log2(dot(z, z)), 1.0)) + 4.0;
 float m = smoothIter / 40.0;
 float3 pal = 0.5 + 0.5 * cos(6.2831853 * (m + float3(0.00, 0.10, 0.20)));
 col = lerp(pal * (0.35 + 0.65 * clamp(m, 0.0, 1.0)), float3(0.02, 0.02, 0.05), step(119.0, iter));
 alpha = 1.0;
    float fog = saturate((vDepth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}

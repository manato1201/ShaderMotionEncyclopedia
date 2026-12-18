// PBRマテリアル(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 粗さと金属度で反射の広がりと色を決める物理ベースの材質。同じ形でも、磨いた金属・粗い金属・陶器・ゴムが光の当たり方だけで見分けられるようになる。
// On = 0 は比較の off(一様な拡散反射だけ)。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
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
    float   Roughness;
    float   Metalness;
    float3   BaseColor;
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
float3 N = normalize(vNormalW);
 float3 V = normalize(CamPos - vWorld);
 float3 L = normalize(LightDir);
 float3 H = normalize(L + V);
 float rough = lerp(0.95, Roughness, On);
 float metal = Metalness * On;
 float alphaR = max(rough * rough, 0.002);
 float ndl = max(dot(N, L), 0.0);
 float ndv = max(dot(N, V), 0.0);
 float ndh = max(dot(N, H), 0.0);
 float vdh = max(dot(V, H), 0.0);
 float D = alphaR * alphaR / (3.14159265 * pow(ndh * ndh * (alphaR * alphaR - 1.0) + 1.0, 2.0));
 float k = alphaR * 0.5;
 float G = (ndl / (ndl * (1.0 - k) + k)) * (ndv / (ndv * (1.0 - k) + k));
 float3 F0 = lerp(float3(0.04, 0.04, 0.04), BaseColor, metal);
 float3 F = F0 + (1.0 - F0) * pow(1.0 - vdh, 5.0);
 float3 spec = D * G * F / max(4.0 * ndl * ndv, 0.001);
 float3 diffuse = BaseColor * (1.0 - metal) / 3.14159265;
 float3 R = reflect(-V, N);
 float env = pow(clamp(R.y * 0.5 + 0.5, 0.0, 1.0), 2.0) * (1.0 - rough * 0.85);
 col = (diffuse + spec) * LightColor * ndl
     + SkyColor * BaseColor * (1.0 - metal) * 0.35
     + F * env * (0.25 + metal * 0.9);
 alpha = 1.0;
    float fog = saturate((vDepth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}

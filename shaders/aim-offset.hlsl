// エイムオフセット(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 脚と腰の向きを固定したまま、上半身だけをヨーとピッチで回して照準を合わせる。移動する標的を銃口が追い続け、下半身は構えたままなので射撃姿勢のブレンドとして読める。
// On = 0 は比較の off(上半身は正面固定(標的を外す))。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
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
float ph = Time / 8.0 * 6.2831853;
 float yaw = atan2(sin(ph) * 2.3, 3.4 - cos(ph) * 0.5) * On;
 float pitch = sin(ph * 2.0 + 1.0) * 0.30 * On;
 float upper = smoothstep(0.80, 0.95, pos.y);
 float cy = cos(yaw * upper), sy = sin(yaw * upper);
 pos.xz = mul(float2x2(cy, sy, -sy, cy), pos.xz);
 float cp = cos(pitch * upper), sp = sin(pitch * upper);
 float2 yz = float2(pos.y - 0.85, pos.z);
 pos.y = 0.85 + yz.x * cp - yz.y * sp;
 pos.z = yz.x * sp + yz.y * cp;
 vFlash = upper * On * 0.4;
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
 float dif = 0.30 + 0.70 * max(dot(N, normalize(LightDir)), 0.0);
 col = lerp(float3(0.85, 0.82, 0.78) * dif, float3(1.0, 0.85, 0.45), clamp(vFlash, 0.0, 1.0));
 col *= 0.75 + 0.25 * clamp(vWorld.y / 3.0, 0.0, 1.0);
 alpha = 1.0;
    float fog = saturate((vDepth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}

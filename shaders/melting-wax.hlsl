// 溶ける蝋(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 炎の熱で蝋の上端が溶け、垂れ筋が側面を伝って固まり、受け皿に蝋の池が広がる。溶け進む前線と垂れの長さを時間で進め、炎の揺らぎと合わせるとキャンドルの溶解になる。
// On = 0 は比較の off(固いままの蝋)。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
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
float sag = smoothstep(0.55, 1.0, uv.y) * Amount * On;
 pos.y -= sag * 0.06;
 pos.xz *= 1.0 + sag * 0.10;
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
float ang = atan2(vWorld.z, vWorld.x);
 float dripSeed = hash21(float2(floor((ang + 3.14159265) / 6.2831853 * 14.0), 7.0));
 float dripLen = (0.15 + 0.55 * dripSeed) * Amount * On;
 float inDrip = smoothstep(0.24, 0.05, abs(frac((ang + 3.14159265) / 6.2831853 * 14.0) - 0.5))
   * smoothstep(1.0 - dripLen - 0.05, 1.0 - dripLen + 0.05, vUv.y);
 float melt = smoothstep(0.72 - Amount * 0.25, 0.98, vUv.y + noise2(vWorld.xz * 6.0) * 0.08) * On;
 float3 N = normalize(vNormalW);
 float dif = 0.35 + 0.65 * max(dot(N, normalize(LightDir)), 0.0);
 float3 wax = lerp(float3(0.92,0.85,0.72), float3(0.98,0.80,0.55), melt);
 float3 V = normalize(CamPos - vWorld);
 float spec = pow(max(dot(reflect(-normalize(LightDir), N), V), 0.0), 40.0) * (0.25 + melt * 0.9 + inDrip * 0.6);
 col = wax * dif + spec * float3(1.0, 0.75, 0.45);
 col = lerp(col, float3(0.82,0.52,0.22) * dif + spec, inDrip * 0.8);
 alpha = 1.0;
    float fog = saturate((vDepth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}

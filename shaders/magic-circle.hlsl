// 魔法陣(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: 地面の円盤に、同心円・放射状のルーン刻み・内接する多角形の線を距離関数で描き、層ごとに逆向きへ回す。中央の結晶が浮上し光の粒子が立ち上ると、召喚の魔法陣として読める。
// On = 0 は比較の off(ただの石の円盤)。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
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
float2 p = (vUv - 0.5) * 2.0;
 float r = length(p);
 float ang = atan2(p.y, p.x);
 float ph = Time / Loop * 6.2831853;
 float glow = 0.0;
 glow += smoothstep(0.035, 0.0, abs(r - 0.92));
 glow += smoothstep(0.025, 0.0, abs(r - 0.78));
 glow += smoothstep(0.03, 0.0, abs(r - 0.45));
 float seg = floor((ang + ph) / 6.2831853 * 36.0);
 float tickLen = 0.05 + 0.06 * hash21(float2(seg, 3.0));
 float tick = step(abs(frac((ang + ph) / 6.2831853 * 36.0) - 0.5), 0.16)
   * smoothstep(tickLen, 0.0, abs(r - 0.85));
 glow += tick * 0.9;
 float a6 = fmod(ang - ph * 2.0, 6.2831853 / 6.0) - 3.14159265 / 6.0;
 float hexD = abs(cos(a6) * r - 0.60);
 glow += smoothstep(0.028, 0.0, hexD);
 glow += smoothstep(0.02, 0.0, abs(r - 0.18)) * 0.8;
 float pulse = 0.75 + 0.25 * sin(ph * 4.0);
 float3 stone = lerp(float3(0.10,0.11,0.13), float3(0.17,0.18,0.20), noise2(p * 5.0));
 float3 rune = float3(0.25, 0.95, 0.85) * glow * pulse * 2.2;
 col = stone + rune * On;
 alpha = 1.0;
    float fog = saturate((vDepth - FogNear) / max(FogFar - FogNear, 0.001));
    col = lerp(col, FogColor, fog);
    return float4(col, alpha);
}

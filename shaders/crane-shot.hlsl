// クレーンショット(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: カメラをクレーンの腕に載せて、低い位置から弧を描いて高く上がりながら被写体を回り込む。高さと角度が同時に変わり、手前の屋上から街全体へ視界が開ける撮影の動きになる。
// On = 0 は比較の off(低い位置で固定)。時間の係数はすべて整数倍なのでループの頭と尻が一致する。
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

float4x4 Perspective(float fovy, float aspect, float zn, float zf)
{
    float f = 1.0 / tan(fovy * 0.5);
    return float4x4(f / aspect, 0, 0, 0, 0, f, 0, 0,
        0, 0, zf / (zn - zf), zn * zf / (zn - zf), 0, 0, -1, 0);
}
float4x4 LookAt(float3 eye, float3 target, float3 up)
{
    float3 z = normalize(eye - target);
    float3 x = normalize(cross(up, z));
    float3 y = cross(z, x);
    return float4x4(x.x, x.y, x.z, -dot(x, eye), y.x, y.y, y.z, -dot(y, eye),
        z.x, z.y, z.z, -dot(z, eye), 0, 0, 0, 1);
}
VSOut VSMain(VSIn v)
{
    VSOut o;
float ct = fmod(Time, 10.0);
 float cu = ct < 6.0 ? clamp((ct - 1.0) / 4.0, 0.0, 1.0) : 1.0 - clamp((ct - 6.0) / 4.0, 0.0, 1.0);
 cu = cu < 0.5 ? 4.0 * cu * cu * cu : 1.0 - pow(-2.0 * cu + 2.0, 3.0) / 2.0;
 cu *= On;
 float az = radians(-32.0 + cu * 64.0);
 float rr = 6.8 + cu * 1.2;
 float3 eye = float3(sin(az) * rr, 1.3 + cu * 3.9, cos(az) * rr);
 float3 look = float3(0.0, 1.1, 0.0);
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(Perspective(radians(42.0), 1.6, 0.05, 100.0),
                mul(LookAt(eye, look, float3(0.0, 1.0, 0.0)), world));
    o.uv = v.uv;
    o.world = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = length(eye - world.xyz);
    o.flash = 0.0;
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

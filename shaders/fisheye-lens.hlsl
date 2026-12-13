// 魚眼レンズ(180° 近い視野と丸い歪み)を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 時間からカメラの位置・見る点・画角を求め、ビュー行列と射影行列をシェーダーの中で組み立てる。
// 行列は列ベクトルの約束(mul(M, v))で組む。射影は D3D の深度 0..1 に合わせてある。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer CameraRig : register(b0)
{
    float4x4 World;
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    Aspect;
    float    _pad;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float  depth   : TEXCOORD1;
};

float4x4 Perspective(float fovy, float aspect, float zn, float zf)
{
    float f = 1.0 / tan(fovy * 0.5);
    return float4x4(
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, zf / (zn - zf), zn * zf / (zn - zf),
        0, 0, -1, 0);
}

float4x4 LookAt(float3 eye, float3 target, float3 up)
{
    float3 z = normalize(eye - target);
    float3 x = normalize(cross(up, z));
    float3 y = cross(z, x);
    return float4x4(
        x.x, x.y, x.z, -dot(x, eye),
        y.x, y.y, y.z, -dot(y, eye),
        z.x, z.y, z.z, -dot(z, eye),
        0, 0, 0, 1);
}

// 0 → 1 → 0(ループの 8〜46% で動き、58〜96% で戻る)
float Progress(float t)
{
    float x = fmod(t, Loop) / Loop;
    return smoothstep(0.08, 0.46, x) * (1.0 - smoothstep(0.58, 0.96, x));
}

VSOut VSMain(VSIn v)
{
    float u = Progress(Time);
    float ang = 6.2831853 * frac(Time / Loop);
    float3 upVec = float3(0.0, 1.0, 0.0);
  float3 eye = float3(0.0, 1.35, lerp(2.6, 1.55, u));
  float3 target = float3(0.0, 1.15, -0.4);
  float fovDeg = lerp(70.0, 112.0, u);
    float4x4 view = LookAt(eye, target, upVec);
    float4x4 proj = Perspective(radians(fovDeg), Aspect, 0.05, 100.0);

    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 viewPos = mul(view, world);
    o.pos = mul(proj, viewPos);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = -viewPos.z;
    // 魚眼の歪み: 画面の端ほど中心へ圧縮する(半径の二乗に比例)
    float2 ndc = o.pos.xy / o.pos.w;
    float r2 = dot(ndc, ndc);
    ndc *= 1.0 - 0.20 * u * min(r2, 1.6);
    o.pos.xy = ndc * o.pos.w;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 baseCol = lerp(float3(0.85, 0.82, 0.78), float3(0.60, 0.55, 1.0), 0.35);
    float3 col = baseCol * (0.15 + 0.85 * ndl);
    col = lerp(col, float3(0.06, 0.07, 0.08), saturate(i.depth / 30.0));
    return float4(col, 1.0);
}

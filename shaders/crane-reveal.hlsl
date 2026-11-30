// クレーンで見せる動きを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 時間から進み具合 u を求め、カメラの位置と見る点を同時に補間してビュー行列を組む。
// 行列は列ベクトルの約束(mul(M, v))で組む。射影は D3D の深度 0..1。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer CraneReveal : register(b0)
{
    float4x4 World;
    float3   From;          // カメラの位置の始まり(低い所)
    float    Time;          // 秒
    float3   To;            // カメラの位置の終わり(高い所)
    float    Fov;           // 縦の画角(度)
    float3   LookFrom;      // 見る点の始まり(手前の遮る物)
    float    Aspect;
    float3   LookTo;        // 見る点の終わり(奥の主役)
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
    float  height  : TEXCOORD1;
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

float InOutCubic(float x)
{
    return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0;
}

// 8 秒のループ: 0.8s 待つ → 3s で上がる → 1s 待つ → 3s で下がる
float Progress(float t)
{
    float x = fmod(t, 8.0);
    if (x < 4.8) return InOutCubic(saturate((x - 0.8) / 3.0));
    return 1.0 - InOutCubic(saturate((x - 4.8) / 3.0));
}

VSOut VSMain(VSIn v)
{
    float u = Progress(Time);
    float3 eye = lerp(From, To, u);
    float3 look = lerp(LookFrom, LookTo, u);
    float4x4 view = LookAt(eye, look, float3(0, 1, 0));
    float4x4 proj = Perspective(radians(Fov), Aspect, 0.05, 100.0);

    float4 world = mul(World, float4(v.pos, 1.0));
    VSOut o;
    o.pos = mul(proj, mul(view, world));
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.height = world.y;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = float3(0.89, 0.87, 0.84) * (0.15 + 0.85 * ndl);
    col *= 0.75 + 0.25 * saturate(i.height / 3.0);
    return float4(col, 1.0);
}

// 周回ショットを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 時間から角度を求め、eye を半径 Radius・高さ Height の円周上に置いて、
// ビュー行列と射影行列をシェーダーの中で組み立てる。見る点 Target は固定なので対象は中心に残る。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer OrbitShot : register(b0)
{
    float4x4 World;
    float3   Target;        // 対象(カメラが見る点)
    float    Time;          // 秒
    float    Radius;        // 周回の半径
    float    Height;        // カメラの高さ
    float    Loop;          // 1周にかける秒数
    float    Fov;           // 画角(縦・度)
    float    Aspect;
    float2   _pad;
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
    // 右手系・奥が -Z。深度は 0..1(D3D の約束)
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

VSOut VSMain(VSIn v)
{
    float theta = 6.2831853 * fmod(Time, Loop) / Loop;   // 1周で 0 → 2π
    float3 eye = float3(
        Target.x + Radius * sin(theta),
        Height,
        Target.z + Radius * cos(theta));
    float4x4 view = LookAt(eye, Target, float3(0, 1, 0));
    float4x4 proj = Perspective(radians(Fov), Aspect, 0.05, 100.0);

    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 viewPos = mul(view, world);
    o.pos = mul(proj, viewPos);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = -viewPos.z;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = float3(0.85, 0.82, 0.78) * (0.15 + 0.85 * ndl);
    col = lerp(col, float3(0.06, 0.07, 0.08), saturate(i.depth / 30.0));
    return float4(col, 1.0);
}

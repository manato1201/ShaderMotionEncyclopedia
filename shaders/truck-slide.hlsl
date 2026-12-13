// 横移動(トラック)を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 時間から横ずれ dx = -1.6 * cos(2π t / 6) を求め、視点と見る点を同じ量だけ横へ移す。
// 向きは変わらないので、手前の物ほど画面の中で大きくずれる視差だけが出る。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer TruckSlide : register(b0)
{
    float4x4 World;
    float3   BaseEye;       // 横ずれ 0 のときのカメラ位置
    float    Time;          // 秒
    float    Loop;          // 往復 1 周の秒数
    float    Amplitude;     // 横ずれの振幅
    float    Fov;           // 画角(縦・度)。移動中も変えない
    float    Aspect;
    float3   _pad;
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
    float x = fmod(Time, Loop) / Loop;
    float dx = -Amplitude * cos(6.2831853 * x);
    float3 eye = BaseEye + float3(dx, 0, 0);
    float3 target = eye + float3(0, 0, -12);   // 見る点も同じだけ移す(向きは固定)
    float4x4 view = LookAt(eye, target, float3(0, 1, 0));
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

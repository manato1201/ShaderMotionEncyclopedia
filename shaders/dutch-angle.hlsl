// 傾けた画面(ダッチアングル)を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// カメラの位置と見る点は固定し、up ベクトルを視線の軸まわりに ±18° 回してから
// ビュー行列を組む。位置も中心も変わらないのに、水平線だけが画面の中で傾く。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer DutchAngle : register(b0)
{
    float4x4 World;
    float3   Eye;           // カメラの位置(固定)
    float    Time;          // 秒
    float3   Target;        // 見る点(固定)
    float    Loop;          // ループの長さ(秒)
    float    MaxRollDeg;    // ロールの最大角(度)
    float    FovDeg;        // 画角(縦・度)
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

// ベクトル v を軸 axis(長さ 1)のまわりに angle ラジアン回す(ロドリゲスの公式)
float3 RotateAround(float3 v, float3 axis, float angle)
{
    float c = cos(angle);
    float s = sin(angle);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

VSOut VSMain(VSIn v)
{
    float roll = radians(MaxRollDeg) * sin(6.2831853 * Time / Loop);
    float3 forward = normalize(Target - Eye);
    float3 up = RotateAround(float3(0, 1, 0), forward, roll);
    float4x4 view = LookAt(Eye, Target, up);
    float4x4 proj = Perspective(radians(FovDeg), Aspect, 0.05, 100.0);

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

// ズームとドリーの違いを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 被写体の倍率 m を共通の物差しにする。Mode = 1 はドリー(画角固定・距離を m で割る)、
// Mode = 0 はズーム(距離固定・tan(画角 / 2) を m で割る)。被写体はどちらもちょうど m 倍になる。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer ZoomVsDolly : register(b0)
{
    float4x4 World;
    float3   Subject;       // 被写体(カメラが見る点)
    float    Time;          // 秒
    float    Loop;          // ループの長さ(秒)
    float    Mode;          // 1 = ドリー、0 = ズーム
    float    FovDeg;        // 始まりの画角(縦・度)
    float    FrameHeight;   // 始まりに被写体の位置で画面の縦に収める高さ
    float    Magnification; // 終わりに被写体が何倍大きく見えるか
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

// 0 → 1 → 0(ループの 10〜50% で寄り、60〜100% で戻る)
float Progress(float t)
{
    float x = fmod(t, Loop) / Loop;
    return smoothstep(0.1, 0.5, x) * (1.0 - smoothstep(0.6, 1.0, x));
}

VSOut VSMain(VSIn v)
{
    float m = pow(Magnification, Progress(Time));            // 被写体の倍率(両モード共通)
    float tanHalf0 = tan(radians(FovDeg) * 0.5);
    float d0 = FrameHeight / (2.0 * tanHalf0);               // 始まりの距離
    // ドリーは距離を、ズームは tan(画角 / 2) を m で割る
    float d = lerp(d0, d0 / m, Mode);
    float tanHalf = lerp(tanHalf0 / m, tanHalf0, Mode);
    float fov = 2.0 * atan(tanHalf);
    float3 eye = Subject + float3(0, 0, d);
    float4x4 view = LookAt(eye, Subject, float3(0, 1, 0));
    float4x4 proj = Perspective(fov, Aspect, 0.05, 100.0);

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

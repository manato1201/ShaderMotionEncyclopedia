// パンとチルトを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// カメラの位置は固定したまま、時間からパン角(ヨー)とチルト角(ピッチ)を求め、
// 見る点を決めてビュー行列と射影行列をシェーダーの中で組み立てる。
// 視点が移動しないので、手前の物と奥の物の重なりがずれる視差は生まれない。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PanTilt : register(b0)
{
    float4x4 World;
    float3   Eye;           // カメラの位置(固定)
    float    Time;          // 秒
    float3   Center;        // 見る点の中心
    float    Loop;          // ループの長さ(秒)
    float    PanDeg;        // パンの振り幅(度)
    float    TiltDeg;       // チルトの振り幅(度)
    float    Fov;           // 画角(縦・度)
    float    Aspect;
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
    float phase = 6.2831853 * fmod(Time, Loop) / Loop;
    // パンは sin、チルトは位相を -90° ずらした sin
    float pan = radians(PanDeg * sin(phase));
    float tilt = radians(TiltDeg * sin(phase - 1.5707963));

    float3 toCenter = Center - Eye;
    float dist = length(toCenter);
    float yaw = atan2(toCenter.x, -toCenter.z) + pan;
    float pitch = atan2(toCenter.y, length(toCenter.xz)) + tilt;
    float3 dir = float3(
        sin(yaw) * cos(pitch),
        sin(pitch),
        -cos(yaw) * cos(pitch));
    float3 target = Eye + dir * dist;   // 位置 Eye は固定、向きだけが変わる

    float4x4 view = LookAt(Eye, target, float3(0, 1, 0));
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

// きめの勾配を頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// 目の高さ 1.7 のカメラが Z 7 → 3 を往復し、奥(-Z)を見る。市松はワールド座標の xz から
// 1.0m 升目で決めるので、画面の上では遠い升目ほど細かく詰まって見える。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer TextureGradient : register(b0)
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
    float3 worldPos : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float  depth   : TEXCOORD2;
};

float4x4 Perspective(float fovy, float aspect, float zn, float zf)
{
    float f = 1.0 / tan(fovy * 0.5);
    // 右手系・奥が -Z。深度は 0..1(D3D の約束)
    return float4x4(
        f / aspect, 0.0, 0.0, 0.0,
        0.0, f, 0.0, 0.0,
        0.0, 0.0, zf / (zn - zf), zn * zf / (zn - zf),
        0.0, 0.0, -1.0, 0.0);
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
        0.0, 0.0, 0.0, 1.0);
}

// 0 → 1 → 0(ループの前半で進み、後半で戻る。smoothstep)
float Progress(float t)
{
    float x = fmod(t, Loop);
    float halfLoop = Loop * 0.5;
    float v = x < halfLoop ? x / halfLoop : (Loop - x) / halfLoop;
    return v * v * (3.0 - 2.0 * v);
}

VSOut VSMain(VSIn v)
{
    float z = lerp(7.0, 3.0, Progress(Time));
    float3 eye = float3(0.0, 1.7, z);
    float3 target = float3(0.0, 1.2, z - 12.0);
    float4x4 view = LookAt(eye, target, float3(0.0, 1.0, 0.0));
    float4x4 proj = Perspective(radians(55.0), Aspect, 0.05, 100.0);

    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 viewPos = mul(view, world);
    o.pos = mul(proj, viewPos);
    o.worldPos = world.xyz;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.depth = -viewPos.z;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    // ワールド座標の xz で 1.0m 升目の市松を決める(fmod は負で負になるので abs を取る)
    float parity = abs(fmod(floor(i.worldPos.x) + floor(i.worldPos.z), 2.0));
    float3 base = lerp(float3(0.16, 0.17, 0.20), float3(0.89, 0.87, 0.84), parity);
    float3 L = normalize(float3(-0.5, 0.8, 0.6));
    float ndl = saturate(dot(normalize(i.normalW), L));
    float3 col = base * (0.35 + 0.65 * ndl);
    col = lerp(col, float3(0.06, 0.07, 0.08), saturate(i.depth / 40.0));
    return float4(col, 1.0);
}

// 手持ちの揺れを頂点シェーダーで再現する(HLSL / Shader Model 6.0)
// カメラの位置・見る点・上向き(ロール)に周期的な fBm を足し、ビュー行列をシェーダーの中で組み立てる。
// 行列は列ベクトルの約束(mul(M, v))で組む。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Handheld : register(b0)
{
    float4x4 World;
    float4x4 Proj;
    float3   Eye;       // 三脚の位置
    float    Time;      // 秒
    float3   Target;    // 三脚で見る点
    float    Loop;      // 揺れが一周する秒数
    float3   PosAmp;    // 位置の揺れ(m)
    float    Freq;      // いちばん低い周波数(Hz)
    float3   RotAmp;    // yaw・pitch・roll の揺れ(度)
    float    Seed;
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

float Hash(float i, float seed)
{
    return frac(sin(i * 12.9898 + seed * 78.233) * 43758.5453);
}

// x - y * floor(x / y)(負の数でも 0..y に入る剰余。HLSL の fmod は符号が x に従う)
float Wrap(float x, float y)
{
    return x - y * floor(x / y);
}

float LoopNoise(float x, float period, float seed)
{
    float i = floor(x), f = x - i;
    float u = f * f * (3.0 - 2.0 * f);
    float a = Hash(Wrap(i, period), seed);
    float b = Hash(Wrap(i + 1.0, period), seed);
    return lerp(a, b, u) * 2.0 - 1.0;
}

float LoopFbm(float x, float period, float seed)
{
    float v = 0.0, a = 0.5, f = 1.0, n = 0.0;
    [unroll] for (int o = 0; o < 3; o++)
    {
        v += a * LoopNoise(x * f, period * f, seed + o * 31.0);
        n += a;
        a *= 0.5;
        f *= 2.0;
    }
    return v / n;
}

// 軸 axis のまわりに角度 a 回す(Rodrigues の式)
float3 Rotate(float3 v, float3 axis, float a)
{
    float c = cos(a), s = sin(a);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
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
    float x = Time * Freq;
    float P = floor(Loop * Freq + 0.5);
    float3 offset = PosAmp * float3(LoopFbm(x, P, Seed), LoopFbm(x, P, Seed + 101.0), LoopFbm(x, P, Seed + 202.0));
    float3 rot = radians(RotAmp) * float3(LoopFbm(x, P, Seed + 303.0), LoopFbm(x, P, Seed + 404.0), LoopFbm(x, P, Seed + 505.0));

    float3 forward = normalize(Target - Eye);
    float3 right = normalize(cross(forward, float3(0, 1, 0)));
    float3 dir = Rotate(Rotate(forward, float3(0, 1, 0), rot.x), right, rot.y);
    float3 eye = Eye + offset;
    float3 up = Rotate(float3(0, 1, 0), dir, rot.z);
    float4x4 view = LookAt(eye, eye + dir, up);

    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    float4 viewPos = mul(view, world);
    o.pos = mul(Proj, viewPos);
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

// カールノイズの粒子(HLSL / Shader Model 6.0。インスタンス描画)
// GLSL 版と同じ計算: SV_InstanceID から生まれる場所と時刻を決め、age = frac(t ÷ 寿命 + 乱数) で上がる位置を作り、
// その位置の curl ψ(off は ∇ψx)を age に比例してずらす。偏微分は中心差分。
// 小さな多面体 1 つを DrawIndexedInstanced で数千回描く想定。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    LoopSec;
    float    Life;
    float    Radius;
    float    BaseY;
    float    Rise;
    float    Amp;
    float    Freq;
    float    Size;
    float    CurlOn;        // 0 = ノイズの勾配 / 1 = curl
    float    Glow;
    float    _pad0;
    float3   ColorA;
    float    _pad1;
    float3   ColorB;
    float    _pad2;
    float3   LightDir;
    float    _pad3;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    uint   id     : SV_InstanceID;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float  age     : TEXCOORD0;
    float  tint    : TEXCOORD1;
    float3 normalW : TEXCOORD2;
};

float Hash11(float x)
{
    return frac(sin(x * 91.3458) * 47453.5453);
}

float Hash13(float3 p)
{
    p = frac(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return frac((p.x + p.y) * p.z);
}

float ValueNoise(float3 p)
{
    float3 i = floor(p);
    float3 f = frac(p);
    float3 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(Hash13(i), Hash13(i + float3(1, 0, 0)), u.x);
    float b = lerp(Hash13(i + float3(0, 1, 0)), Hash13(i + float3(1, 1, 0)), u.x);
    float c = lerp(Hash13(i + float3(0, 0, 1)), Hash13(i + float3(1, 0, 1)), u.x);
    float d = lerp(Hash13(i + float3(0, 1, 1)), Hash13(i + float3(1, 1, 1)), u.x);
    return lerp(lerp(a, b, u.y), lerp(c, d, u.y), u.z) * 2.0 - 1.0;
}

float3 Psi(float3 p)
{
    return float3(ValueNoise(p), ValueNoise(p + float3(31.4, 7.1, 3.3)), ValueNoise(p + float3(5.9, 19.7, 41.2)));
}

float3 FlowField(float3 p, bool useCurl)
{
    const float e = 0.05;
    float3 dx = Psi(p + float3(e, 0, 0)) - Psi(p - float3(e, 0, 0));
    float3 dy = Psi(p + float3(0, e, 0)) - Psi(p - float3(0, e, 0));
    float3 dz = Psi(p + float3(0, 0, e)) - Psi(p - float3(0, 0, e));
    float3 v = useCurl ? float3(dy.z - dz.y, dz.x - dx.z, dx.y - dy.x) : float3(dx.x, dy.x, dz.x);
    return v / (2.0 * e);
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float id = (float)v.id;
    float ang = Hash11(id * 1.37) * 6.2831853;
    float rad = sqrt(Hash11(id * 2.91)) * Radius;
    float3 birth = float3(cos(ang) * rad, BaseY, sin(ang) * rad);
    float age = frac(Time / Life + Hash11(id * 4.13));
    float3 straight = birth + float3(0.0, age * Rise, 0.0);

    float a = 6.2831853 * Time / LoopSec;
    float3 q = straight * Freq + float3(cos(a), 0.0, sin(a)) * 0.6;
    float3 field = FlowField(q, CurlOn > 0.5) * 0.25;
    float3 pos = straight + field * Amp * age;

    float size = Size * sin(3.14159265 * age) * (0.6 + 0.4 * Hash11(id * 7.7));
    o.pos = mul(ViewProj, float4(pos + v.pos * size, 1.0));
    o.age = age;
    o.tint = Hash11(id * 9.1);
    o.normalW = v.normal;
    return o;
}

float4 PSMain(VSOut i) : SV_Target
{
    float ndl = saturate(dot(normalize(i.normalW), LightDir));
    float3 baseCol = lerp(ColorA, ColorB, i.tint);
    float3 col = baseCol * (0.35 + 0.65 * ndl) + baseCol * Glow * (1.0 - i.age);
    return float4(col, 1.0);
}

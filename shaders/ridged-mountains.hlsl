// 稜線の山脈(リジッドノイズ)(HLSL / Shader Model 6.0)
// GLSL 版の芯の計算を、エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)で書く(霧は省略)。
// Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。dxc 未実行のため verified は false。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    _pad0;
    float    Height;
    float    Scale;
    float    Time;
    float    On;        // 比較用: 0 = fBm のなめらかな丘 / 1 = 稜線
    float3   LowColor;
    float    _pad5;
    float3   MidColor;
    float    _pad6;
    float3   HighColor;
    float    _pad7;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
};

struct VSIn
{
    float3 pos    : POSITION;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 normalW : TEXCOORD0;
    float3 posW    : TEXCOORD1;
    float  h       : TEXCOORD2;
};

float Hash12(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}
float ValueNoise2(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash12(i), Hash12(i + float2(1, 0)), u.x),
                lerp(Hash12(i + float2(0, 1)), Hash12(i + float2(1, 1)), u.x), u.y);
}
float HeightAt(float2 p)
{
    float v = 0.0;
    float a = 0.5;
    float norm = 0.0;
    [unroll]
    for (int i = 0; i < 5; i++)
    {
        float n = ValueNoise2(p);
        float ridge = 1.0 - abs(2.0 * n - 1.0);
        ridge = ridge * ridge;
        v += a * lerp(n, ridge, On);
        norm += a;
        p = p * 2.03 + 17.1;
        a *= 0.5;
    }
    return v / norm;
}
VSOut VSMain(VSIn v)
{
    VSOut o;
    float2 flow = float2(sin(Time * 0.7854), cos(Time * 0.7854)) * 0.12;
    float2 p = v.pos.xy * Scale + flow;
    float e = 0.035;
    float h = HeightAt(p);
    float hx = HeightAt(p + float2(e, 0.0));
    float hy = HeightAt(p + float2(0.0, e));
    float3 pos = v.pos;
    pos.z += h * Height;
    float dhx = (hx - h) * Height / (e / Scale);
    float dhy = (hy - h) * Height / (e / Scale);
    float3 nrm = normalize(float3(-dhx, -dhy, 1.0));
    float4 world = mul(World, float4(pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, nrm));
    o.posW = world.xyz;
    o.h = h;
    return o;
}

float3 Shade(float3 base, float3 N, float3 posW, float specPow, float specAmt)
{
    float3 V = normalize(CameraPos - posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), specPow) * specAmt * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    return base * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 base = lerp(LowColor, MidColor, smoothstep(0.15, 0.55, i.h));
    base = lerp(base, HighColor, smoothstep(0.62, 0.85, i.h));
    float3 N = normalize(i.normalW);
    float3 col = Shade(base, N, i.posW, 18.0, 0.06);
    return float4(col, 1.0);
}

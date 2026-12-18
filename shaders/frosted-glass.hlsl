// すりガラス(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧だけ除く)。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float4x4 World;
    float    Time;
    float    LoopSec;
    float    On;       // 1 = 効果あり / 0 = なし
    float    Amount;   // ぼかしの強さ
    float3   ColorA;
    float    _pad0;
    float3   ColorB;
    float    _pad1;
    float3   LightDir;
    float    _pad2;
    float3   CameraPos;
    float    _pad3;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float2 uv      : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 local   : TEXCOORD2;
    float3 posW    : TEXCOORD3;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float3 pos = v.pos;
    float3 nrm = v.normal;
    // 形はそのまま、見え方はピクセルで作る
    float4 world = mul(World, float4(pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.uv = v.uv;
    o.normalW = normalize(mul((float3x3)World, nrm));
    o.local = v.pos;
    o.posW = world.xyz;
    return o;
}

float Hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float VNoise(float2 p)
{
    float2 i = floor(p), f = frac(p);
    f = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(Hash21(i), Hash21(i + float2(1, 0)), f.x),
                lerp(Hash21(i + float2(0, 1)), Hash21(i + float2(1, 1)), f.x), f.y);
}
float Fbm(float2 p)
{
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 5; i++) { s += a * VNoise(p); p = p * 2.03 + 11.7; a *= 0.5; }
    return s;
}

float3 BehindScene(float2 p, float blur, float t, float loopSec)
{
    float3 col = lerp(float3(0.85, 0.62, 0.38), float3(0.30, 0.55, 0.78), smoothstep(0.2, 0.95, p.y));
    float band = smoothstep(0.30 - blur, 0.34 + blur, p.x) * smoothstep(0.72 + blur, 0.68 - blur, p.x);
    col = lerp(col, float3(1.05, 0.95, 0.80), band * 0.55);
    float plant = smoothstep(0.27 + blur, 0.15 - blur, length((p - float2(0.20, 0.30)) * float2(1.0, 1.5)));
    col = lerp(col, float3(0.08, 0.42, 0.18), plant * 0.95);
    float vase = smoothstep(0.10 + blur, 0.065 - blur, abs(p.x - 0.82)) * smoothstep(0.08 - blur, 0.14 + blur, p.y) * smoothstep(0.58 + blur, 0.52 - blur, p.y);
    col = lerp(col, float3(0.88, 0.16, 0.12), vase * 0.97);
    float walk = 0.5 + 0.38 * sin(t / loopSec * 6.2831853);
    float head = smoothstep(0.105 + blur, 0.075 - blur, length((p - float2(walk, 0.72)) * float2(1.5, 1.0)));
    float bodyM = smoothstep(0.15 + blur, 0.10 - blur, abs(p.x - walk)) * smoothstep(0.66 + blur, 0.62 - blur, p.y) * smoothstep(0.05 - blur, 0.12 + blur, p.y);
    col = lerp(col, float3(0.07, 0.09, 0.20), max(head, bodyM) * 0.96);
    return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float t = Time;
    float on = On;
    float2 uv = i.uv;
    float3 N = normalize(i.normalW);
    float3 V = normalize(CameraPos - i.posW);
    float4 result = float4(0.0, 0.0, 0.0, 1.0);
    float blur = 0.06 * Amount * on;
    float3 col = BehindScene(uv, blur, t, LoopSec);
    if (on > 0.5) {
        float3 acc = col;
        for (int i = 0; i < 8; i++) {
            float a = float(i) / 8.0 * 6.2831853;
            acc += BehindScene(uv + float2(cos(a), sin(a)) * blur * 0.9, blur, t, LoopSec);
        }
        col = acc / 9.0;
    }
    float grain = Hash21(floor(uv * float2(360.0, 220.0)));
    col += (grain - 0.5) * 0.10 * on;
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
    col = lerp(col, float3(0.92, 0.96, 0.98), (0.035 + fres * 0.40) * on);
    float sheen = exp(-pow((uv.x + uv.y * 0.4 - 0.75 - 0.25 * sin(t / LoopSec * 6.2831853)) * 6.0, 2.0));
    col += float3(0.12, 0.12, 0.12) * sheen * on;
    result = float4(col, 1.0);
    return result;
}

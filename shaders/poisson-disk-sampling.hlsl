// ポアソンディスク散布(HLSL / Shader Model 6.0)
// 配置 34 個を、on では近づきすぎない散らばり、off では固まる無作為配置で比べる最小形。デモ側は最小距離 0.92m の棄却法で生成する。
// GLSL 版と同じ計算を、定数バッファ+頂点/ピクセルシェーダーの形で書いたもの。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Loop;
    float On;
    float _pad0;
};
static const float TAU = 6.28318530718;

float hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float vnoise(float2 p)
{
    float2 i = floor(p); float2 f = frac(p); float2 u = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
                lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float segd(float2 p, float2 a, float2 b)
{
    float2 pa = p - a; float2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    return length(pa - ba * h);
}
float disc(float2 p, float2 c, float r) { return smoothstep(r, r * 0.85, length(p - c)); }
float rbox(float2 p, float2 c, float2 s)
{
    float2 d = abs(p - c) - s;
    return smoothstep(0.01, -0.01, max(d.x, d.y));
}

struct VSIn { float3 pos : POSITION; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; };
VSOut VSMain(VSIn In)
{
    VSOut Out;
    Out.pos = mul(ViewProj, mul(World, float4(In.pos, 1.0)));
    Out.uv = In.uv;
    return Out;
}
float4 PSMain(VSOut In) : SV_Target
{
    float2 uv = In.uv;
    float t01 = frac(Time / Loop);
    float phase = t01 * TAU;
    float on = On;
    float fx = 0.0;

  float3 col=lerp(float3(0.42,0.62,0.34),float3(0.58,0.74,0.42),uv.y);
  float tree=0.0; float trunk=0.0;
  for (int i=0;i<34;i++) {
    float fi=float(i);
    float2 cell=float2(fmod(fi,6.0),floor(fi/6.0));
    float2 jitter=float2(hash21(float2(fi,11.0)),hash21(float2(fi,13.0)))-0.5;
    float2 good=(cell+0.5+jitter*0.45)/float2(6.0,6.0);
    float2 bad=float2(0.5,0.5)+(float2(hash21(float2(fi,21.0)),hash21(float2(fi,23.0)))-0.5)*0.75;
    float2 p=lerp(bad,good,on);
    float appear=smoothstep(fi/34.0,fi/34.0+0.08,t01*1.2);
    tree=max(tree,disc(uv,p+float2(0.0,0.035),0.045)*appear);
    trunk=max(trunk,rbox(uv,p-float2(0.0,0.03),float2(0.008,0.035))*appear);
  }
  col=lerp(col,float3(0.36,0.24,0.16),trunk);
  col=lerp(col,float3(0.16,0.42,0.22),tree);
  fx=on*tree;
    return float4(col, 1.0);
}

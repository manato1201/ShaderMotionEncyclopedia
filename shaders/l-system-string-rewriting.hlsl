// Lシステムの枝分かれ(HLSL / Shader Model 6.0)
// 世代が進むごとに枝を増やす最小形。デモ側は再帰で枝を生成し、こちらは世代ごとの出現で同じ考え方を示す。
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

  float3 col=lerp(float3(0.78,0.86,0.92),float3(0.94,0.96,0.94),uv.y);
  col=lerp(col,float3(0.45,0.62,0.38),rbox(uv,float2(0.5,0.08),float2(0.5,0.08)));
  float gen=lerp(0.0,7.0,smoothstep(0.05,0.85,t01));
  float branch=smoothstep(0.020,0.012,segd(uv,float2(0.5,0.10),float2(0.5,0.42)));
  float leaf=0.0;
  for (int i=0;i<24;i++) {
    float fi=float(i);
    float depth=1.0+floor(fi/6.0);
    float show=step(depth,gen)*on;
    float ang=(hash21(float2(fi,5.0))-0.5)*1.7;
    float2 base=float2(0.5+(hash21(float2(fi,9.0))-0.5)*0.34*depth*0.35,0.34+depth*0.11);
    float2 tip=base+float2(sin(ang),cos(ang))*(0.20-depth*0.025);
    branch=max(branch,smoothstep(0.014,0.008,segd(uv,base,tip))*show);
    leaf=max(leaf,disc(uv,tip,0.035)*show*step(2.5,depth));
  }
  col=lerp(col,float3(0.36,0.26,0.18),branch);
  col=lerp(col,float3(0.30,0.58,0.28),leaf*0.9);
  fx=on*max(branch,leaf);
    return float4(col, 1.0);
}

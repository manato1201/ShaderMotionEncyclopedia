// 斑点模様のスポットノイズ(HLSL / Shader Model 6.0)
// 核の格子 26×15、欠け率 32% で葉っぱ状の核を散らし、最大値で合成する斑点模様の最小形。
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

  float3 col=lerp(float3(0.82,0.84,0.86),float3(0.94,0.94,0.92),uv.y);
  float vase=smoothstep(0.20,0.17,abs(uv.x-0.5)*(1.0+0.5*sin(uv.y*5.0)))*smoothstep(0.08,0.14,uv.y)*smoothstep(0.92,0.84,uv.y);
  float2 g=float2(26.0,15.0);
  float2 id=floor(uv*g);
  float spot=0.0;
  for (int j=-1;j<=1;j++) for (int i=-1;i<=1;i++) {
    float2 cell=id+float2(float(i),float(j));
    float h=hash21(cell);
    if (h>0.32) {
      float2 c=(cell+0.5+(float2(hash21(cell+7.0),hash21(cell+13.0))-0.5)*0.6)/g;
      float2 q=(uv-c)*g;
      float leaf=length(float2(q.x*(1.0+max(q.y,0.0)*1.4),q.y*0.55));
      spot=max(spot,smoothstep(0.42,0.24,leaf));
    }
  }
  float3 glaze=lerp(float3(0.88,0.84,0.76),float3(0.10,0.28,0.38),spot*on);
  col=lerp(col,glaze,vase);
  fx=on*spot*vase;
    return float4(col, 1.0);
}

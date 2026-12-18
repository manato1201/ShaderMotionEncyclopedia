// 焦点距離と画角(24〜85mm)(HLSL / Shader Model 6.0)
// 撮影位置を固定し、焦点距離 24〜85mm に対応する倍率で街並みを拡大する最小形。off は 35mm 固定。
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

  float k=0.5-0.5*cos(phase);
  float focal=lerp(35.0,lerp(24.0,85.0,k),on);
  float zoom=focal/35.0;
  float2 p=(uv-float2(0.5,0.45))*float2(1.6,1.0)/zoom+float2(0.5,0.45);
  float3 col=lerp(float3(0.55,0.68,0.82),float3(0.85,0.88,0.90),p.y);
  for (int i=0;i<6;i++) {
    float x=0.08+float(i)*0.17;
    float h=0.28+0.22*hash21(float2(float(i),4.0));
    col=lerp(col,float3(0.62,0.55,0.48),rbox(p,float2(x,h*0.5+0.12),float2(0.065,h*0.5)));
  }
  col=lerp(col,float3(0.70,0.38,0.28),rbox(p,float2(0.5,0.55),float2(0.045,0.43)));
  col=lerp(col,float3(0.35,0.48,0.42),smoothstep(0.10,0.02,length((p-float2(0.5,1.02))*float2(1.0,1.8))));
  col=lerp(col,float3(0.42,0.44,0.46),rbox(p,float2(0.5,0.06),float2(0.6,0.06)));
  fx=on*clamp((focal-24.0)/61.0,0.15,1.0);
    return float4(col, 1.0);
}

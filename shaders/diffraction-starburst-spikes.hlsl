// 光条(スターバースト)(HLSL / Shader Model 6.0)
// 絞り羽根 8 枚に対応する 8 本の光条を、角度の cos(4θ) の冪で放射させる最小形。off は丸いハロだけ。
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

  float3 col = lerp(float3(0.03,0.05,0.12), float3(0.10,0.14,0.26), uv.y);
  for (int i=0;i<7;i++) {
    float x=0.08+float(i)*0.14;
    col=lerp(col,float3(0.05,0.07,0.13),rbox(uv,float2(x,0.24),float2(0.055,0.24+0.08*hash21(float2(float(i),1.0)))));
  }
  float2 c=float2(0.5,0.66);
  float2 q=(uv-c)*float2(1.6,1.0);
  float r=length(q);
  float ang=atan2(q.y,q.x);
  float len=0.34+0.08*sin(phase*2.0);
  float spike=pow(abs(cos(ang*4.0)),36.0)*smoothstep(len,0.02,r);
  float halo=exp(-r*r*28.0);
  col+=float3(1.0,0.82,0.55)*(halo*1.5+spike*1.3*on);
  col=lerp(col,float3(1.0,0.95,0.85),disc(uv,c,0.035));
  fx=on*spike;
    return float4(col, 1.0);
}

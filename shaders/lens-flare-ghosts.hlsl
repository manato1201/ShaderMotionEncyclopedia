// レンズフレアのゴースト像列(HLSL / Shader Model 6.0)
// 太陽と画面中心を結ぶ直線の反対側へ、倍率を変えてゴースト像 7 個を並べる最小形。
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

  float3 col=lerp(float3(0.16,0.12,0.30),float3(0.92,0.55,0.32),pow(uv.y,1.4));
  float ridge=0.30+0.08*sin(uv.x*9.0+1.0);
  col=lerp(col,float3(0.10,0.08,0.18),smoothstep(ridge+0.01,ridge-0.01,uv.y));
  float2 sun=float2(0.30+0.40*(0.5-0.5*cos(phase)),0.68+0.08*sin(phase));
  float2 center=float2(0.5,0.5);
  float ghost=0.0;
  for (int i=0;i<7;i++) {
    float k=0.45+float(i)*0.40;
    float2 g=center+(center-sun)*k;
    float r=0.035+float(i)*0.012;
    ghost=max(ghost,disc(uv,g,r)*(0.85-float(i)*0.09));
  }
  col+=float3(0.55,0.75,1.0)*ghost*0.8*on;
  float sd=length((uv-sun)*float2(1.6,1.0));
  col+=float3(1.0,0.75,0.42)*exp(-sd*sd*55.0)*1.8;
  col=lerp(col,float3(1.0,0.95,0.85),disc(uv,sun,0.045));
  fx=on*ghost;
    return float4(col, 1.0);
}

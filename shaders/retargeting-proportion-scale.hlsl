// 体格差リターゲット(歩幅の補正)(HLSL / Shader Model 6.0)
// 歩幅を脚長×0.92 に比例させ回転数を地面速度へ合わせる最小形。off は同じ歩幅をそのまま移す。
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

  float3 col=lerp(float3(0.70,0.80,0.90),float3(0.92,0.94,0.94),uv.y);
  float flow=frac(uv.x*8.0-t01*6.0);
  col=lerp(col,float3(0.45,0.46,0.48),rbox(uv,float2(0.5,0.12),float2(0.5,0.12))*(0.7+0.3*step(0.5,flow)));
  float fig=0.0; float fig2=0.0;
  for (int s=0;s<2;s++) {
    float tall=s==0?1.0:0.0;
    float leg=lerp(0.30,0.46,tall);
    float cx=lerp(0.72,0.30,tall);
    float stride=lerp(0.34,leg*0.92,on);
    float cad=lerp(3.0,1.55/max(stride,0.05)*0.28,on);
    float a=phase*cad;
    float2 hip=float2(cx,0.20+leg);
    float2 sho=hip+float2(0.02,leg*0.72);
    float f1=sin(a)*stride*0.5;
    float f2=sin(a+3.14159)*stride*0.5;
    float m=smoothstep(0.026,0.018,segd(uv,hip,sho));
    m=max(m,smoothstep(0.024,0.016,segd(uv,hip,float2(cx+f1,0.20))));
    m=max(m,smoothstep(0.024,0.016,segd(uv,hip,float2(cx+f2,0.20))));
    m=max(m,disc(uv,sho+float2(0.02,0.09),0.045));
    if (s==0) { fig=m; } else { fig2=m; }
  }
  col=lerp(col,float3(0.18,0.42,0.85),fig);
  col=lerp(col,float3(0.85,0.35,0.25),fig2);
  fx=on*max(fig,fig2);
    return float4(col, 1.0);
}

// ベジェイージングの速度変化(HLSL / Shader Model 6.0)
// cubic-bezier(0.42,0,0.18,1) を二分法で解いてボールの往復位置を決め、残像 9 個で速度分布を見せる最小形。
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

  float3 col = lerp(float3(0.72,0.78,0.86), float3(0.92,0.94,0.96), uv.y);
  col = lerp(col, float3(0.45,0.48,0.52), rbox(uv,float2(0.5,0.22),float2(0.5,0.06)));
  float leg = t01<0.5 ? t01*2.0 : (1.0-t01)*2.0;
  float lo=0.0; float hi=1.0;
  for (int i=0;i<16;i++) {
    float mid=(lo+hi)*0.5;
    float sx=3.0*(1.0-mid)*(1.0-mid)*mid*0.42+3.0*(1.0-mid)*mid*mid*0.18+mid*mid*mid;
    if (sx<leg) { lo=mid; } else { hi=mid; }
  }
  float s=(lo+hi)*0.5;
  float eased=3.0*(1.0-s)*s*s+s*s*s;
  float e = lerp(leg,eased,on);
  float x = t01<0.5 ? lerp(0.14,0.86,e) : lerp(0.86,0.14,e);
  float ghost=0.0;
  for (int iLp=1;iLp<10;iLp++) {
    float gu=frac(t01-float(iLp)*0.013);
    float gl=gu<0.5?gu*2.0:(1.0-gu)*2.0;
    float ge=lerp(gl,gl*gl*(3.0-2.0*gl),on);
    float gx=gu<0.5?lerp(0.14,0.86,ge):lerp(0.86,0.14,ge);
    ghost=max(ghost,disc(uv,float2(gx,0.36),0.055)*(1.0-float(iLp)*0.08));
  }
  col=lerp(col,float3(0.95,0.55,0.35),ghost*0.45);
  col=lerp(col,float3(0.85,0.25,0.18),disc(uv,float2(x,0.36),0.075));
  fx=on*(0.4+0.6*abs(e-leg)*3.0);
    return float4(col, 1.0);
}

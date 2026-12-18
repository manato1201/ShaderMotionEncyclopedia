// チェレンコフ放射(青く光るプール)(HLSL / Shader Model 6.0)
// β=0.90、屈折率 1.33 から cosθ=1/(nβ) で決まる約 33° の円錐を、粒子の後方へ引く最小形。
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

  float3 col = lerp(float3(0.01,0.05,0.14), float3(0.03,0.16,0.38), uv.y);
  for (int i=0;i<5;i++) {
    float x = 0.16+float(i)*0.17;
    col = lerp(col, float3(0.35,0.42,0.50), rbox(uv,float2(x,0.42),float2(0.028,0.36)));
  }
  float px = frac(t01*2.0);
  float2 p = float2(0.08+px*0.84, 0.62);
  float cone = 0.0;
  float2 q = uv-p;
  float ang = atan2(abs(q.y),-q.x);
  float behind = step(q.x,0.0)*smoothstep(0.45,0.05,length(q));
  cone = exp(-pow((ang-0.576)*9.0,2.0))*behind;
  float glow = disc(uv,p,0.035);
  col += (float3(0.25,0.55,1.0)*cone*1.4 + float3(0.7,0.9,1.0)*glow*1.8)*on;
  col = lerp(col, col*float3(0.7,0.8,1.1)+float3(0.0,0.03,0.10), on*0.6);
  fx = on*max(cone,glow);
    return float4(col, 1.0);
}

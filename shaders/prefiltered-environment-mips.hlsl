// 粗さでぼける環境反射(プリフィルタ)(HLSL / Shader Model 6.0)
// 粗さ 0.05〜0.90 の金属球 5 個で、粗いほど窓の映り込みが広くぼける最小形。参照ミップ段は粗さに対応させる。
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

  float3 col=lerp(float3(0.10,0.11,0.14),float3(0.28,0.32,0.40),uv.y);
  for (int i=0;i<5;i++) {
    float rough=lerp(0.05,0.05+float(i)*0.21,on);
    float2 c=float2(0.16+float(i)*0.17,0.48);
    float2 q=(uv-c)/0.075;
    float sphere=smoothstep(1.0,0.92,length(q));
    float3 n=float3(q.x,q.y,sqrt(max(0.0,1.0-dot(q,q))));
    float win=exp(-pow((n.x+0.35)*lerp(9.0,1.6,rough),2.0))*exp(-pow((n.y-0.35)*lerp(9.0,1.6,rough),2.0));
    float3 sphereCol=float3(0.35,0.38,0.44)*(0.35+0.65*max(n.z,0.0))+float3(0.85,0.92,1.0)*win;
    col=lerp(col,sphereCol,sphere);
    col=lerp(col,float3(0.16,0.17,0.20),rbox(uv,float2(c.x,0.30),float2(0.055,0.10)));
  }
  fx=on*0.8;
    return float4(col, 1.0);
}

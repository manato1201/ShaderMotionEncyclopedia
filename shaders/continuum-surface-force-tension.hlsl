// 水滴の表面張力(HLSL / Shader Model 6.0)
// on では水滴が球に近く戻り小滴 4 個が吸い寄せられて合体し、off では平たく広がる最小形。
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

  float3 col = lerp(float3(0.20,0.38,0.20), float3(0.42,0.62,0.34), uv.y);
  float wob = sin(phase*3.0)*0.05;
  float2 c = float2(0.5,0.52);
  float2 d = uv-c;
  float aspect = lerp(1.55,1.0,on);
  float drop = smoothstep(0.24,0.21,length(d*float2(aspect,1.0-wob*on)));
  float small = 0.0;
  for (int i=0;i<4;i++) {
    float fi=float(i);
    float2 from = float2(0.14+0.24*fi, 0.24+0.10*hash21(float2(fi,2.0)));
    float2 pos = lerp(from, c, on*smoothstep(0.15+fi*0.13,0.55+fi*0.13,t01));
    small = max(small, disc(uv,pos,0.045));
  }
  col = lerp(col, float3(0.55,0.78,0.92), max(drop,small)*0.85);
  col += float3(0.9,0.9,0.9)*disc(uv,c+float2(-0.07,0.09),0.045)*0.7;
  fx = on*drop;
    return float4(col, 1.0);
}

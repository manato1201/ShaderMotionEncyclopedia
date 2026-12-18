// 編集モードへの切替(HLSL / Shader Model 6.0)
// 編集モードでツールバー・選択枠・スライダーが現れ、off では小さな点だけが変わる最小形。切替は約 0.8 秒。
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

  float3 col=lerp(float3(0.85,0.87,0.90),float3(0.95,0.95,0.95),uv.y);
  col=lerp(col,float3(0.14,0.15,0.18),rbox(uv,float2(0.5,0.52),float2(0.38,0.42)));
  col=lerp(col,float3(0.55,0.72,0.88),rbox(uv,float2(0.44,0.55),float2(0.30,0.30)));
  col=lerp(col,float3(0.35,0.55,0.35),rbox(uv,float2(0.44,0.36),float2(0.30,0.11)));
  float amt=smoothstep(0.36,0.46,t01)-smoothstep(0.82,0.92,t01);
  float edit=clamp(amt,0.0,1.0);
  float ui=edit*on;
  col=lerp(col,float3(0.22,0.25,0.32),rbox(uv,float2(lerp(0.95,0.80,ui),0.52),float2(0.07,0.36))*ui);
  float frame=max(rbox(uv,float2(0.44,0.72),float2(0.20,0.012)),rbox(uv,float2(0.44,0.38),float2(0.20,0.012)));
  col=lerp(col,float3(1.0,0.82,0.35),frame*ui);
  for (int i=0;i<3;i++) {
    col=lerp(col,float3(0.35,0.38,0.44),rbox(uv,float2(0.44,0.24-float(i)*0.06),float2(0.28,0.014))*ui);
  }
  col=lerp(col,float3(1.0,0.82,0.35),disc(uv,float2(0.84,0.90),0.022)*edit);
  fx=on*edit;
    return float4(col, 1.0);
}

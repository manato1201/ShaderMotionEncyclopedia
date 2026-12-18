// 葉影の切り抜き(アルファテスト影)(HLSL / Shader Model 6.0)
// 葉カードの影を、on ではアルファで切り抜いた葉形、off では四角い板の影として地面に落とす最小形。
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

  float3 col = lerp(float3(0.55,0.62,0.45), float3(0.75,0.80,0.62), uv.y);
  float sway = sin(phase*2.0)*0.02;
  float shadow = 0.0; float leaf = 0.0;
  for (int i=0;i<12;i++) {
    float fi = float(i);
    float2 c = float2(0.12+0.76*hash21(float2(fi,3.0)), 0.62+0.30*hash21(float2(fi,7.0)));
    float2 d = (uv-c-float2(sway,0.0))*float2(1.4,1.0);
    leaf = max(leaf, smoothstep(0.075,0.06,length(d)));
    float2 sc = c+float2(0.10,-0.42);
    float2 sd = (uv-sc-float2(sway,0.0))*float2(1.4,1.0);
    float cut = smoothstep(0.075,0.06,length(sd));
    float solid = rbox(uv, sc+float2(sway,0.0), float2(0.055,0.075));
    shadow = max(shadow, lerp(solid, cut, on));
  }
  col = lerp(col, float3(0.16,0.20,0.14), shadow*0.75);
  col = lerp(col, float3(0.16,0.42,0.20), leaf);
  fx = on*shadow;
    return float4(col, 1.0);
}

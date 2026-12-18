// 水底の光の網(コースティクス)(HLSL / Shader Model 6.0)
// GLSL 版と同じ考え方: ノイズの勾配が小さいほど大きくなる値で明るい筋を作る。光の計算は簡略化している。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer Params : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float Time;
    float Scale;
    float Gain;
    float On;
    float3 BaseColor;
    float Loop;
};

struct VSIn
{
    float3 pos : POSITION;
    float2 uv  : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 uv  : TEXCOORD0;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    o.pos = mul(ViewProj, mul(World, float4(v.pos, 1.0)));
    o.uv = v.uv;
    return o;
}

float Hash(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return frac((p3.x + p3.y) * p3.z);
}

float ValueNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    float2 u = f * f * (3.0 - 2.0 * f);
    float a = lerp(Hash(i), Hash(i + float2(1, 0)), u.x);
    float b = lerp(Hash(i + float2(0, 1)), Hash(i + float2(1, 1)), u.x);
    return lerp(a, b, u.y);
}

// 動く母点の細胞の境目に光が集まる。母点はループ 1 周で元の位置へ戻る
float2 cellPoint(float2 c, float ph) {
  float2 h = float2(frac(sin(dot(c, float2(127.1, 311.7))) * 43758.5453), frac(sin(dot(c, float2(269.5, 183.3))) * 43758.5453));
  return 0.5 + 0.38 * sin(ph + 6.2831853 * h);
}
float cellEdge(float2 p, float ph) {
  float2 i = floor(p);
  float2 f = frac(p);
  float f1 = 8.0, f2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      float2 g = float2(float(x), float(y));
      float d = length(g + cellPoint(i + g, ph) - f);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; }
    }
  }
  return f2 - f1;
}
float caustic(float2 p, float t) {
  float ph = t / Loop * 6.2831853;
  float2 warp = float2(sin(p.y * 1.7 + ph), cos(p.x * 1.5 - ph)) * 0.18;
  float a = pow(1.0 - smoothstep(0.0, 0.3, cellEdge(p + warp, ph)), 3.0);
  float b = pow(1.0 - smoothstep(0.0, 0.36, cellEdge(p * 1.63 - warp + 7.3, -ph)), 3.0);
  return a * 1.5 + b * 0.55 + a * b * 2.0;
}

float4 PSMain(VSOut i) : SV_Target
{
    float3 col = BaseColor * 0.55;
    float web = caustic(i.uv * Scale, Time);
    col += float3(0.75, 0.93, 0.98) * web * Gain * On;
    return float4(col, 1.0);
}

// 曲線で操る尻尾・背骨(スプラインIK)(HLSL / Shader Model 6.0)
// 3次ベジェ曲線上の位置と接線で関節列を配置するスプラインIKの芯。曲線の形を整えるだけで全体が滑らかに曲がる。offは制御点列の折れ線。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain
cbuffer PerObject : register(b0)
{
    float4x4 World; float4x4 ViewProj;
    float Time; float Loop; float On; float Amount;
    float3 ColorA; float _pad0; float3 ColorB; float _pad1; float3 ColorC; float _pad2;
};

static const float TAU = 6.28318530718;
float hash21(float2 p) { p = frac(p * float2(123.34, 345.45)); p += dot(p, p + 34.345); return frac(p.x * p.y); }
float noise2(float2 p) {
  float2 i = floor(p); float2 f = frac(p); float2 u = f * f * (3.0 - 2.0 * f);
  return lerp(lerp(hash21(i), hash21(i + float2(1.0, 0.0)), u.x),
             lerp(hash21(i + float2(0.0, 1.0)), hash21(i + float2(1.0, 1.0)), u.x), u.y);
}
float fbm2(float2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise2(p); p = p * 2.03 + float2(17.3, 9.1); a *= 0.5; }
  return v;
}

struct VSIn { float3 pos : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
struct VSOut { float4 pos : SV_Position; float2 uv : TEXCOORD0; float3 normalW : TEXCOORD1; };
VSOut VSMain(VSIn v)
{
    VSOut o; o.uv = v.uv;
    float2 uv = v.uv;
    float2 p = uv - 0.5;
    float ph = frac(Time / Loop);
    float on = On;
    float amt = Amount;
    float3 colA = ColorA; float3 colB = ColorB; float3 colC = ColorC;
    float value = 0.0; float3 col = colA; float3 disp = float3(0.0, 0.0, 0.0);
    float2 c0 = float2(-0.45, -0.25); float2 c3 = float2(0.45, 0.22);
    float2 c1 = float2(-0.15, 0.30 + 0.18 * sin(TAU * ph));
    float2 c2 = float2(0.18, -0.28 + 0.18 * cos(TAU * ph));
    float t = uv.x;
    float2 curve = pow(1.0 - t, 3.0) * c0 + 3.0 * pow(1.0 - t, 2.0) * t * c1
               + 3.0 * (1.0 - t) * t * t * c2 + pow(t, 3.0) * c3;
    float2 tangent = 3.0 * pow(1.0 - t, 2.0) * (c1 - c0)
                 + 6.0 * (1.0 - t) * t * (c2 - c1) + 3.0 * t * t * (c3 - c2);
    float2 poly = (t < 0.34) ? lerp(c0, c1, t / 0.34)
              : (t < 0.67) ? lerp(c1, c2, (t - 0.34) / 0.33)
                           : lerp(c2, c3, (t - 0.67) / 0.33);   // off: 折れ線
    float2 spine = lerp(poly, curve, on);
    float distCurve = abs(p.y - spine.y);
    float chain = exp(-distCurve * 26.0);
    float joints = smoothstep(0.06, 0.02, abs(frac(t * 16.0) - 0.5));
    col = lerp(colA, colB, uv.y);
    col += colC * chain * (0.45 + 0.55 * joints) * amt;
    value = length(tangent) * 0.4 + chain * 0.4;
    disp = float3(0.0, (spine.y - 0.0) * 0.35, 0.0);
    float4 world = mul(World, float4(v.pos + disp, 1.0));
    o.pos = mul(ViewProj, world);
    o.normalW = normalize(mul((float3x3)World, v.normal));
    return o;
}
float4 PSMain(VSOut i) : SV_Target
{
    float2 uv = i.uv;
    float2 p = uv - 0.5;
    float ph = frac(Time / Loop);
    float on = On;
    float amt = Amount;
    float3 colA = ColorA; float3 colB = ColorB; float3 colC = ColorC;
    float value = 0.0; float3 col = colA; float3 disp = float3(0.0, 0.0, 0.0);
    float2 c0 = float2(-0.45, -0.25); float2 c3 = float2(0.45, 0.22);
    float2 c1 = float2(-0.15, 0.30 + 0.18 * sin(TAU * ph));
    float2 c2 = float2(0.18, -0.28 + 0.18 * cos(TAU * ph));
    float t = uv.x;
    float2 curve = pow(1.0 - t, 3.0) * c0 + 3.0 * pow(1.0 - t, 2.0) * t * c1
               + 3.0 * (1.0 - t) * t * t * c2 + pow(t, 3.0) * c3;
    float2 tangent = 3.0 * pow(1.0 - t, 2.0) * (c1 - c0)
                 + 6.0 * (1.0 - t) * t * (c2 - c1) + 3.0 * t * t * (c3 - c2);
    float2 poly = (t < 0.34) ? lerp(c0, c1, t / 0.34)
              : (t < 0.67) ? lerp(c1, c2, (t - 0.34) / 0.33)
                           : lerp(c2, c3, (t - 0.67) / 0.33);   // off: 折れ線
    float2 spine = lerp(poly, curve, on);
    float distCurve = abs(p.y - spine.y);
    float chain = exp(-distCurve * 26.0);
    float joints = smoothstep(0.06, 0.02, abs(frac(t * 16.0) - 0.5));
    col = lerp(colA, colB, uv.y);
    col += colC * chain * (0.45 + 0.55 * joints) * amt;
    value = length(tangent) * 0.4 + chain * 0.4;
    disp = float3(0.0, (spine.y - 0.0) * 0.35, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}

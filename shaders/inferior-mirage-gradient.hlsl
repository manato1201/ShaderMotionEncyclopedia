// 下位蜃気楼(路面の水たまり)(HLSL / Shader Model 6.0)
// 地表近くの屈折率勾配で光線が上へ曲がり、空が路面に映る下位蜃気楼の芯。地平線より下で空色を鏡像サンプルし、かすめ角で強める。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float horizon = 0.46;
    float below = smoothstep(horizon, horizon - 0.25, uv.y);   // 路面側
    float wobble = sin(uv.x * 46.0 + TAU * ph * 2.0) * 0.012 * below; // 熱の揺らぎ
    float2 mirrorUv = float2(uv.x + wobble, 2.0 * horizon - uv.y); // 鏡像の空を引く
    float3 sky = lerp(colB, colC, clamp(mirrorUv.y, 0.0, 1.0));
    float3 road = lerp(colA * 0.55, colA, uv.y);
    road *= 0.85 + 0.15 * smoothstep(0.02, 0.0, abs(frac(uv.x * 6.0) - 0.5));
    float graze = below * smoothstep(0.05, 0.42, horizon - uv.y); // 遠くほど水面らしく
    float mirage = graze * amt * on;
    col = lerp(road, sky, mirage);
    col = lerp(col, sky, smoothstep(horizon, horizon + 0.02, uv.y));
    value = mirage;
    disp = float3(0.0, 0.0, 0.0);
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
    float horizon = 0.46;
    float below = smoothstep(horizon, horizon - 0.25, uv.y);   // 路面側
    float wobble = sin(uv.x * 46.0 + TAU * ph * 2.0) * 0.012 * below; // 熱の揺らぎ
    float2 mirrorUv = float2(uv.x + wobble, 2.0 * horizon - uv.y); // 鏡像の空を引く
    float3 sky = lerp(colB, colC, clamp(mirrorUv.y, 0.0, 1.0));
    float3 road = lerp(colA * 0.55, colA, uv.y);
    road *= 0.85 + 0.15 * smoothstep(0.02, 0.0, abs(frac(uv.x * 6.0) - 0.5));
    float graze = below * smoothstep(0.05, 0.42, horizon - uv.y); // 遠くほど水面らしく
    float mirage = graze * amt * on;
    col = lerp(road, sky, mirage);
    col = lerp(col, sky, smoothstep(horizon, horizon + 0.02, uv.y));
    value = mirage;
    disp = float3(0.0, 0.0, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}

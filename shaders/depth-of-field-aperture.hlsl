// 被写界深度（絞りで前後のぼけを変える）(HLSL / Shader Model 6.0)
// 錯乱円(CoC)=絞り×|深度-焦点距離|/深度でぼけ量を決め、鮮明像とぼけた像を混ぜる被写界深度の芯。uv.yが深度、焦点は列を往復する。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float depth = lerp(0.8, 5.2, uv.y);                         // 手前..奥
    float focus = lerp(1.2, 4.6, 0.5 + 0.5 * sin(TAU * ph));    // 焦点の往復
    float aperture = 0.55 * amt;                               // F1.8相当の開き
    float coc = aperture * abs(depth - focus) / depth;         // 錯乱円の大きさ
    coc *= on;                                                 // off: 絞り込み=全鮮明
    float2 cell = floor(uv * float2(14.0, 9.0));
    float2 cellC = (cell + 0.5) / float2(14.0, 9.0);
    float flower = smoothstep(0.035, 0.020, length(uv - cellC));
    float3 sharp = lerp(colA, colC, flower);
    sharp = lerp(sharp, colB, hash21(cell) * 0.35);
    float3 blurred = lerp(colA, colB, uv.y) * 0.9;                // ぼけ=近傍の平均色
    col = lerp(sharp, blurred, clamp(coc * 2.2, 0.0, 1.0));
    value = coc;
    disp = float3(0.0, 0.0, -depth * 0.03);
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
    float depth = lerp(0.8, 5.2, uv.y);                         // 手前..奥
    float focus = lerp(1.2, 4.6, 0.5 + 0.5 * sin(TAU * ph));    // 焦点の往復
    float aperture = 0.55 * amt;                               // F1.8相当の開き
    float coc = aperture * abs(depth - focus) / depth;         // 錯乱円の大きさ
    coc *= on;                                                 // off: 絞り込み=全鮮明
    float2 cell = floor(uv * float2(14.0, 9.0));
    float2 cellC = (cell + 0.5) / float2(14.0, 9.0);
    float flower = smoothstep(0.035, 0.020, length(uv - cellC));
    float3 sharp = lerp(colA, colC, flower);
    sharp = lerp(sharp, colB, hash21(cell) * 0.35);
    float3 blurred = lerp(colA, colB, uv.y) * 0.9;                // ぼけ=近傍の平均色
    col = lerp(sharp, blurred, clamp(coc * 2.2, 0.0, 1.0));
    value = coc;
    disp = float3(0.0, 0.0, -depth * 0.03);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}

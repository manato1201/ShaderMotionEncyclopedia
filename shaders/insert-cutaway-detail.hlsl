// 挿入画(手元の寄り)(HLSL / Shader Model 6.0)
// 全景から手元の細部へカットして寄る挿入画の芯。寄り区間だけサンプル座標を時計中心へ拡大し、細部と時刻を読ませる。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float insert = smoothstep(0.38, 0.46, ph) * (1.0 - smoothstep(0.70, 0.78, ph));
    float zoom = lerp(1.0, 3.2, insert * on);                   // off: 寄らない
    float2 clockC = float2(0.62, 0.42);
    float2 q = clockC + (uv - clockC) / zoom;                    // 寄りのサンプル座標
    float face = smoothstep(0.13, 0.12, length(q - clockC));
    float handAng = TAU * frac(ph * 2.0);
    float2 handTip = clockC + float2(sin(handAng), cos(handAng)) * 0.09;
    float hand = smoothstep(0.012, 0.006, length(q - lerp(clockC, handTip, 0.5)));
    float key = smoothstep(0.05, 0.04, length(q - float2(0.40, 0.36)));
    col = lerp(colA, colB, q.y);
    col = lerp(col, float3(0.95, 0.93, 0.85), face);
    col = lerp(col, colC, max(hand, key));
    value = zoom * 0.3 + face * 0.4;
    disp = float3(0.0, 0.0, (zoom - 1.0) * 0.04 * amt);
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
    float insert = smoothstep(0.38, 0.46, ph) * (1.0 - smoothstep(0.70, 0.78, ph));
    float zoom = lerp(1.0, 3.2, insert * on);                   // off: 寄らない
    float2 clockC = float2(0.62, 0.42);
    float2 q = clockC + (uv - clockC) / zoom;                    // 寄りのサンプル座標
    float face = smoothstep(0.13, 0.12, length(q - clockC));
    float handAng = TAU * frac(ph * 2.0);
    float2 handTip = clockC + float2(sin(handAng), cos(handAng)) * 0.09;
    float hand = smoothstep(0.012, 0.006, length(q - lerp(clockC, handTip, 0.5)));
    float key = smoothstep(0.05, 0.04, length(q - float2(0.40, 0.36)));
    col = lerp(colA, colB, q.y);
    col = lerp(col, float3(0.95, 0.93, 0.85), face);
    col = lerp(col, colC, max(hand, key));
    value = zoom * 0.3 + face * 0.4;
    disp = float3(0.0, 0.0, (zoom - 1.0) * 0.04 * amt);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}

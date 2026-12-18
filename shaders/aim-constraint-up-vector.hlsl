// 目標を向き続けるエイム拘束(HLSL / Shader Model 6.0)
// 目標方向をforwardとし、up基準からright=normalize(cross(up,forward))、真のup=cross(forward,right)を作ってロールを0に保つエイム拘束の芯。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float3 target = float3(cos(TAU * ph) * 1.6, 0.55 + 0.35 * sin(TAU * ph * 2.0), sin(TAU * ph) * 1.6);
    float3 desired = normalize(target);
    float3 forward = normalize(lerp(float3(0.0, 0.15, 1.0), desired, on)); // off: 正面固定
    float3 upRef = float3(0.0, 1.0, 0.0);
    float3 right = normalize(cross(upRef, forward));
    float3 trueUp = cross(forward, right);                       // ロール0の基底
    float roll = trueUp.x;                                     // 常に0付近
    float align = dot(forward, desired);                       // 向きの一致度
    float yaw = atan2(forward.x, forward.z);
    float2 dial = float2(sin(yaw), cos(yaw)) * 0.30;
    float marker = smoothstep(0.09, 0.07, length(p - dial));
    float fin = smoothstep(0.03, 0.0, abs(p.x)) * smoothstep(0.05, 0.30, p.y); // 背びれ=真上
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, max(marker, fin * on));
    value = align * 0.5 + 0.5 + roll * 0.0;
    disp = float3(forward.x, forward.y, 0.0) * 0.22 * amt;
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
    float3 target = float3(cos(TAU * ph) * 1.6, 0.55 + 0.35 * sin(TAU * ph * 2.0), sin(TAU * ph) * 1.6);
    float3 desired = normalize(target);
    float3 forward = normalize(lerp(float3(0.0, 0.15, 1.0), desired, on)); // off: 正面固定
    float3 upRef = float3(0.0, 1.0, 0.0);
    float3 right = normalize(cross(upRef, forward));
    float3 trueUp = cross(forward, right);                       // ロール0の基底
    float roll = trueUp.x;                                     // 常に0付近
    float align = dot(forward, desired);                       // 向きの一致度
    float yaw = atan2(forward.x, forward.z);
    float2 dial = float2(sin(yaw), cos(yaw)) * 0.30;
    float marker = smoothstep(0.09, 0.07, length(p - dial));
    float fin = smoothstep(0.03, 0.0, abs(p.x)) * smoothstep(0.05, 0.30, p.y); // 背びれ=真上
    col = lerp(colA, colB, uv.y);
    col = lerp(col, colC, max(marker, fin * on));
    value = align * 0.5 + 0.5 + roll * 0.0;
    disp = float3(forward.x, forward.y, 0.0) * 0.22 * amt;
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}

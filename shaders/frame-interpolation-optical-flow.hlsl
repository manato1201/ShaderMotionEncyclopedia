// オプティカルフロー補間(中間フレーム生成)(HLSL / Shader Model 6.0)
// 推定した動きベクトル(flow)で前後フレームを中間時刻へワープして混ぜるオプティカルフロー補間の芯。offは近いフレームをそのまま出す零次ホールド。GLSL 版と同じ計算を定数バッファ+頂点/ピクセルシェーダーで書いたもの。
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
    float2 flow = float2(0.38, 0.06) * amt;                        // 1フレーム分の移動量
    float alpha = frac(ph * 4.0);                             // 中間時刻 0..1
    float2 c0 = float2(0.30, 0.48); float2 c1 = c0 + flow;           // 前フレーム/次フレームの円盤
    float2 q0 = uv - flow * alpha;                               // 前フレームを alpha 進める
    float2 q1 = uv + flow * (1.0 - alpha);                       // 次フレームを戻す
    float d0 = smoothstep(0.16, 0.14, length(q0 - c0));
    float d1 = smoothstep(0.16, 0.14, length(q1 - c1));
    float interp = (1.0 - alpha) * d0 + alpha * d1;
    float hold = (alpha < 0.5) ? smoothstep(0.16, 0.14, length(uv - c0))
                               : smoothstep(0.16, 0.14, length(uv - c1));
    float mask = lerp(hold, interp, on);
    col = lerp(colA, colC, mask);
    col = lerp(col, colB, smoothstep(0.02, 0.0, abs(uv.y - 0.20)) * 0.6); // 地面の線
    value = mask;
    disp = float3(flow.x * (alpha - 0.5) * 0.25 * on, 0.0, 0.0);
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
    float2 flow = float2(0.38, 0.06) * amt;                        // 1フレーム分の移動量
    float alpha = frac(ph * 4.0);                             // 中間時刻 0..1
    float2 c0 = float2(0.30, 0.48); float2 c1 = c0 + flow;           // 前フレーム/次フレームの円盤
    float2 q0 = uv - flow * alpha;                               // 前フレームを alpha 進める
    float2 q1 = uv + flow * (1.0 - alpha);                       // 次フレームを戻す
    float d0 = smoothstep(0.16, 0.14, length(q0 - c0));
    float d1 = smoothstep(0.16, 0.14, length(q1 - c1));
    float interp = (1.0 - alpha) * d0 + alpha * d1;
    float hold = (alpha < 0.5) ? smoothstep(0.16, 0.14, length(uv - c0))
                               : smoothstep(0.16, 0.14, length(uv - c1));
    float mask = lerp(hold, interp, on);
    col = lerp(colA, colC, mask);
    col = lerp(col, colB, smoothstep(0.02, 0.0, abs(uv.y - 0.20)) * 0.6); // 地面の線
    value = mask;
    disp = float3(flow.x * (alpha - 0.5) * 0.25 * on, 0.0, 0.0);
    float ndl = max(dot(normalize(i.normalW), normalize(float3(-0.4, 0.8, 0.5))), 0.0);
    return float4(col * (0.82 + 0.18 * ndl), 1.0);
}

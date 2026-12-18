// 血しぶき(HLSL / Shader Model 6.0)
// 壁の板に、放射状へ飛んで落ちる飛沫 42 粒と、着弾後に濃くなって薄れる染みを描く。
// 位相は 5 秒で一周し、頭と尻が一致する。uOn = 0 ではきれいな壁になる。
// Three.js の ShaderMaterial 用。光と霧の uniform は舞台と共通。
// エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)。Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3 CameraPos;
    float _padCam;
    float Time;
    float Loop;
    float On;
    float Amount;
    float3 LightDir;
    float _pad_LightDir;
    float3 LightColor;
    float _pad_LightColor;
    float3 SkyColor;
    float _pad_SkyColor;
    float3 GroundColor;
    float _pad_GroundColor;
    float3 FogColor;
    float _pad_FogColor;
    float FogNear;
    float FogFar;
};

struct VSIn
{
    float3 pos : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
};

struct VSOut
{
    float4 pos : SV_Position;
    float2 local : TEXCOORD0;
    float2 uv : TEXCOORD1;
    float3 localPos : TEXCOORD2;
    float3 normalW : TEXCOORD3;
    float3 posW : TEXCOORD4;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.local = v.pos.xy;
    o.uv = v.uv;
    o.localPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float hash21(float2 p) {
  float3 p3 = frac(float3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return frac((p3.x + p3.y) * p3.z);
}
float vnoise(float2 p) {
  float2 i = floor(p);
  float2 f = frac(p);
  float2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + float2(1.0, 0.0));
  float c = hash21(i + float2(0.0, 1.0));
  float d = hash21(i + float2(1.0, 1.0));
  return lerp(lerp(a, b, u.x), lerp(c, d, u.x), u.y);
}
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}
float3 applyFog(float3 col, float depth) {
  float f = clamp((depth - FogNear) / (FogFar - FogNear), 0.0, 1.0);
  return lerp(col, FogColor, f);
}

float4 PSMain(VSOut i) : SV_Target {
  float2 p = i.local; // x: -1.5..1.5 / y: -0.95..0.95。着弾点は原点
  float ph = frac(Time / Loop + 0.18); // 0 で着弾。代表コマで飛沫が見えるよう位相をずらす
  // 壁: 淡いコンクリート
  float wallNoise = fbm(p * 3.0);
  float3 col = float3(0.62, 0.60, 0.56) * (0.85 + 0.3 * wallNoise);
  float3 blood = float3(0.42, 0.03, 0.05);
  float stainAge = smoothstep(0.02, 0.22, ph) * (1.0 - smoothstep(0.78, 0.98, ph));
  // 中心の染み: ノイズで縁を崩す
  float centerD = length(p * float2(1.0, 1.25)) + (fbm(p * 4.5 + 9.0) - 0.5) * 0.35;
  float center = smoothstep(0.34, 0.12, centerD) * stainAge;
  col = lerp(col, blood, clamp(center, 0.0, 1.0) * On * Amount);
  // 染みの点々: 格子ごとに 1 点、着弾点に近いほど濃い
  float2 cell = floor(p * 9.0);
  float2 cellUv = frac(p * 9.0) - 0.5;
  float2 jitter = float2(hash21(cell), hash21(cell + 31.0)) - 0.5;
  float dotD = length(cellUv - jitter * 0.7);
  float dotR = 0.05 + 0.16 * hash21(cell + 57.0) * exp(-length(p) * 1.6);
  float dots = smoothstep(dotR, dotR * 0.4, dotD) * stainAge * step(hash21(cell + 71.0), 0.75);
  col = lerp(col, blood * 0.9, clamp(dots, 0.0, 1.0) * On * Amount);
  // 垂れ: 中心から下へ伸びる筋
  float drip = smoothstep(0.05, 0.0, abs(p.x + (fbm(float2(p.y * 6.0, 2.0)) - 0.5) * 0.08))
             * smoothstep(0.0, -0.25, p.y) * smoothstep(-0.75, -0.3, p.y) * stainAge;
  col = lerp(col, blood * 0.85, clamp(drip, 0.0, 1.0) * On * Amount * 0.8);
  // 飛沫: 42 粒が放射状へ飛び、重力で落ちる(ph 0..0.45)
  float fly = clamp(ph / 0.45, 0.0, 1.0);
  for (int iLp = 0; iLp < 42; iLp++) {
    float fi = float(iLp);
    float ang = hash21(float2(fi, 3.0)) * 6.2831853;
    float speed = 0.5 + hash21(float2(fi, 7.0)) * 1.5;
    float2 vel = float2(cos(ang), sin(ang)) * speed;
    float2 pos = vel * fly * 0.55 + float2(0.0, -1.1 * fly * fly);
    float r = 0.012 + hash21(float2(fi, 11.0)) * 0.02;
    float d = length(p - pos);
    float a = smoothstep(r, r * 0.4, d) * (1.0 - smoothstep(0.8, 1.0, fly));
    col = lerp(col, blood * 1.15, clamp(a, 0.0, 1.0) * On * Amount);
  }
  float shade = 0.75 + 0.25 * max(dot(normalize(i.normalW), normalize(LightDir)), 0.0);
  col *= shade;
  col = applyFog(col, distance(CameraPos, i.posW));
  return float4(col, 1.0);
}


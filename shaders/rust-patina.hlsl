// 錆(HLSL / Shader Model 6.0)
// 鋼板の板にノイズの斑とリベット下の垂れ筋で錆を広げ、錆の部分だけ光沢を落とす。
// 光の往復は 6 秒で一周し、頭と尻が一致する。uOn = 0 ではきれいな鋼板になる。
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
    float Rust;
    float Streak;
    float3 SteelColor;
    float _pad_SteelColor;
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
  float2 p = i.local; // x: -1.1..1.1 / y: -0.75..0.75
  // 錆の斑: 大きな広がりと細かい粒
  float patch = fbm(p * 2.6 + 4.0) * 0.72 + fbm(p * 9.0) * 0.28;
  float rustMask = smoothstep(1.0 - Rust, 1.08 - Rust, patch);
  // 垂れ筋: リベット 4 か所の下へ伸びる
  float streak = 0.0;
  for (int iLp = 0; iLp < 4; iLp++) {
    float fi = float(iLp);
    float2 rivet = float2(-0.82 + fi * 0.55, 0.55);
    float dx = abs(p.x - rivet.x + (fbm(float2(p.y * 5.0, fi * 3.0)) - 0.5) * 0.05);
    float below = smoothstep(rivet.y, rivet.y - 0.15, p.y) * smoothstep(rivet.y - 1.15, rivet.y - 0.4, p.y);
    streak = max(streak, smoothstep(0.055, 0.0, dx) * below);
  }
  rustMask = clamp(rustMask + streak * Streak * 0.85, 0.0, 1.0) * On;
  float3 steel = SteelColor * (0.9 + 0.2 * fbm(p * 22.0));
  float3 rust = lerp(float3(0.36, 0.18, 0.09), float3(0.55, 0.29, 0.14), fbm(p * 14.0 + 8.0));
  float3 col = lerp(steel, rust, rustMask);
  // 光: 鋼だけが光沢を持ち、錆は鈍い。光の向きは 6 秒で往復する
  float ph = Time / Loop;
  float3 L = normalize(float3(sin(ph * 6.2831853) * 0.7, 0.65, 0.75));
  float3 N = normalize(i.normalW);
  float3 V = normalize(CameraPos - i.posW);
  float ndl = max(dot(N, L), 0.0);
  float3 H = normalize(L + V);
  float spec = pow(max(dot(N, H), 0.0), 42.0) * (1.0 - rustMask) * 0.9;
  col = col * (0.32 + 0.85 * ndl) + spec * LightColor * 0.35;
  col = applyFog(col, distance(CameraPos, i.posW));
  return float4(col, 1.0);
}


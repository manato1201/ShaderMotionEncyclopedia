// インクが広がって現れる(HLSL / Shader Model 6.0)
// GLSL 版の芯の計算を、エンジンに依存しない形(定数バッファ+頂点/ピクセルシェーダー)で書く(霧は省略)。
// Unity・Unreal では行列と光の受け取り方をそれぞれの流儀に置き換える。dxc 未実行のため verified は false。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerObject : register(b0)
{
    float4x4 World;
    float4x4 ViewProj;
    float3   CameraPos;
    float    _pad0;
    float    Progress;
    float    NoiseAmp;
    float    NoiseScale;
    float    WetWidth;
    float    Time;
    float3   SeedDir;
    float    _pad5;
    float3   InkColor;
    float    _pad6;
    float3   WetColor;
    float    _pad7;
    float3   LightDir;
    float    _pad1;
    float3   LightColor;
    float    _pad2;
    float3   SkyColor;
    float    _pad3;
    float3   GroundColor;
    float    _pad4;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 objPos  : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 posW    : TEXCOORD2;
};

VSOut VSMain(VSIn v)
{
    VSOut o;
    float4 world = mul(World, float4(v.pos, 1.0));
    o.pos = mul(ViewProj, world);
    o.objPos = v.pos;
    o.normalW = normalize(mul((float3x3)World, v.normal));
    o.posW = world.xyz;
    return o;
}

float Hash13(float3 p) {
  p = frac(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return frac((p.x + p.y) * p.z);
}
float ValueNoise(float3 p) {
  float3 i = floor(p);
  float3 f = frac(p);
  float3 u = f * f * (3.0 - 2.0 * f);
  float a = lerp(Hash13(i), Hash13(i + float3(1, 0, 0)), u.x);
  float b = lerp(Hash13(i + float3(0, 1, 0)), Hash13(i + float3(1, 1, 0)), u.x);
  float c = lerp(Hash13(i + float3(0, 0, 1)), Hash13(i + float3(1, 0, 1)), u.x);
  float d = lerp(Hash13(i + float3(0, 1, 1)), Hash13(i + float3(1, 1, 1)), u.x);
  return lerp(lerp(a, b, u.y), lerp(c, d, u.y), u.z);
}
float Fbm(float3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * ValueNoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.9375;
}

float3 Shade(float3 base, float3 N, float3 posW, float specPow, float specAmt)
{
    float3 V = normalize(CameraPos - posW);
    float3 H = normalize(LightDir + V);
    float ndl = saturate(dot(N, LightDir));
    float spec = pow(saturate(dot(N, H)), specPow) * specAmt * ndl;
    float3 ambient = lerp(GroundColor, SkyColor, N.y * 0.5 + 0.5);
    return base * (ambient + LightColor * ndl) / 3.14159265 + LightColor * spec;
}

float4 PSMain(VSOut i, bool front : SV_IsFrontFace) : SV_Target
{
    float3 dir = normalize(i.objPos);
    float dist = acos(clamp(dot(dir, normalize(SeedDir)), -1.0, 1.0)) / 3.14159265;
    float field = dist + (Fbm(i.objPos * NoiseScale) - 0.5) * NoiseAmp;
    float thr = Progress * (1.0 + NoiseAmp) - NoiseAmp * 0.5;  // 0 で何もなく、1 で全部届く
    clip(thr - field);
    float wet = smoothstep(thr - WetWidth, thr, field);
    float3 N = normalize(i.normalW) * (front ? 1.0 : -1.0);
    float3 base = lerp(InkColor, WetColor, wet * 0.55);
    float3 col = Shade(base, N, i.posW, 90.0, 0.5);
    col += WetColor * wet * (0.25 + 0.15 * sin(Time * 2.1 + field * 20.0));
    return float4(col, 1.0);
}

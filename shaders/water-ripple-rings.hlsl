// 水面の波紋(広がって消える輪)(HLSL / Shader Model 6.0)
// GLSL 版と同じ計算(霧だけ除く)。番号と時間だけの閉じた式で位置を決める。
// @verify vs_6_0 VSMain
// @verify ps_6_0 PSMain

cbuffer PerFrame : register(b0)
{
    float4x4 ViewProj;
    float    Time;
    float    LoopSec;
    float    On;          // 1 = 技法あり / 0 = なし
    float    RingWidth;        // 輪の幅(m)
    float    Amp;        // 波の高さと明るさ(m)
    float    _pad0;
    float3   ColorA;
    float    _pad1;
    float3   ColorB;
    float    _pad2;
    float3   LightDir;
    float    _pad3;
    float3   CameraPos;
    float    _pad4;
};

struct VSIn
{
    float3 pos    : POSITION;
    float3 normal : NORMAL;
    float2 uv     : TEXCOORD0;
};

struct VSOut
{
    float4 pos     : SV_Position;
    float3 color   : TEXCOORD0;
    float3 normalW : TEXCOORD1;
    float3 local   : TEXCOORD2;
    float2 uv      : TEXCOORD3;
    float  alpha   : TEXCOORD4;
    float  glow    : TEXCOORD5;
    float3 posW    : TEXCOORD6;
};

float Hash11(float x) { return frac(sin(x * 91.3458) * 47453.5453); }
float Hash21(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float3 BasisZ(float3 dir, float3 v)
{
    float3 f = normalize(dir);
    float3 up = abs(f.y) > 0.9 ? float3(1.0, 0.0, 0.0) : float3(0.0, 1.0, 0.0);
    float3 r = normalize(cross(up, f));
    float3 u = cross(f, r);
    return r * v.x + u * v.y + f * v.z;
}
float3 BasisY(float3 dir, float3 v)
{
    float3 f = normalize(dir);
    float3 up = abs(f.y) > 0.9 ? float3(1.0, 0.0, 0.0) : float3(0.0, 1.0, 0.0);
    float3 r = normalize(cross(up, f));
    float3 u = cross(f, r);
    return r * v.x + f * v.y + u * v.z;
}
float3 RotX(float3 v, float a)
{
    float c = cos(a), s = sin(a);
    return float3(v.x, c * v.y - s * v.z, s * v.y + c * v.z);
}
float3 RotZ(float3 v, float a)
{
    float c = cos(a), s = sin(a);
    return float3(c * v.x - s * v.y, s * v.x + c * v.y, v.z);
}
float Ripple(float2 p, float t)
{
    float sum = 0.0;
    for (int i = 0; i < 3; i++)
    {
        float fi = (float)i;
        float2 c = float2(sin(fi * 2.4) * 0.8, cos(fi * 1.9) * 0.6);
        float ph = frac(t / 3.0 + fi / 3.0);
        float d = length(p - c);
        float r = ph * 1.5;
        sum += exp(-pow((d - r) / RingWidth, 2.0)) * (1.0 - ph);
    }
    return sum;
}

VSOut VSMain(VSIn v)
{
    VSOut o;
    float id = 0.0;
    float3 center = float3(0.0, 0.0, 0.0);
    float3 local = v.pos;
    float3 nrm = v.normal;
    float3 col = ColorA;
    float alpha = 1.0;
    float glow = 0.0;
    o.local = v.pos;
    o.uv = v.uv;
    float rip = Ripple(float2(v.pos.x, v.pos.z), Time) * On;
    center = float3(0.0, 0.66, 0.0);
    local = v.pos + float3(0.0, rip * Amp, 0.0);
    col = ColorA;
    glow = rip * Amp * 18.0;
    o.local = v.pos;
    o.pos = mul(ViewProj, float4(center + local, 1.0));
    o.color = col;
    o.normalW = normalize(nrm);
    o.alpha = alpha;
    o.glow = glow;
    o.posW = center + local;
    return o;
}

float waveHeight(float2 p, float t) {
  float sum = 0.0;
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float2 c = float2(sin(fi * 2.4) * 0.8, cos(fi * 1.9) * 0.6);
    float ph = frac(t / 3.0 + fi / 3.0);
    float x = (length(p - c) - ph * 1.5) / RingWidth;
    sum += exp(-x * x * 0.35) * cos(x * 2.6) * (1.0 - ph) * smoothstep(0.0, 0.08, ph);
  }
  return sum;
}
float cellHash(float2 p) { return frac(sin(dot(p, float2(41.3, 289.1))) * 43758.5453); }
// 水底の石(位置だけで決まる)
float3 pebbles(float2 p) {
  float2 g = p * 5.0;
  float2 ip = floor(g);
  float2 fp = frac(g);
  float best = 9.0;
  float tone = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      float2 cell = float2(float(i), float(j));
      float2 o = float2(cellHash(ip + cell), cellHash(ip + cell + 7.1));
      float d = length(cell + o - fp);
      if (d < best) { best = d; tone = cellHash(ip + cell + 3.7); }
    }
  }
  float3 stone = lerp(float3(0.10, 0.14, 0.13), float3(0.42, 0.40, 0.31), tone);
  return stone * (1.15 - smoothstep(0.25, 0.75, best) * 0.75);
}
float3 waterSurface(float2 p, float3 worldPos, float3 V) {
  float e = 0.02;
  float amp = Amp * On * 0.55;
  float h = waveHeight(p, Time) * On;
  float2 slope = float2(waveHeight(p + float2(e, 0.0), Time) - h, waveHeight(p + float2(0.0, e), Time) - h) / e * amp;
  float3 N = normalize(float3(-slope.x, 1.0, -slope.y));
  float3 floorCol = pebbles(p - slope * 0.35 - V.xz / max(V.y, 0.3) * 0.12);
  float3 deep = lerp(floorCol * float3(0.45, 0.95, 1.0), float3(0.010, 0.10, 0.13), 0.45 + 0.25 * smoothstep(0.6, 1.75, length(p)));
  float3 r = reflect(-V, N);
  float3 sky = lerp(float3(0.05, 0.07, 0.09), float3(0.42, 0.56, 0.72), smoothstep(0.1, 0.95, r.y));
  sky += float3(1.7, 1.75, 1.8) * smoothstep(0.93, 0.985, dot(r, normalize(float3(-0.35, 0.8, -0.5))));
  float fres = 0.05 + 0.95 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
  float3 col = lerp(deep, sky, clamp(fres + abs(slope.x + slope.y) * 0.25, 0.0, 1.0));
  col += float3(0.55, 0.75, 0.8) * pow(max(dot(r, normalize(LightDir)), 0.0), 60.0);
  col += float3(0.12, 0.22, 0.24) * clamp(h, 0.0, 1.0);
  return col;
}

float4 PSMain(VSOut i) : SV_Target
{
    float rr = length(i.local.xz);
    if (rr > 1.75) discard;
    // カメラの位置を持たないので、視線は舞台の既定の向きで近似する
    float3 V = normalize(float3(0.4, 0.62, 0.68));
    float3 col = waterSurface(i.local.xz, i.posW, V);
    return float4(col, 1.0);
}

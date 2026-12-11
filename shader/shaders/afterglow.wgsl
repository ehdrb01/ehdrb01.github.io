// Study ID: PRISM-2568-FERN

@group(0) @binding(0) var<uniform> elapsedSeconds: f32;

struct VertexOutput {
  @builtin(position) position: vec4f,
  @location(0) uv: vec2f,
}

@vertex
fn vertexMain(@builtin(vertex_index) index: u32) -> VertexOutput {
  let points = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));
  let point = points[index];
  return VertexOutput(vec4f(point, 0.0, 1.0), point * 0.5 + vec2f(0.5));
}

@fragment
fn fragmentMain(input: VertexOutput) -> @location(0) vec4f {
  let uv = input.uv;
  let xPhase = uv.x * 7.5;
  let roseCenter = 0.68 + 0.12 * sin(xPhase - elapsedSeconds * 1.8);
  let violetCenter = 0.30 + 0.12 * sin(xPhase + elapsedSeconds * 1.8 + 0.7);
  let roseBand = exp(-pow(abs(uv.y - roseCenter) * 11.0, 2.0));
  let violetBand = exp(-pow(abs(uv.y - violetCenter) * 11.0, 2.0));
  let base = mix(vec3f(0.10, 0.09, 0.19), vec3f(0.11, 0.15, 0.29), uv.y);
  let color = base + roseBand * vec3f(0.67, 0.27, 0.39) + violetBand * vec3f(0.22, 0.15, 0.40);
  return vec4f(color, 1.0);
}

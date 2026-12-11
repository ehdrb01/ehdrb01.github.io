// Study ID: PRISM-2568-FERN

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
  let wave = uv.y - 0.14 * sin(uv.x * 5.6 + 0.6) - 0.17 * uv.x;
  let roseBand = exp(-pow(abs(wave - 0.44) * 8.0, 2.0));
  let violetBand = exp(-pow(abs(wave - 0.27) * 5.5, 2.0));
  let base = mix(vec3f(0.10, 0.09, 0.19), vec3f(0.11, 0.15, 0.29), uv.y);
  let color = base + roseBand * vec3f(0.67, 0.27, 0.39) + violetBand * vec3f(0.22, 0.15, 0.40);
  return vec4f(color, 1.0);
}

// Study ID: LUMEN-7394-KITE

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
  let sky = mix(vec3f(0.99, 0.63, 0.44), vec3f(0.26, 0.38, 0.66), uv.y);
  let sunDistance = length((uv - vec2f(0.67, 0.53)) * vec2f(1.6, 1.0));
  let sun = 1.0 - smoothstep(0.118, 0.122, sunDistance);
  var color = mix(sky, vec3f(1.0, 0.88, 0.61), sun);
  let farHill = 0.32 + 0.07 * sin(uv.x * 9.0) + 0.03 * sin(uv.x * 17.0);
  let nearHill = 0.18 + 0.08 * sin(uv.x * 7.0 + 2.5);
  color = mix(color, vec3f(0.31, 0.35, 0.52), 1.0 - smoothstep(farHill, farHill + 0.004, uv.y));
  color = mix(color, vec3f(0.13, 0.20, 0.32), 1.0 - smoothstep(nearHill, nearHill + 0.004, uv.y));
  return vec4f(color, 1.0);
}

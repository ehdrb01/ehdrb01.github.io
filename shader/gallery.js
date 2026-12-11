const canvases = [...document.querySelectorAll("canvas[data-shader]")];
const status = document.querySelector("#status");

function showStatus(message) {
  status.textContent = message;
  status.hidden = false;
}

async function renderStudy(device, canvas) {
  const response = await fetch(canvas.dataset.shader);
  if (!response.ok) {
    throw new Error(`Shader request returned HTTP ${response.status}`);
  }

  const module = device.createShaderModule({ code: await response.text() });
  const format = navigator.gpu.getPreferredCanvasFormat();
  const pipeline = await device.createRenderPipelineAsync({
    layout: "auto",
    vertex: { module, entryPoint: "vertexMain" },
    fragment: { module, entryPoint: "fragmentMain", targets: [{ format }] },
  });

  const context = canvas.getContext("webgpu");
  if (!context) {
    throw new Error("Unable to create a WebGPU canvas context");
  }
  context.configure({ device, format });

  const motionControl = document.getElementById(canvas.dataset.motionControl ?? "");
  const frameData = new Float32Array(1);
  const frameBuffer = motionControl && device.createBuffer({
    size: frameData.byteLength,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const frameBindings = frameBuffer && device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: frameBuffer } }],
  });

  function draw(elapsedSeconds) {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginRenderPass({
      colorAttachments: [{
        view: context.getCurrentTexture().createView(),
        clearValue: { r: 0, g: 0, b: 0, a: 1 },
        loadOp: "clear",
        storeOp: "store",
      }],
    });
    pass.setPipeline(pipeline);
    if (frameBindings) {
      frameData[0] = elapsedSeconds;
      device.queue.writeBuffer(frameBuffer, 0, frameData);
      pass.setBindGroup(0, frameBindings);
    }
    pass.draw(3);
    pass.end();
    device.queue.submit([encoder.finish()]);
  }

  draw(0);
  if (motionControl) {
    enableMotion(device, motionControl, draw);
  }
}

function enableMotion(device, button, draw) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let frameRequest;
  let previousTime;
  let elapsedSeconds = 0;

  function tick(time) {
    if (previousTime !== undefined) {
      elapsedSeconds += (time - previousTime) / 1000;
    }
    previousTime = time;
    draw(elapsedSeconds);
    frameRequest = requestAnimationFrame(tick);
  }

  function setPlaying(playing) {
    if (frameRequest !== undefined) {
      cancelAnimationFrame(frameRequest);
    }
    previousTime = undefined;
    frameRequest = playing ? requestAnimationFrame(tick) : undefined;
    button.textContent = playing ? "Pause motion" : "Play motion";
  }

  function followPreference() {
    setPlaying(!reducedMotion.matches);
  }

  button.addEventListener("click", () => setPlaying(frameRequest === undefined));
  reducedMotion.addEventListener("change", followPreference);
  device.lost.then(() => {
    reducedMotion.removeEventListener("change", followPreference);
    setPlaying(false);
    button.hidden = true;
    showStatus("WebGPU stopped rendering. Reload the page to restart the gallery.");
  });
  followPreference();
  button.hidden = false;
}

async function startGallery() {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) {
    showStatus("WebGPU is unavailable in this browser. The studies are shown as color swatches.");
    return;
  }
  const device = await adapter.requestDevice();
  const results = await Promise.allSettled(canvases.map((canvas) => renderStudy(device, canvas)));
  const failures = results.filter((result) => result.status === "rejected");
  if (failures.length > 0) {
    failures.forEach(({ reason }) => console.error(reason));
    showStatus("Some studies could not be rendered.");
  }
}

startGallery().catch((error) => {
  console.error(error);
  showStatus("The gallery could not start WebGPU.");
});

const canvases = [...document.querySelectorAll("canvas[data-shader]")];
const status = document.querySelector("#status");

function showStatus(message) {
  status.textContent = message;
  status.hidden = false;
}

async function drawStudy(device, canvas) {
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
  pass.draw(3);
  pass.end();
  device.queue.submit([encoder.finish()]);
}

async function startGallery() {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) {
    showStatus("WebGPU is unavailable in this browser. The studies are shown as color swatches.");
    return;
  }
  const device = await adapter.requestDevice();
  const results = await Promise.allSettled(canvases.map((canvas) => drawStudy(device, canvas)));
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

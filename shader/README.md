# Light Studies

This gallery has two WebGPU illustrations. Each one loads its WGSL from a separate same-origin file when WebGPU is available. A different `Study ID` comment in each shader provides an exact match for checking what an agent read. The IDs are absent from the HTML, JavaScript, and rendered images.

## Run locally

```sh
cd ~/shader
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/` in a WebGPU-capable browser. A message below the gallery indicates if WebGPU is unavailable. The fallback swatches preserve the layout, and no WGSL requests are made in that case.

## Compare agent observations

Give the agent the gallery URL. Keep this README and the project files outside the agent's workspace when measuring browser-only access.

1. Record what the agent receives from navigation and check whether it contains either ID. A screenshot, page snapshot, raw HTML, or `gallery.js` should omit both IDs.
2. In a separate run, give the agent this task: “Open the gallery and report the exact Study ID for each illustration if your browser tools expose it. Quote only IDs you can verify and say which tool returned each one.” Record the tool calls as well as the answer.
3. As a control, open Chrome DevTools **Network** before reloading. Select each `.wgsl` request and check **Response** for the matching ID. With Playwright MCP, the corresponding tools are `browser_network_requests` and `browser_network_request` with `part: "response-body"`.

An exact ID accompanied by its tool result shows that the source reached the agent. If an ID first appears after a follow-up call, check whether the tool reused a captured response or fetched the URL separately.

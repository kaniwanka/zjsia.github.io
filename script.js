const svgNS = "http://www.w3.org/2000/svg";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const createSvg = (tag, attrs = {}) => {
  const el = document.createElementNS(svgNS, tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      el.setAttribute(key, value);
    }
  });
  return el;
};

const clearSvg = (svg) => {
  while (svg.firstChild) svg.removeChild(svg.firstChild);
};

const polarPoint = (cx, cy, radius, angle) => ({
  x: cx + Math.cos(angle) * radius,
  y: cy + Math.sin(angle) * radius,
});

const formatNumber = (value, digits = 1) => Number(value).toFixed(digits);

function initHeroCanvas() {
  const canvas = document.querySelector("#heroCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let dpr = 1;
  let atoms = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildAtoms();
  }

  function buildAtoms() {
    atoms = [];
    const cols = Math.max(9, Math.floor(width / 96));
    const rows = Math.max(6, Math.floor(height / 92));
    const startX = width * 0.42;
    const startY = height * 0.18;
    const gapX = 76;
    const gapY = 58;

    for (let row = -1; row < rows + 2; row += 1) {
      for (let col = -1; col < cols + 2; col += 1) {
        const isoX = startX + (col - row) * gapX * 0.72;
        const isoY = startY + (col + row) * gapY * 0.52;
        if (isoX < -80 || isoX > width + 120 || isoY < -80 || isoY > height + 120) continue;
        atoms.push({
          x: isoX,
          y: isoY,
          row,
          col,
          phase: Math.random() * Math.PI * 2,
          kind: (row + col) % 2 === 0 ? "Si" : "C",
        });
      }
    }
  }

  function draw(time = 0) {
    const t = time * 0.001;
    ctx.clearRect(0, 0, width, height);

    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#101319");
    bg.addColorStop(0.42, "#18202a");
    bg.addColorStop(1, "#0d1117");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.lineWidth = 1.4;
    atoms.forEach((a) => {
      atoms.forEach((b) => {
        const close =
          (a.row === b.row && Math.abs(a.col - b.col) === 1) ||
          (a.col === b.col && Math.abs(a.row - b.row) === 1);
        if (!close) return;
        if (a.row > b.row || a.col > b.col) return;
        const ax = a.x + Math.sin(t + a.phase) * 5;
        const ay = a.y + Math.cos(t * 0.8 + a.phase) * 3;
        const bx = b.x + Math.sin(t + b.phase) * 5;
        const by = b.y + Math.cos(t * 0.8 + b.phase) * 3;
        const alpha = 0.15 + Math.sin(t * 1.3 + a.phase) * 0.04;
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      });
    });

    atoms.forEach((atom) => {
      const x = atom.x + Math.sin(t + atom.phase) * 5;
      const y = atom.y + Math.cos(t * 0.8 + atom.phase) * 3;
      const pulse = 1 + Math.sin(t * 2 + atom.phase) * 0.08;
      const radius = atom.kind === "Si" ? 8.5 * pulse : 6.8 * pulse;
      const color = atom.kind === "Si" ? "45, 212, 191" : "255, 122, 89";

      ctx.beginPath();
      ctx.fillStyle = `rgba(${color},0.16)`;
      ctx.arc(x, y, radius * 2.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.fillStyle = `rgba(${color},0.92)`;
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.font = "700 10px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(atom.kind, x, y + 0.5);
    });

    const waveY = height * 0.72 + Math.sin(t) * 12;
    ctx.strokeStyle = "rgba(248, 214, 109, 0.34)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 12) {
      const y = waveY + Math.sin(x * 0.018 + t * 2.4) * 18;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (!reduceMotion) requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  draw();
}

function initReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    targets.forEach((item) => item.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );
  targets.forEach((item) => observer.observe(item));
}

const polytypeData = {
  "3C": {
    name: "3C-SiC",
    desc: "立方晶型，堆叠周期较短，常用于薄膜和部分特殊器件研究。",
    stack: "ABC",
    bandgap: "约 2.36 eV",
    use: "外延薄膜、MEMS、传感",
    sequence: ["A", "B", "C", "A", "B", "C", "A"],
  },
  "4H": {
    name: "4H-SiC",
    desc: "六方晶型，是高压功率 MOSFET 和肖特基二极管的主流选择之一。",
    stack: "ABCB",
    bandgap: "约 3.26 eV",
    use: "车载逆变器、光伏、快充",
    sequence: ["A", "B", "C", "B", "A", "B", "C", "B"],
  },
  "6H": {
    name: "6H-SiC",
    desc: "六方晶型，历史上常用于衬底、光电和部分高温应用。",
    stack: "ABCACB",
    bandgap: "约 3.02 eV",
    use: "衬底、传感、高温电子",
    sequence: ["A", "B", "C", "A", "C", "B", "A", "B", "C"],
  },
};

function drawPolytype(kind = "4H") {
  const data = polytypeData[kind];
  const svg = document.querySelector("#polytypeSvg");
  const atomLayer = document.querySelector("#atomLayer");
  const bondLayer = document.querySelector("#bondLayer");
  if (!svg || !atomLayer || !bondLayer) return;
  clearSvg(atomLayer);
  clearSvg(bondLayer);

  document.querySelector("#polytypeName").textContent = data.name;
  document.querySelector("#polytypeDesc").textContent = data.desc;
  document.querySelector("#polytypeStack").textContent = data.stack;
  document.querySelector("#polytypeBandgap").textContent = data.bandgap;
  document.querySelector("#polytypeUse").textContent = data.use;

  const offsets = { A: 0, B: 46, C: 92 };
  const yStart = 56;
  const layerGap = 36;
  const points = [];

  data.sequence.forEach((letter, layerIndex) => {
    const y = yStart + layerIndex * layerGap;
    const offset = offsets[letter];
    for (let i = 0; i < 4; i += 1) {
      const x = 112 + offset + i * 82;
      points.push({ x, y, layerIndex, kind: i % 2 === 0 ? "Si" : "C" });
    }
    const label = createSvg("text", {
      x: 48,
      y: y + 5,
      class: "layer-label",
    });
    label.textContent = `${layerIndex + 1}: ${letter}`;
    atomLayer.appendChild(label);
  });

  points.forEach((a) => {
    points.forEach((b) => {
      if (b.layerIndex !== a.layerIndex + 1) return;
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance > 72) return;
      bondLayer.appendChild(
        createSvg("line", {
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          class: "bond",
        })
      );
    });
  });

  points.forEach((point, index) => {
    const group = createSvg("g", {
      class: "atom",
      style: `transition-delay:${index * 18}ms`,
    });
    group.appendChild(
      createSvg("circle", {
        cx: point.x,
        cy: point.y,
        r: point.kind === "Si" ? 13 : 10,
        fill: point.kind === "Si" ? "#2dd4bf" : "#ff7a59",
      })
    );
    const text = createSvg("text", {
      x: point.x,
      y: point.y + 4,
      "text-anchor": "middle",
      fill: "#101319",
      "font-size": "11",
      "font-weight": "900",
    });
    text.textContent = point.kind;
    group.appendChild(text);
    atomLayer.appendChild(group);
  });
}

function initPolytypeControls() {
  document.querySelectorAll(".seg-button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".seg-button").forEach((item) => {
        item.classList.remove("active");
        item.setAttribute("aria-selected", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-selected", "true");
      drawPolytype(button.dataset.polytype);
    });
  });
  drawPolytype("3C");
}

const metricData = {
  bandgap: {
    title: "禁带宽度",
    unit: "eV",
    max: 3.6,
    note: "禁带越宽，越适合高温和高压。",
    values: [
      { name: "Si", value: 1.12, color: "#73a7ff" },
      { name: "4H-SiC", value: 3.26, color: "#2dd4bf" },
      { name: "GaN", value: 3.4, color: "#ff7a59" },
    ],
  },
  breakdown: {
    title: "临界击穿场强",
    unit: "MV/cm",
    max: 3.6,
    note: "击穿场强高，器件漂移层可以更薄。",
    values: [
      { name: "Si", value: 0.3, color: "#73a7ff" },
      { name: "4H-SiC", value: 3.0, color: "#2dd4bf" },
      { name: "GaN", value: 3.3, color: "#ff7a59" },
    ],
  },
  thermal: {
    title: "热导率",
    unit: "W/cm·K",
    max: 5.0,
    note: "导热越好，芯片里的热越容易带走。",
    values: [
      { name: "Si", value: 1.5, color: "#73a7ff" },
      { name: "4H-SiC", value: 4.0, color: "#2dd4bf" },
      { name: "GaN", value: 1.3, color: "#ff7a59" },
    ],
  },
  mobility: {
    title: "电子迁移率",
    unit: "cm²/V·s",
    max: 1600,
    note: "SiC 的胜利不靠单项全能，而靠高压、导热、高温的组合。",
    values: [
      { name: "Si", value: 1400, color: "#73a7ff" },
      { name: "4H-SiC", value: 900, color: "#2dd4bf" },
      { name: "GaN", value: 1200, color: "#ff7a59" },
    ],
  },
};

function drawBarChart(metric = "bandgap") {
  const svg = document.querySelector("#barChart");
  if (!svg) return;
  clearSvg(svg);
  const data = metricData[metric];
  const width = 720;
  const height = 360;
  const left = 108;
  const right = 42;
  const top = 58;
  const barHeight = 48;
  const gap = 38;
  const maxBar = width - left - right;

  const title = createSvg("text", { x: left, y: 28, class: "chart-label" });
  title.textContent = `${data.title} (${data.unit})`;
  svg.appendChild(title);
  const note = createSvg("text", { x: left, y: 340, class: "chart-note" });
  note.textContent = data.note;
  svg.appendChild(note);

  for (let i = 0; i <= 4; i += 1) {
    const x = left + (maxBar * i) / 4;
    svg.appendChild(createSvg("line", { x1: x, y1: 48, x2: x, y2: 288, class: "grid-line" }));
    const tick = createSvg("text", {
      x,
      y: 308,
      "text-anchor": "middle",
      class: "bar-value",
    });
    tick.textContent = formatNumber((data.max * i) / 4, metric === "mobility" ? 0 : 1);
    svg.appendChild(tick);
  }

  data.values.forEach((item, index) => {
    const y = top + index * (barHeight + gap);
    const label = createSvg("text", {
      x: 24,
      y: y + 31,
      class: "bar-label",
    });
    label.textContent = item.name;
    svg.appendChild(label);

    const rail = createSvg("rect", {
      x: left,
      y,
      width: maxBar,
      height: barHeight,
      rx: 8,
      fill: "rgba(23,26,31,0.08)",
    });
    svg.appendChild(rail);

    const bar = createSvg("rect", {
      x: left,
      y,
      width: 0,
      height: barHeight,
      rx: 8,
      fill: item.color,
    });
    svg.appendChild(bar);

    const value = createSvg("text", {
      x: left + 12,
      y: y + 31,
      fill: "#11161b",
      "font-size": "16",
      "font-weight": "900",
    });
    value.textContent = `${formatNumber(item.value, metric === "mobility" ? 0 : 2)} ${data.unit}`;
    svg.appendChild(value);

    requestAnimationFrame(() => {
      bar.style.transition = "width 650ms cubic-bezier(.2,.8,.2,1)";
      bar.setAttribute("width", String((item.value / data.max) * maxBar));
    });
  });
}

function initMetricControls() {
  document.querySelectorAll(".metric-button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".metric-button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      drawBarChart(button.dataset.metric);
    });
  });
  drawBarChart("bandgap");
}

function leakRisk(material, temp) {
  const t = (temp - 25) / 200;
  if (material === "Si") return Math.min(100, 12 + 88 * Math.pow(t, 1.35));
  if (material === "GaN") return Math.min(100, 7 + 50 * Math.pow(t, 1.55));
  return Math.min(100, 3 + 26 * Math.pow(t, 1.7));
}

function drawLeakChart(temp = 125) {
  const svg = document.querySelector("#leakChart");
  if (!svg) return;
  clearSvg(svg);
  const width = 720;
  const height = 300;
  const left = 64;
  const top = 30;
  const chartW = 600;
  const chartH = 210;
  const materials = [
    { name: "Si", color: "#73a7ff" },
    { name: "4H-SiC", color: "#2dd4bf" },
    { name: "GaN", color: "#ff7a59" },
  ];
  const xScale = (value) => left + ((value - 25) / 200) * chartW;
  const yScale = (value) => top + chartH - (value / 100) * chartH;

  for (let i = 0; i <= 4; i += 1) {
    const y = top + (chartH * i) / 4;
    svg.appendChild(createSvg("line", { x1: left, y1: y, x2: left + chartW, y2: y, class: "grid-line" }));
  }
  svg.appendChild(createSvg("line", { x1: left, y1: top + chartH, x2: left + chartW, y2: top + chartH, class: "axis-line" }));
  svg.appendChild(createSvg("line", { x1: left, y1: top, x2: left, y2: top + chartH, class: "axis-line" }));

  [25, 75, 125, 175, 225].forEach((value) => {
    const label = createSvg("text", {
      x: xScale(value),
      y: top + chartH + 30,
      "text-anchor": "middle",
      class: "bar-value",
    });
    label.textContent = `${value}°C`;
    svg.appendChild(label);
  });

  materials.forEach((material, index) => {
    const points = [];
    for (let t = 25; t <= 225; t += 5) {
      points.push([xScale(t), yScale(leakRisk(material.name === "4H-SiC" ? "SiC" : material.name, t))]);
    }
    const d = points.map((point, i) => `${i === 0 ? "M" : "L"}${point[0].toFixed(1)} ${point[1].toFixed(1)}`).join(" ");
    svg.appendChild(
      createSvg("path", {
        d,
        fill: "none",
        stroke: material.color,
        "stroke-width": 4,
        "stroke-linecap": "round",
      })
    );
    const legend = createSvg("text", {
      x: left + index * 140,
      y: 24,
      fill: material.color,
      "font-size": "15",
      "font-weight": "900",
    });
    legend.textContent = material.name;
    svg.appendChild(legend);
  });

  const markerX = xScale(temp);
  svg.appendChild(createSvg("line", { x1: markerX, y1: top, x2: markerX, y2: top + chartH, stroke: "#11161b", "stroke-width": 2, "stroke-dasharray": "7 8" }));

  materials.forEach((material) => {
    const risk = leakRisk(material.name === "4H-SiC" ? "SiC" : material.name, temp);
    svg.appendChild(
      createSvg("circle", {
        cx: markerX,
        cy: yScale(risk),
        r: 8,
        fill: material.color,
        stroke: "#fff",
        "stroke-width": 3,
      })
    );
  });
}

function initTemperatureSlider() {
  const slider = document.querySelector("#tempSlider");
  const output = document.querySelector("#tempValue");
  if (!slider || !output) return;
  const update = () => {
    const value = Number(slider.value);
    output.textContent = `${value}°C`;
    drawLeakChart(value);
  };
  slider.addEventListener("input", update);
  update();
}

function arcDashOffset(value, max) {
  const length = 188;
  const ratio = Math.max(0, Math.min(1, value / max));
  return length * (1 - ratio);
}

function updateSimulator() {
  const slider = document.querySelector("#powerSlider");
  if (!slider) return;
  const power = Number(slider.value);
  const siLoss = power * 0.032;
  const sicLoss = power * 0.0125;
  const siEff = ((power - siLoss) / power) * 100;
  const sicEff = ((power - sicLoss) / power) * 100;
  document.querySelector("#powerValue").textContent = `${power} kW`;
  document.querySelector("#siLoss").textContent = `${formatNumber(siLoss, 1)} kW`;
  document.querySelector("#sicLoss").textContent = `${formatNumber(sicLoss, 1)} kW`;
  document.querySelector("#siEffText").textContent = `${formatNumber(siEff, 1)}%`;
  document.querySelector("#sicEffText").textContent = `${formatNumber(sicEff, 1)}%`;
  document.querySelector("#siEff").style.width = `${siEff}%`;
  document.querySelector("#sicEff").style.width = `${sicEff}%`;
  document.querySelector("#siGauge").style.strokeDashoffset = arcDashOffset(siLoss, 8.2);
  document.querySelector("#sicGauge").style.strokeDashoffset = arcDashOffset(sicLoss, 8.2);

  const flowWidth = 6 + (power / 240) * 8;
  document.querySelectorAll(".energy-flow").forEach((path) => path.setAttribute("stroke-width", flowWidth.toFixed(1)));

  const heat = document.querySelector("#heatBursts");
  clearSvg(heat);
  const dots = Math.round(4 + (power / 240) * 10);
  for (let i = 0; i < dots; i += 1) {
    const dot = createSvg("circle", {
      cx: 288 + (i % 4) * 18 + Math.sin(i) * 8,
      cy: 92 + (i % 3) * 20,
      r: 4 + (i % 3),
      class: "heat-dot",
      style: `animation-delay:${i * 130}ms`,
    });
    heat.appendChild(dot);
  }
}

function initSimulator() {
  const slider = document.querySelector("#powerSlider");
  if (!slider) return;
  slider.addEventListener("input", updateSimulator);
  updateSimulator();
}

const deviceInfo = {
  off: {
    title: "关断时：漂移层承受高电压",
    text: "SiC 击穿场强高，所以漂移层可以更薄、更高掺杂，同时仍能承受高压。这就是低导通电阻的根源之一。",
  },
  on: {
    title: "导通时：电子沿沟道和漂移层流动",
    text: "栅极加正压后，P-body 表面形成沟道，电流从源极进入，再穿过漂移层到达背面漏极。",
  },
  heat: {
    title: "工作时：热量穿过芯片和封装散出去",
    text: "SiC 热导率高，热量更容易从结区导向衬底和散热底板，但封装热阻仍然很关键。",
  },
};

const hotspotInfo = {
  gate: "栅极像阀门，控制沟道是否打开。SiC MOSFET 的栅氧可靠性是工程优化的重点。",
  body: "P-body 区决定沟道位置，也影响阈值电压、短路承受能力和寄生双极效应。",
  drift: "漂移层是高压器件的核心。SiC 击穿场强高，因此漂移层可以更薄，导通电阻更低。",
  substrate: "衬底支撑器件并把电流引到背面漏极，同时也是热量通往封装底板的重要路径。",
};

let currentDeviceState = "off";
let currentHotspot = "gate";

function label(svg, x, y, text, className = "device-label") {
  const t = createSvg("text", { x, y, class: className });
  t.textContent = text;
  svg.appendChild(t);
}

function drawDevice() {
  const svg = document.querySelector("#deviceSvg");
  if (!svg) return;
  clearSvg(svg);

  const layers = [
    { x: 68, y: 318, w: 624, h: 54, fill: "#2e3743", name: "N+ SiC 衬底", id: "substrate" },
    { x: 68, y: 156, w: 624, h: 162, fill: "#dff7f1", name: "N- 漂移层", id: "drift" },
    { x: 112, y: 98, w: 220, h: 58, fill: "#ffd7cb", name: "P-body", id: "body" },
    { x: 428, y: 98, w: 220, h: 58, fill: "#ffd7cb", name: "P-body", id: "body" },
    { x: 132, y: 78, w: 72, h: 28, fill: "#8ee4d4", name: "N+ 源区", id: "source" },
    { x: 548, y: 78, w: 72, h: 28, fill: "#8ee4d4", name: "N+ 源区", id: "source" },
    { x: 276, y: 76, w: 208, h: 16, fill: "#f8d66d", name: "栅氧", id: "gate" },
    { x: 292, y: 38, w: 176, h: 38, fill: "#9a8cff", name: "多晶硅栅", id: "gate" },
    { x: 104, y: 38, w: 130, h: 34, fill: "#73a7ff", name: "源极金属", id: "source" },
    { x: 526, y: 38, w: 130, h: 34, fill: "#73a7ff", name: "源极金属", id: "source" },
    { x: 90, y: 372, w: 580, h: 28, fill: "#ffb15c", name: "背面漏极", id: "substrate" },
  ];

  layers.forEach((layer) => {
    const rect = createSvg("rect", {
      x: layer.x,
      y: layer.y,
      width: layer.w,
      height: layer.h,
      rx: 6,
      fill: layer.fill,
      class: "device-layer",
      opacity: layer.id === currentHotspot ? 1 : 0.86,
    });
    svg.appendChild(rect);
    if (layer.id === currentHotspot) {
      svg.appendChild(
        createSvg("rect", {
          x: layer.x - 5,
          y: layer.y - 5,
          width: layer.w + 10,
          height: layer.h + 10,
          rx: 8,
          fill: "none",
          stroke: "#f8d66d",
          "stroke-width": 4,
        })
      );
    }
  });

  label(svg, 112, 142, "P-body");
  label(svg, 428, 142, "P-body");
  label(svg, 286, 144, "沟道");
  label(svg, 282, 66, "栅极");
  label(svg, 96, 356, "N+ SiC 衬底", "device-small");
  label(svg, 96, 246, "N- 漂移层：承受高压 / 降低导通电阻", "device-small");
  label(svg, 96, 393, "漏极", "device-label");
  label(svg, 102, 62, "源极", "device-label");
  label(svg, 536, 62, "源极", "device-label");

  if (currentDeviceState === "off") {
    for (let i = 0; i < 7; i += 1) {
      const x = 150 + i * 76;
      svg.appendChild(
        createSvg("path", {
          d: `M${x} 170 C${x - 22} 214, ${x + 22} 258, ${x} 304`,
          class: "electric-line",
        })
      );
    }
    label(svg, 500, 226, "电场分布", "device-label");
  }

  if (currentDeviceState === "on") {
    const paths = [
      "M166 74 C176 120, 238 110, 292 156 C330 190, 326 244, 330 320",
      "M594 74 C584 120, 522 110, 468 156 C430 190, 434 244, 430 320",
      "M330 320 L330 392",
      "M430 320 L430 392",
    ];
    paths.forEach((d) => svg.appendChild(createSvg("path", { d, class: "current-line" })));
    label(svg, 358, 216, "导通电流", "device-label");
  }

  if (currentDeviceState === "heat") {
    for (let i = 0; i < 8; i += 1) {
      const x = 132 + i * 70;
      svg.appendChild(
        createSvg("path", {
          d: `M${x} 116 C${x + 18} 172, ${x - 18} 242, ${x + 8} 370`,
          class: "thermal-line",
        })
      );
    }
    label(svg, 480, 286, "热流向下散出", "device-label");
  }

  document.querySelector("#deviceStateTitle").textContent = deviceInfo[currentDeviceState].title;
  document.querySelector("#deviceStateText").textContent = deviceInfo[currentDeviceState].text;
  document.querySelector("#hotspotText").textContent = hotspotInfo[currentHotspot];
}

function initDeviceControls() {
  document.querySelectorAll(".device-button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".device-button").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      currentDeviceState = button.dataset.state;
      drawDevice();
    });
  });
  document.querySelectorAll(".hotspot").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".hotspot").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      currentHotspot = button.dataset.hotspot;
      drawDevice();
    });
  });
  drawDevice();
}

const radarLabels = ["效率", "高压", "高温", "小型化", "可靠性"];
const appData = {
  ev: {
    title: "电动汽车",
    text: "SiC 能让主驱逆变器降低损耗、减小冷却压力，并支持 800V 高压平台带来的快充和轻量化。",
    values: [88, 96, 86, 84, 82],
  },
  solar: {
    title: "光伏与储能",
    text: "光伏逆变器追求长时间高效率。SiC 可帮助提升转换效率、减少散热器和磁性元件体积。",
    values: [94, 88, 76, 78, 86],
  },
  rail: {
    title: "轨道交通",
    text: "牵引系统功率大、热环境严苛。SiC 的高压和高温能力能提升能效，也能减小冷却系统压力。",
    values: [82, 98, 90, 66, 92],
  },
  data: {
    title: "数据中心",
    text: "服务器电源和 UPS 关心每一点损耗。高频 SiC 器件有助于提高功率密度，降低长期电费和散热负担。",
    values: [96, 72, 70, 92, 80],
  },
  charge: {
    title: "快充电源",
    text: "快充桩需要高电压、高功率和高效率。SiC 能让充电模块更紧凑，并减轻风冷或液冷压力。",
    values: [92, 94, 82, 90, 78],
  },
};

function drawRadar(svg, labels, values, options = {}) {
  if (!svg) return;
  clearSvg(svg);
  const cx = 260;
  const cy = 206;
  const maxR = 130;
  const sides = labels.length;
  const start = -Math.PI / 2;
  const dark = options.dark ?? true;

  for (let ring = 1; ring <= 4; ring += 1) {
    const radius = (maxR * ring) / 4;
    const points = labels
      .map((_, index) => {
        const p = polarPoint(cx, cy, radius, start + (Math.PI * 2 * index) / sides);
        return `${p.x},${p.y}`;
      })
      .join(" ");
    svg.appendChild(createSvg("polygon", { points, class: "radar-grid" }));
  }

  labels.forEach((labelText, index) => {
    const angle = start + (Math.PI * 2 * index) / sides;
    const axis = polarPoint(cx, cy, maxR, angle);
    svg.appendChild(createSvg("line", { x1: cx, y1: cy, x2: axis.x, y2: axis.y, class: "radar-grid" }));
    const textPoint = polarPoint(cx, cy, maxR + 42, angle);
    const text = createSvg("text", {
      x: textPoint.x,
      y: textPoint.y + 5,
      "text-anchor": textPoint.x < cx - 10 ? "end" : textPoint.x > cx + 10 ? "start" : "middle",
      class: "radar-label",
      fill: dark ? "rgba(255,255,255,0.86)" : "#171a1f",
    });
    text.textContent = labelText;
    svg.appendChild(text);
  });

  const points = values
    .map((value, index) => {
      const p = polarPoint(cx, cy, (maxR * value) / 100, start + (Math.PI * 2 * index) / sides);
      return `${p.x},${p.y}`;
    })
    .join(" ");
  svg.appendChild(createSvg("polygon", { points, class: "radar-area" }));
  values.forEach((value, index) => {
    const p = polarPoint(cx, cy, (maxR * value) / 100, start + (Math.PI * 2 * index) / sides);
    svg.appendChild(createSvg("circle", { cx: p.x, cy: p.y, r: 6, class: "radar-point" }));
  });
}

function initApplications() {
  const svg = document.querySelector("#appRadar");
  const title = document.querySelector("#appTitle");
  const text = document.querySelector("#appText");
  const update = (key) => {
    const data = appData[key];
    title.textContent = data.title;
    text.textContent = data.text;
    drawRadar(svg, radarLabels, data.values, { dark: true });
  };

  document.querySelectorAll(".app-card").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".app-card").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      update(button.dataset.app);
    });
  });

  update("ev");
}

function initChallengeRadar() {
  const labels = ["晶圆成本", "缺陷控制", "栅氧可靠性", "封装寄生", "系统设计"];
  const values = [92, 88, 72, 76, 70];
  drawRadar(document.querySelector("#challengeRadar"), labels, values, { dark: false });
}

document.addEventListener("DOMContentLoaded", () => {
  initHeroCanvas();
  initReveal();
  initPolytypeControls();
  initMetricControls();
  initTemperatureSlider();
  initSimulator();
  initDeviceControls();
  initApplications();
  initChallengeRadar();
});

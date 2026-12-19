class SpriteStackView {
  static STRIP_GAP_CELLS = 2;

  constructor(model) {
    this.model = model;
    this.sliceCache = [];
    this.cacheDirty = true;

    this.hoverCell = null;
    this.linePreview = null;

    this.dom = {
      workspace: document.getElementById("workspace"),
      inspector: document.getElementById("inspector-panel"),
      editorViewport: document.getElementById("editor-viewport"),
      editorCanvas: document.getElementById("editor-canvas"),
      previewViewport: document.getElementById("preview-viewport"),
      previewCanvas: document.getElementById("preview-canvas"),
      editorTitle: document.getElementById("editor-title"),
      zoomOutput: document.getElementById("zoom-output"),
      sliceSlider: document.getElementById("slice-slider"),
      sliceOutput: document.getElementById("slice-output"),
      brushSize: document.getElementById("brush-size"),
      primaryColor: document.getElementById("primary-color"),
      hexOutput: document.getElementById("hex-output"),
      paletteGrid: document.getElementById("palette-grid"),
      layerStrip: document.getElementById("layer-strip"),
      ctrlSpacing: document.getElementById("ctrl-spacing"),
      outSpacing: document.getElementById("out-spacing"),
      ctrlPitch: document.getElementById("ctrl-pitch"),
      outPitch: document.getElementById("out-pitch"),
      ctrlShading: document.getElementById("ctrl-shading"),
      ctrlCubeMode: document.getElementById("ctrl-cube-mode"),
      ctrlSliceGuide: document.getElementById("ctrl-slice-guide"),
      ctrlSlicePulse: document.getElementById("ctrl-slice-pulse"),
      rotateScope: document.getElementById("rotate-scope"),
      btnStripMode: document.getElementById("btn-strip-mode"),
      btnMirrorX: document.getElementById("btn-mirror-x"),
      btnMirrorY: document.getElementById("btn-mirror-y"),
      btnOnion: document.getElementById("btn-onion"),
      onionAlpha: document.getElementById("onion-alpha"),
      onionAlphaOutput: document.getElementById("onion-alpha-output"),
      btnGrid: document.getElementById("btn-grid"),
      bgThemeSelect: document.getElementById("bg-theme-select"),
      btnBgTheme: document.getElementById("btn-bg-theme"),
      btnAutoRotate: document.getElementById("btn-autorotate"),
      statusCoords: document.getElementById("status-coords"),
      statusDims: document.getElementById("status-dims"),
      statusTool: document.getElementById("status-tool"),
      modalNew: document.getElementById("modal-new"),
      newWidth: document.getElementById("new-width"),
      newHeight: document.getElementById("new-height"),
      newDepth: document.getElementById("new-depth"),
      modalResize: document.getElementById("modal-resize"),
      resizeCurrentDims: document.getElementById("resize-current-dims"),
      resizeSheetInfo: document.getElementById("resize-sheet-info"),
      resizeMode: document.getElementById("resize-mode"),
      resizeWidth: document.getElementById("resize-width"),
      resizeHeight: document.getElementById("resize-height"),
      resizeDepth: document.getElementById("resize-depth"),
      resizeResliceGroup: document.getElementById("resize-reslice-group"),
      resizeReverseZ: document.getElementById("resize-reverse-z"),
      resizeAnchorGroup: document.getElementById("resize-anchor-group"),
      resizeAnchorXY: document.getElementById("resize-anchor-xy"),
      resizeAnchorZ: document.getElementById("resize-anchor-z"),
      modalSprite2D: document.getElementById("modal-sprite2d"),
      s2dInfo: document.getElementById("s2d-info"),
      s2dProfile: document.getElementById("s2d-profile"),
      s2dThickness: document.getElementById("s2d-thickness"),
      s2dRepeat: document.getElementById("s2d-repeat"),
      s2dStep: document.getElementById("s2d-step"),
      s2dTrim: document.getElementById("s2d-trim"),
      modalShortcuts: document.getElementById("modal-shortcuts"),
      shortcutsTbody: document.getElementById("shortcuts-tbody"),
      fileImport: document.getElementById("file-import"),
      fileImportSprite2D: document.getElementById("file-import-sprite2d")
    };

    this.ctx2D = this.dom.editorCanvas.getContext("2d");
    this.ctx3D = this.dom.previewCanvas.getContext("2d");

    this.setupCanvasObservers();
  }

  setupCanvasObservers() {
    const syncSize = (viewport, canvas, callback) => {
      const rect = viewport.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      callback();
    };

    const ro2D = new ResizeObserver(() => syncSize(this.dom.editorViewport, this.dom.editorCanvas, () => this.render2D()));
    const ro3D = new ResizeObserver(() => syncSize(this.dom.previewViewport, this.dom.previewCanvas, () => this.render3D()));

    ro2D.observe(this.dom.editorViewport);
    ro3D.observe(this.dom.previewViewport);
  }

  /* ==================== AUTO-ENQUADRAMENTO 2D E 3D ==================== */

  autoFit2D() {
    const m = this.model;
    const rect = this.dom.editorViewport.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const { sliceW, sliceH, sliceCount } = m.getAxisMetrics();
    const totalCols = m.stripMode ? sliceCount * sliceW + (sliceCount - 1) * SpriteStackView.STRIP_GAP_CELLS : sliceW;
    const fitX = (rect.width * 0.78) / Math.max(1, totalCols);
    const fitY = (rect.height * 0.78) / Math.max(1, sliceH);

    m.zoom2D = Math.max(3, Math.min(48, Math.min(fitX, fitY)));
    m.pan2DX = 0;
    m.pan2DY = 0;
    this.syncUI();
    this.render2D();
  }

  autoFit3D(resetOrientation = false) {
    const m = this.model;
    if (resetOrientation) {
      m.angle3D = 0.65;
      m.pitch3D = 0.56;
    }

    const rect = this.dom.previewViewport.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const diag = Math.hypot(m.width, m.height);
      const layerHFactor = m.cubeMode3D ? Math.max(0.25, m.spacing3D * 0.52) : m.spacing3D / 5.5;
      const stackUnitH = (m.cubeMode3D ? m.depth : Math.max(0, m.depth - 1)) * layerHFactor;
      const fitW = (rect.width * 0.66) / Math.max(1, diag);
      const fitH = (rect.height * 0.72) / Math.max(1, diag * m.pitch3D + stackUnitH);
      m.zoom3D = Math.max(1.2, Math.min(24, Math.min(fitW, fitH)));
    }

    m.pan3DX = 0;
    m.pan3DY = 0;
    this.syncUI();
    this.render3D();
  }

  autoFitCameras(resetOrientation3D = false) {
    this.autoFit2D();
    this.autoFit3D(resetOrientation3D);
  }

  /* ==================== SINCRONIZAÇÃO DE UI ==================== */

  renderAll() {
    this.cacheDirty = true;
    this.syncUI();
    this.renderPalette();
    this.renderLayerStrip();
    this.render2D();
    this.render3D();
  }

  syncUI(tempEyedropper = false) {
    const m = this.model;
    const { sliceCount } = m.getAxisMetrics();

    this.dom.editorTitle.textContent = `Editor 2D — ${SpriteStackModel.AXIS_NAMES[m.axis]}`;
    this.dom.sliceSlider.max = Math.max(0, sliceCount - 1);
    this.dom.sliceSlider.value = m.activeSlice;
    this.dom.sliceOutput.textContent = `${m.activeSlice + 1} / ${sliceCount}`;
    this.dom.brushSize.value = m.brushSize;
    this.dom.primaryColor.value = m.color;
    this.dom.hexOutput.textContent = m.color;
    this.dom.zoomOutput.textContent = `${Math.round((m.zoom2D / 18) * 100)}%`;

    this.dom.ctrlSpacing.value = m.spacing3D;
    this.dom.outSpacing.textContent = Number(m.spacing3D).toFixed(1);
    this.dom.ctrlPitch.value = m.pitch3D;
    this.dom.outPitch.textContent = `${Math.round(m.pitch3D * 100)}%`;
    this.dom.ctrlShading.checked = m.shading3D;
    if (this.dom.ctrlCubeMode) this.dom.ctrlCubeMode.checked = m.cubeMode3D;
    if (this.dom.ctrlSliceGuide) this.dom.ctrlSliceGuide.checked = m.showSliceGuide3D;
    if (this.dom.ctrlSlicePulse) this.dom.ctrlSlicePulse.checked = m.pulseSlice3D;

    this.dom.btnStripMode.classList.toggle("active", m.stripMode);
    this.dom.btnMirrorX.classList.toggle("active", m.mirrorX);
    this.dom.btnMirrorY.classList.toggle("active", m.mirrorY);
    this.dom.btnOnion.classList.toggle("active", m.onionSkin);
    this.dom.btnGrid.classList.toggle("active", m.showGrid);
    this.dom.btnAutoRotate.classList.toggle("active", m.autoRotate3D);

    const onionPct = Math.round(m.onionAlpha * 100);
    if (this.dom.onionAlpha) {
      this.dom.onionAlpha.value = onionPct;
      this.dom.onionAlpha.disabled = !m.onionSkin;
    }
    if (this.dom.onionAlphaOutput) {
      this.dom.onionAlphaOutput.textContent = `${onionPct}%`;
    }

    const theme = SpriteStackModel.BG_THEMES[m.bgTheme] || SpriteStackModel.BG_THEMES.neutral;
    if (this.dom.bgThemeSelect) this.dom.bgThemeSelect.value = m.bgTheme;
    if (this.dom.btnBgTheme) this.dom.btnBgTheme.textContent = `◐ ${theme.label}`;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--checker-a", theme.checkerA);
    rootStyle.setProperty("--checker-b", theme.checkerB);
    rootStyle.setProperty("--viewport-bg", theme.stageBg);

    document.querySelectorAll("[data-axis]").forEach((el) => {
      el.classList.toggle("active", el.dataset.axis === m.axis);
    });

    document.querySelectorAll(".tool-btn").forEach((btn) => {
      const isActive = btn.dataset.tool === m.tool;
      const isTemp = tempEyedropper && btn.dataset.tool === "eyedropper";
      btn.classList.toggle("active", isActive && !tempEyedropper);
      btn.classList.toggle("temp-active", isTemp);
    });

    this.dom.statusDims.textContent = `${m.width} × ${m.height} × ${m.depth}`;
    const toolNames = {
      pencil: "Lápis",
      eraser: "Borracha",
      bucket: "Balde",
      line: "Linha",
      eyedropper: "Conta-Gotas"
    };
    this.dom.statusTool.textContent = `Ferramenta: ${tempEyedropper ? "Conta-Gotas (Alt)" : toolNames[m.tool]}`;

    this.updateActiveStripCard();
    this.syncShortcutHints();
  }

  syncShortcutHints() {
    document.querySelectorAll("[data-key-hint]").forEach((el) => {
      const action = el.dataset.keyHint;
      el.textContent = (this.model.shortcuts[action] || "").toUpperCase();
    });

    const toolActions = ["pencil", "eraser", "bucket", "line", "eyedropper"];
    toolActions.forEach((tool) => {
      const btn = document.querySelector(`.tool-btn[data-tool="${tool}"]`);
      if (!btn) return;
      const key = (this.model.shortcuts[tool] || "").toUpperCase();
      const extra = tool === "pencil" ? " • Botão direito apaga" : tool === "eyedropper" ? " • ou segure Alt" : "";
      btn.title = `${SpriteStackModel.SHORTCUT_LABELS[tool]} (${key})${extra}`;
    });
  }

  updateStatusCoords(cell) {
    if (!cell) {
      this.dom.statusCoords.textContent = "X: — Y: — Z: —";
      return;
    }
    const { x, y, z } = this.model.map2DTo3D(cell.u, cell.v, cell.slice);
    this.dom.statusCoords.textContent = `X: ${x}  Y: ${y}  Z: ${z} (Camada ${z + 1})`;
  }

  renderPalette() {
    const grid = this.dom.paletteGrid;
    grid.innerHTML = "";
    this.model.palette.forEach((hex) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.style.background = hex;
      btn.title = hex;
      btn.dataset.paletteColor = hex;
      btn.classList.toggle("active", hex === this.model.color);
      li.appendChild(btn);
      grid.appendChild(li);
    });
  }

  renderShortcutsTable(recordingAction = null) {
    const tbody = this.dom.shortcutsTbody;
    tbody.innerHTML = "";
    Object.entries(SpriteStackModel.SHORTCUT_LABELS).forEach(([action, label]) => {
      const tr = document.createElement("tr");
      const tdLabel = document.createElement("td");
      tdLabel.textContent = label;

      const tdKey = document.createElement("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shortcut-key-btn";
      btn.dataset.remapAction = action;
      if (recordingAction === action) {
        btn.classList.add("recording");
        btn.textContent = "Pressione...";
      } else {
        btn.textContent = (this.model.shortcuts[action] || "—").toUpperCase();
      }

      tdKey.appendChild(btn);
      tr.append(tdLabel, tdKey);
      tbody.appendChild(tr);
    });
  }

  /* ==================== CACHE DE FATIAS Z & TIRA INFERIOR ==================== */

  rebuildSliceCache() {
    const m = this.model;
    this.sliceCache = [];

    for (let z = 0; z < m.depth; z++) {
      const rawCanvas = document.createElement("canvas");
      rawCanvas.width = m.width;
      rawCanvas.height = m.height;
      const rawCtx = rawCanvas.getContext("2d");
      const rawImg = rawCtx.createImageData(m.width, m.height);
      const rawBuf = new Uint32Array(rawImg.data.buffer);

      const shadedCanvas = document.createElement("canvas");
      shadedCanvas.width = m.width;
      shadedCanvas.height = m.height;
      const shadedCtx = shadedCanvas.getContext("2d");
      const shadedImg = shadedCtx.createImageData(m.width, m.height);
      const shadedBuf = new Uint32Array(shadedImg.data.buffer);

      const shadeFactor = 0.62 + 0.38 * (z / Math.max(1, m.depth - 1));

      for (let y = 0; y < m.height; y++) {
        for (let x = 0; x < m.width; x++) {
          const val = m.getVoxel(x, y, z);
          const idx = y * m.width + x;
          rawBuf[idx] = val;
          if (val) {
            const r = Math.round((val & 255) * shadeFactor);
            const g = Math.round(((val >>> 8) & 255) * shadeFactor);
            const b = Math.round(((val >>> 16) & 255) * shadeFactor);
            shadedBuf[idx] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
          }
        }
      }

      rawCtx.putImageData(rawImg, 0, 0);
      shadedCtx.putImageData(shadedImg, 0, 0);
      this.sliceCache.push({ raw: rawCanvas, shaded: shadedCanvas });
    }
    this.cacheDirty = false;
  }

  renderLayerStrip() {
    if (this.cacheDirty) this.rebuildSliceCache();
    const m = this.model;
    const strip = this.dom.layerStrip;
    strip.innerHTML = "";

    for (let z = 0; z < m.depth; z++) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "layer-card";
      btn.dataset.zLayer = String(z);
      if (m.axis === "top" && m.activeSlice === z) btn.classList.add("active");

      const thumb = document.createElement("canvas");
      thumb.width = m.width;
      thumb.height = m.height;
      const tCtx = thumb.getContext("2d");
      tCtx.imageSmoothingEnabled = false;
      tCtx.drawImage(this.sliceCache[z].raw, 0, 0);

      const label = document.createElement("small");
      label.textContent = z === 0 ? "Base 1" : z === m.depth - 1 ? `Topo ${z + 1}` : `Z ${z + 1}`;

      btn.append(thumb, label);
      li.appendChild(btn);
      strip.appendChild(li);
    }
  }

  updateStripThumbnails() {
    if (this.cacheDirty) this.rebuildSliceCache();
    const cards = this.dom.layerStrip.querySelectorAll(".layer-card canvas");
    if (cards.length !== this.model.depth) {
      this.renderLayerStrip();
      return;
    }
    cards.forEach((canvas, z) => {
      if (canvas.width !== this.model.width || canvas.height !== this.model.height) {
        canvas.width = this.model.width;
        canvas.height = this.model.height;
      }
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.sliceCache[z].raw, 0, 0);
    });
  }

  updateActiveStripCard() {
    const m = this.model;
    this.dom.layerStrip.querySelectorAll(".layer-card").forEach((card) => {
      const z = Number(card.dataset.zLayer);
      card.classList.toggle("active", m.axis === "top" && m.activeSlice === z);
    });
  }

  /* ==================== RENDERIZAÇÃO DO EDITOR 2D ==================== */

  get2DLayout() {
    const m = this.model;
    const { sliceW, sliceH, sliceCount } = m.getAxisMetrics();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cellPx = m.zoom2D * dpr;
    const gap = SpriteStackView.STRIP_GAP_CELLS;

    const totalCols = m.stripMode ? sliceCount * sliceW + (sliceCount - 1) * gap : sliceW;
    const totalRows = sliceH;

    const boardW = totalCols * cellPx;
    const boardH = totalRows * cellPx;
    const originX = (this.dom.editorCanvas.width - boardW) / 2 + m.pan2DX * dpr;
    const originY = (this.dom.editorCanvas.height - boardH) / 2 + m.pan2DY * dpr;

    return { sliceW, sliceH, sliceCount, cellPx, gap, originX, originY, dpr };
  }

  screenToCell2D(clientX, clientY) {
    const rect = this.dom.editorCanvas.getBoundingClientRect();
    const layout = this.get2DLayout();
    const px = (clientX - rect.left) * layout.dpr;
    const py = (clientY - rect.top) * layout.dpr;

    const col = Math.floor((px - layout.originX) / layout.cellPx);
    const row = Math.floor((py - layout.originY) / layout.cellPx);

    if (row < 0 || row >= layout.sliceH) return null;

    if (!this.model.stripMode) {
      if (col < 0 || col >= layout.sliceW) return null;
      return { u: col, v: row, slice: this.model.activeSlice };
    }

    const stride = layout.sliceW + layout.gap;
    if (col < 0) return null;
    const slice = Math.floor(col / stride);
    const u = col - slice * stride;
    if (slice < 0 || slice >= layout.sliceCount || u >= layout.sliceW) return null;
    return { u, v: row, slice };
  }

  render2D() {
    const ctx = this.ctx2D;
    const m = this.model;
    const canvas = this.dom.editorCanvas;
    const layout = this.get2DLayout();
    const theme = SpriteStackModel.BG_THEMES[m.bgTheme] || SpriteStackModel.BG_THEMES.neutral;

    ctx.fillStyle = theme.stageBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const slicesToDraw = m.stripMode
      ? Array.from({ length: layout.sliceCount }, (_, i) => i)
      : [m.activeSlice];

    slicesToDraw.forEach((sliceIdx, orderIdx) => {
      const offsetCols = m.stripMode ? orderIdx * (layout.sliceW + layout.gap) : 0;
      const sx = layout.originX + offsetCols * layout.cellPx;
      const sy = layout.originY;
      const sw = layout.sliceW * layout.cellPx;
      const sh = layout.sliceH * layout.cellPx;

      // Sombra suave atrás do quadro para destacar a área de pintura
      ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
      ctx.fillRect(sx + 3 * layout.dpr, sy + 4 * layout.dpr, sw, sh);

      // Fundo quadriculado de alta visibilidade (realça pixels escuros e claros)
      for (let v = 0; v < layout.sliceH; v++) {
        for (let u = 0; u < layout.sliceW; u++) {
          ctx.fillStyle = (u + v) % 2 === 0 ? theme.checkerA : theme.checkerB;
          ctx.fillRect(
            sx + u * layout.cellPx,
            sy + v * layout.cellPx,
            Math.ceil(layout.cellPx),
            Math.ceil(layout.cellPx)
          );
        }
      }

      // Onion Skin (camada anterior bem visível, com contorno sutil em células vazias)
      if (m.onionSkin && sliceIdx > 0) {
        ctx.save();
        const showOnionGuide = layout.cellPx >= 9;
        for (let v = 0; v < layout.sliceH; v++) {
          for (let u = 0; u < layout.sliceW; u++) {
            const prevHex = SpriteStackModel.uint32ToHex(m.getPixel2D(u, v, sliceIdx - 1));
            if (!prevHex) continue;
            const px = sx + u * layout.cellPx;
            const py = sy + v * layout.cellPx;
            ctx.globalAlpha = m.onionAlpha;
            ctx.fillStyle = prevHex;
            ctx.fillRect(px, py, Math.ceil(layout.cellPx), Math.ceil(layout.cellPx));

            if (showOnionGuide && !m.getPixel2D(u, v, sliceIdx)) {
              ctx.globalAlpha = Math.min(0.95, m.onionAlpha + 0.16);
              ctx.strokeStyle = "rgba(15, 18, 28, 0.42)";
              ctx.lineWidth = Math.max(1, layout.dpr * 0.75);
              ctx.strokeRect(px + 0.5, py + 0.5, Math.max(1, layout.cellPx - 1), Math.max(1, layout.cellPx - 1));
              ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
              ctx.strokeRect(px + 1.5, py + 1.5, Math.max(1, layout.cellPx - 3), Math.max(1, layout.cellPx - 3));
            }
          }
        }
        ctx.restore();
      }

      // Pixels da fatia atual
      for (let v = 0; v < layout.sliceH; v++) {
        for (let u = 0; u < layout.sliceW; u++) {
          const hex = SpriteStackModel.uint32ToHex(m.getPixel2D(u, v, sliceIdx));
          if (!hex) continue;
          ctx.fillStyle = hex;
          ctx.fillRect(
            sx + u * layout.cellPx,
            sy + v * layout.cellPx,
            Math.ceil(layout.cellPx),
            Math.ceil(layout.cellPx)
          );
        }
      }

      // Prévia da ferramenta Linha
      if (this.linePreview && this.linePreview.slice === sliceIdx) {
        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = m.color;
        this.getLineCells(this.linePreview.u0, this.linePreview.v0, this.linePreview.u1, this.linePreview.v1)
          .forEach(([u, v]) => {
            ctx.fillRect(sx + u * layout.cellPx, sy + v * layout.cellPx, layout.cellPx, layout.cellPx);
          });
        ctx.restore();
      }

      // Grade de pixels adaptada ao fundo atual
      if (m.showGrid && layout.cellPx >= 6) {
        ctx.strokeStyle = theme.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let u = 0; u <= layout.sliceW; u++) {
          const x = Math.round(sx + u * layout.cellPx) + 0.5;
          ctx.moveTo(x, sy);
          ctx.lineTo(x, sy + sh);
        }
        for (let v = 0; v <= layout.sliceH; v++) {
          const y = Math.round(sy + v * layout.cellPx) + 0.5;
          ctx.moveTo(sx, y);
          ctx.lineTo(sx + sw, y);
        }
        ctx.stroke();
      }

      // Guias de espelho
      ctx.save();
      ctx.setLineDash([4 * layout.dpr, 4 * layout.dpr]);
      ctx.strokeStyle = "rgba(79, 140, 255, 0.7)";
      ctx.lineWidth = 1.5 * layout.dpr;
      if (m.mirrorX) {
        ctx.beginPath();
        ctx.moveTo(sx + sw / 2, sy);
        ctx.lineTo(sx + sw / 2, sy + sh);
        ctx.stroke();
      }
      if (m.mirrorY) {
        ctx.beginPath();
        ctx.moveTo(sx, sy + sh / 2);
        ctx.lineTo(sx + sw, sy + sh / 2);
        ctx.stroke();
      }
      ctx.restore();

      // Moldura da fatia
      ctx.strokeStyle = sliceIdx === m.activeSlice ? "#4f8cff" : "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = (sliceIdx === m.activeSlice ? 2 : 1) * layout.dpr;
      ctx.strokeRect(sx, sy, sw, sh);

      // Rótulo no modo Tira Lado a Lado
      if (m.stripMode) {
        ctx.fillStyle = sliceIdx === m.activeSlice ? "#7eb0ff" : "#9aa3b5";
        ctx.font = `600 ${11 * layout.dpr}px system-ui`;
        const tag = sliceIdx === 0 ? "Base (1)" : sliceIdx === layout.sliceCount - 1 ? `Topo (${sliceIdx + 1})` : `${sliceIdx + 1}`;
        ctx.fillText(tag, sx, sy - 6 * layout.dpr);
      }

      // Cursor de hover
      if (this.hoverCell && this.hoverCell.slice === sliceIdx) {
        const radius = Math.floor(m.brushSize / 2);
        const start = -radius;
        const sizePx = m.brushSize * layout.cellPx;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5 * layout.dpr;
        ctx.strokeRect(
          sx + (this.hoverCell.u + start) * layout.cellPx,
          sy + (this.hoverCell.v + start) * layout.cellPx,
          sizePx,
          sizePx
        );
      }
    });
  }

  getLineCells(u0, v0, u1, v1) {
    const pts = [];
    let x0 = u0;
    let y0 = v0;
    const dx = Math.abs(u1 - u0);
    const dy = Math.abs(v1 - v0);
    const sx = u0 < u1 ? 1 : -1;
    const sy = v0 < v1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      pts.push([x0, y0]);
      if (x0 === u1 && y0 === v1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
    return pts;
  }

  /* ==================== RENDERIZAÇÃO 3D (SPRITE STACKING 360°) ==================== */

  render3D() {
    if (this.cacheDirty || this.sliceCache.length !== this.model.depth) this.rebuildSliceCache();

    const ctx = this.ctx3D;
    const canvas = this.dom.previewCanvas;
    const m = this.model;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const theme = SpriteStackModel.BG_THEMES[m.bgTheme] || SpriteStackModel.BG_THEMES.neutral;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2 + m.pan3DX * dpr;
    const cy = canvas.height / 2 + m.pan3DY * dpr;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(canvas.width, canvas.height) * 0.68);
    grad.addColorStop(0, theme.gradInner);
    grad.addColorStop(1, theme.gradOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = m.zoom3D * dpr;
    const useCubeMode = m.cubeMode3D && (m.width * m.height * m.depth <= 250000);
    const stepY = useCubeMode
      ? scale * Math.max(0.25, m.spacing3D * 0.52)
      : m.spacing3D * (scale / 5.5);
    const totalStackH = (useCubeMode ? m.depth : Math.max(0, m.depth - 1)) * stepY;
    // Centraliza o bloco 3D exatamente no eixo vertical do visualizador
    const baseY = cy + totalStackH * 0.5;
    const drawW = m.width * scale;
    const drawH = m.height * scale;

    // Plataforma / Bússola de base para orientar os 5 eixos
    ctx.save();
    ctx.translate(cx, useCubeMode ? baseY : baseY + stepY * 0.5);
    ctx.scale(1, m.pitch3D);
    ctx.rotate(m.angle3D);
    ctx.strokeStyle = theme.compassStroke;
    ctx.lineWidth = 1.5 * dpr;
    ctx.strokeRect(-drawW / 2, -drawH / 2, drawW, drawH);

    // Seta indicando a "Frente" (+Y)
    ctx.fillStyle = theme.compassArrow;
    ctx.beginPath();
    ctx.moveTo(0, drawH / 2 + 12 * dpr);
    ctx.lineTo(-6 * dpr, drawH / 2 + 4 * dpr);
    ctx.lineTo(6 * dpr, drawH / 2 + 4 * dpr);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const guideRgb = m.bgTheme === "light" ? "2, 132, 199" : "56, 189, 248";
    // Pulso suave em azul (~2,4s por ciclo) nos cubos/pixels da camada selecionada
    const pulse = m.pulseSlice3D ? 0.5 - 0.5 * Math.cos(performance.now() * 0.0026) : 0;

    if (useCubeMode) {
      this.renderVoxelsAsCubes(ctx, cx, baseY, scale, stepY, dpr, guideRgb, pulse);
    } else {
      // Empilhamento clássico das fatias (Base -> Topo) com sub-passos para volume sólido
      const subPasses = Math.max(1, Math.min(4, Math.ceil(stepY / dpr)));
      const sliceCenterOffset = 0.5 * ((subPasses - 1) / subPasses);

      ctx.imageSmoothingEnabled = false;
      for (let z = 0; z < m.depth; z++) {
        let source = m.shading3D ? this.sliceCache[z].shaded : this.sliceCache[z].raw;
        if (pulse > 0.01 && m.axis === "top" && z === m.activeSlice) {
          source = this.getPulsedSliceCanvas(source, pulse);
        }
        for (let p = 0; p < subPasses; p++) {
          const yPos = baseY - (z + p / subPasses) * stepY;
          ctx.save();
          ctx.translate(cx, yPos);
          ctx.scale(1, m.pitch3D);
          ctx.rotate(m.angle3D);
          ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        }

        if (m.showSliceGuide3D && m.axis === "top" && z === m.activeSlice) {
          ctx.save();
          ctx.translate(cx, baseY - (z + sliceCenterOffset) * stepY);
          ctx.scale(1, m.pitch3D);
          ctx.rotate(m.angle3D);
          ctx.fillStyle = `rgba(${guideRgb}, 0.14)`;
          ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
          ctx.restore();
        }
      }

      if (m.showSliceGuide3D) {
        this.drawActiveSliceBox3D(ctx, cx, baseY, scale, stepY, dpr, guideRgb, { backOnly: false, fillFaces: true });
      }
    }

    // Indicador discreto do ângulo em graus com contraste garantido
    const deg = (((Math.round((m.angle3D * 180) / Math.PI) % 360) + 360) % 360);
    ctx.fillStyle = "rgba(12, 14, 20, 0.58)";
    ctx.fillRect(6 * dpr, 5 * dpr, 40 * dpr, 17 * dpr);
    ctx.fillStyle = "rgba(240, 243, 250, 0.92)";
    ctx.font = `600 ${11 * dpr}px ui-monospace, monospace`;
    ctx.fillText(`${deg}°`, 10 * dpr, 17 * dpr);
  }

  /** Aplica o brilho azul apenas nos pixels opacos da fatia ativa (modo clássico de fatias). */
  getPulsedSliceCanvas(source, pulse) {
    if (!this.pulseCanvas) {
      this.pulseCanvas = document.createElement("canvas");
      this.pulseCtx = this.pulseCanvas.getContext("2d");
    }
    const c = this.pulseCanvas;
    const pctx = this.pulseCtx;
    if (c.width !== source.width || c.height !== source.height) {
      c.width = source.width;
      c.height = source.height;
    }
    pctx.globalCompositeOperation = "source-over";
    pctx.clearRect(0, 0, c.width, c.height);
    pctx.drawImage(source, 0, 0);
    pctx.globalCompositeOperation = "source-atop";
    pctx.fillStyle = `rgba(56, 172, 255, ${(pulse * 0.68).toFixed(3)})`;
    pctx.fillRect(0, 0, c.width, c.height);
    pctx.globalCompositeOperation = "source-over";
    return c;
  }

  /** Renderiza o volume como cubos 3D ortográficos (com culling de faces e ordem exata do pintor). */
  renderVoxelsAsCubes(ctx, cx, baseY, scale, stepY, dpr, guideRgb, pulse = 0) {
    const m = this.model;
    const w = m.width;
    const h = m.height;
    const d = m.depth;
    const planeSize = w * h;
    const voxels = m.voxels;

    const { x0: ax0, x1: ax1, y0: ay0, y1: ay1, z0: az0, z1: az1 } = this.getActiveSliceBounds3D();
    const pulseActive = pulse > 0.01;
    const pulseMix = pulse * 0.68;
    const normalStroke = "rgba(10, 12, 18, 0.30)";
    const activeStroke = `rgba(110, 210, 255, ${(0.35 + pulse * 0.55).toFixed(2)})`;

    const cos = Math.cos(m.angle3D);
    const sin = Math.sin(m.angle3D);
    const pitch = m.pitch3D;

    const ux = cos * scale;
    const uy = sin * scale * pitch;
    const vx = -sin * scale;
    const vy = cos * scale * pitch;
    const wz = -stepY;

    const halfW = w / 2;
    const halfH = h / 2;

    const showXPos = sin >= 0;
    const showYPos = cos >= 0;
    const xStart = showXPos ? 0 : w - 1;
    const xEnd = showXPos ? w : -1;
    const xStep = showXPos ? 1 : -1;
    const yStart = showYPos ? 0 : h - 1;
    const yEnd = showYPos ? h : -1;
    const yStep = showYPos ? 1 : -1;

    const drawEdges = scale >= 3.2 * dpr;
    ctx.lineWidth = Math.max(0.55, 0.65 * dpr);
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(10, 12, 18, 0.30)";

    // Desenha arestas traseiras do retângulo da camada ativa por trás dos voxels
    if (m.showSliceGuide3D) {
      this.drawActiveSliceBox3D(ctx, cx, baseY, scale, stepY, dpr, guideRgb, { backOnly: true, fillFaces: false });
    }

    const drawQuad = (x0, y0, x1, y1, x2, y2, x3, y3, fill) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
      if (drawEdges) ctx.stroke();
    };

    const shadedHex = (r, g, b, mult) =>
      `rgb(${Math.round(r * mult)},${Math.round(g * mult)},${Math.round(b * mult)})`;

    for (let z = 0; z < d; z++) {
      const zOff = z * planeSize;
      const zScreenY = baseY + z * wz;
      const heightShade = m.shading3D ? 0.84 + 0.16 * (z / Math.max(1, d - 1)) : 1;
      const topMult = m.shading3D ? heightShade : 1;
      const xMult = m.shading3D ? heightShade * 0.80 : 0.90;
      const yMult = m.shading3D ? heightShade * 0.66 : 0.80;

      for (let y = yStart; y !== yEnd; y += yStep) {
        const fy = y - halfH;
        const yOff = zOff + y * w;
        const basePy = zScreenY + fy * vy;
        const basePx = cx + fy * vx;

        for (let x = xStart; x !== xEnd; x += xStep) {
          const val = voxels[yOff + x];
          if (!val) continue;

          // Culling por vizinhos opacos (apenas faces externas visíveis)
          const showTop = z === d - 1 || !voxels[yOff + x + planeSize];
          const nx = showXPos ? x + 1 : x - 1;
          const showX = nx < 0 || nx >= w || !voxels[yOff + nx];
          const ny = showYPos ? y + 1 : y - 1;
          const showY = ny < 0 || ny >= h || !voxels[zOff + ny * w + x];

          if (!showTop && !showX && !showY) continue;

          let r = val & 255;
          let g = (val >>> 8) & 255;
          let b = (val >>> 16) & 255;

          const isActiveVoxel =
            pulseActive &&
            z >= az0 && z < az1 &&
            y >= ay0 && y < ay1 &&
            x >= ax0 && x < ax1;

          if (isActiveVoxel) {
            r += (56 - r) * pulseMix;
            g += (172 - g) * pulseMix;
            b += (255 - b) * pulseMix;
          }
          ctx.strokeStyle = isActiveVoxel ? activeStroke : normalStroke;

          const fx = x - halfW;
          const b00x = basePx + fx * ux;
          const b00y = basePy + fx * uy;
          const b10x = b00x + ux;
          const b10y = b00y + uy;
          const b01x = b00x + vx;
          const b01y = b00y + vy;
          const b11x = b10x + vx;
          const b11y = b10y + vy;

          const t00y = b00y + wz;
          const t10y = b10y + wz;
          const t01y = b01y + wz;
          const t11y = b11y + wz;

          if (showX) {
            const fillX = shadedHex(r, g, b, xMult);
            if (showXPos) {
              drawQuad(b10x, b10y, b11x, b11y, b11x, t11y, b10x, t10y, fillX);
            } else {
              drawQuad(b00x, b00y, b01x, b01y, b01x, t01y, b00x, t00y, fillX);
            }
          }

          if (showY) {
            const fillY = shadedHex(r, g, b, yMult);
            if (showYPos) {
              drawQuad(b01x, b01y, b11x, b11y, b11x, t11y, b01x, t01y, fillY);
            } else {
              drawQuad(b00x, b00y, b10x, b10y, b10x, t10y, b00x, t00y, fillY);
            }
          }

          if (showTop) {
            drawQuad(b00x, t00y, b10x, t10y, b11x, t11y, b01x, t01y, shadedHex(r, g, b, topMult));
          }
        }
      }

      // Faixa sutil na ordem Z logo acima da camada ativa (dá profundidade imediata)
      if (m.showSliceGuide3D && m.axis === "top" && z === m.activeSlice) {
        const yFloor = baseY + (z + 1) * wz;
        ctx.save();
        ctx.translate(cx, yFloor);
        ctx.scale(1, pitch);
        ctx.rotate(m.angle3D);
        ctx.fillStyle = `rgba(${guideRgb}, 0.12)`;
        ctx.fillRect(-halfW * scale, -halfH * scale, w * scale, h * scale);
        ctx.restore();
      }
    }

    // Retângulo 3D frontal da camada selecionada (sempre visível para facilitar edição)
    if (m.showSliceGuide3D) {
      this.drawActiveSliceBox3D(ctx, cx, baseY, scale, stepY, dpr, guideRgb, { backOnly: false, fillFaces: true });
    }
  }

  project3DPoint(cx, baseY, scale, stepY, x, y, z) {
    const m = this.model;
    const lx = (x - m.width / 2) * scale;
    const ly = (y - m.height / 2) * scale;
    const cos = Math.cos(m.angle3D);
    const sin = Math.sin(m.angle3D);
    return {
      x: cx + lx * cos - ly * sin,
      y: (baseY - z * stepY) + (lx * sin + ly * cos) * m.pitch3D
    };
  }

  getActiveSliceBounds3D() {
    const m = this.model;
    if (m.axis === "front") {
      const y = m.height - 1 - m.activeSlice;
      return { x0: 0, x1: m.width, y0: y, y1: y + 1, z0: 0, z1: m.depth };
    }
    if (m.axis === "back") {
      const y = m.activeSlice;
      return { x0: 0, x1: m.width, y0: y, y1: y + 1, z0: 0, z1: m.depth };
    }
    if (m.axis === "left") {
      const x = m.activeSlice;
      return { x0: x, x1: x + 1, y0: 0, y1: m.height, z0: 0, z1: m.depth };
    }
    if (m.axis === "right") {
      const x = m.width - 1 - m.activeSlice;
      return { x0: x, x1: x + 1, y0: 0, y1: m.height, z0: 0, z1: m.depth };
    }
    return { x0: 0, x1: m.width, y0: 0, y1: m.height, z0: m.activeSlice, z1: m.activeSlice + 1 };
  }

  /** Desenha o retângulo/prisma 3D semitransparente que envolve exatamente a camada selecionada. */
  drawActiveSliceBox3D(ctx, cx, baseY, scale, stepY, dpr, guideRgb, { backOnly = false, fillFaces = true } = {}) {
    const m = this.model;
    const { x0, x1, y0, y1, z0, z1 } = this.getActiveSliceBounds3D();
    const p = (x, y, z) => this.project3DPoint(cx, baseY, scale, stepY, x, y, z);

    const b00 = p(x0, y0, z0);
    const b10 = p(x1, y0, z0);
    const b11 = p(x1, y1, z0);
    const b01 = p(x0, y1, z0);
    const t00 = p(x0, y0, z1);
    const t10 = p(x1, y0, z1);
    const t11 = p(x1, y1, z1);
    const t01 = p(x0, y1, z1);

    const sin = Math.sin(m.angle3D);
    const cos = Math.cos(m.angle3D);
    const showXPos = sin >= 0;
    const showYPos = cos >= 0;

    const poly = (pts, fill, stroke) => {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    };

    ctx.save();
    ctx.lineJoin = "round";

    if (backOnly) {
      ctx.strokeStyle = `rgba(${guideRgb}, 0.36)`;
      ctx.lineWidth = 1.2 * dpr;
      ctx.setLineDash([4 * dpr, 3 * dpr]);
      poly([b00, b10, b11, b01], `rgba(${guideRgb}, 0.08)`, `rgba(${guideRgb}, 0.38)`);
      ctx.setLineDash([]);
      ctx.restore();
      return;
    }

    const sideFill = fillFaces ? `rgba(${guideRgb}, 0.14)` : null;
    const topFill = fillFaces ? `rgba(${guideRgb}, 0.06)` : null;
    const edgeColor = `rgba(${guideRgb}, 0.84)`;
    ctx.lineWidth = 1.7 * dpr;

    // Faces laterais frontais do retângulo da camada
    poly(showXPos ? [b10, b11, t11, t10] : [b00, b01, t01, t00], sideFill, edgeColor);
    poly(showYPos ? [b01, b11, t11, t01] : [b00, b10, t10, t00], sideFill, edgeColor);
    // Face superior do retângulo
    poly([t00, t10, t11, t01], topFill, edgeColor);

    ctx.restore();
  }
}
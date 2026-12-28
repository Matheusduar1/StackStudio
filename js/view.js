class SpriteStackView {
  static STRIP_GAP_CELLS = 2;
  static MAX_CUBE_FACES = 60000;
  static MAX_EXPORT_SIDE = 8192;

  static TOOL_NAMES = {
    pencil: "Lápis",
    eraser: "Borracha",
    bucket: "Balde",
    line: "Linha",
    rect: "Retângulo",
    ellipse: "Elipse",
    eyedropper: "Conta-gotas"
  };

  static TOOL_HINTS = {
    pencil: "Botão direito apaga • Shift + clique liga ao último ponto • Alt pega a cor",
    eraser: "Arraste para apagar • Shift + clique apaga em linha reta",
    bucket: "Clique preenche a área • Shift + clique troca a cor no modelo todo • Botão direito esvazia",
    line: "Arraste para traçar • Shift trava em 45° • Esc cancela",
    rect: "Arraste para desenhar • Shift faz um quadrado • Esc cancela",
    ellipse: "Arraste para desenhar • Shift faz um círculo • Esc cancela",
    eyedropper: "Clique em um pixel, ou no modelo 3D, para pegar a cor"
  };

  static PREVIEW_HINT = "Arraste para girar • Clique vai até a fatia • Espaço + arraste move • Scroll aproxima";

  constructor(model) {
    this.model = model;

    // Cache de renderização: camadas Z (imagem) e superfície visível (voxels expostos por quadrante)
    this.layerCache = [];
    this.surfaceCache = new Map();
    this.checkerCache = null;

    this.hoverCell = null;
    this.shapePreview = null;
    this.pendingParts = new Set();
    this.frameRequest = 0;
    this.visibleThumbs = new Set();
    this.staleThumbs = new Set();
    this.lastActiveLayer = -1;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Enquanto o usuário não mexer no zoom/posição, o conteúdo acompanha o tamanho do painel
    this.autoFit2DActive = true;
    this.autoFit3DActive = true;

    const byId = (id) => document.getElementById(id);
    this.dom = {
      workspace: byId("workspace"),
      inspector: byId("inspector-panel"),
      editorViewport: byId("editor-viewport"),
      editorCanvas: byId("editor-canvas"),
      previewViewport: byId("preview-viewport"),
      previewCanvas: byId("preview-canvas"),
      editorTitle: byId("editor-title"),
      projectName: byId("project-name"),
      saveState: byId("save-state"),
      btnUndo: byId("btn-undo"),
      btnRedo: byId("btn-redo"),
      zoomOutput: byId("zoom-output"),
      sliceSlider: byId("slice-slider"),
      sliceOutput: byId("slice-output"),
      btnPrevSlice: byId("btn-prev-slice"),
      btnNextSlice: byId("btn-next-slice"),
      toolName: byId("tool-name"),
      brushField: byId("brush-field"),
      brushSize: byId("brush-size"),
      brushOutput: byId("brush-output"),
      btnShapeFill: byId("btn-shape-fill"),
      primaryColor: byId("primary-color"),
      hexOutput: byId("hex-output"),
      paletteGrid: byId("palette-grid"),
      paletteSelect: byId("palette-select"),
      layerStrip: byId("layer-strip"),
      ctrlSpacing: byId("ctrl-spacing"),
      outSpacing: byId("out-spacing"),
      ctrlPitch: byId("ctrl-pitch"),
      outPitch: byId("out-pitch"),
      ctrlShading: byId("ctrl-shading"),
      ctrlCubeMode: byId("ctrl-cube-mode"),
      ctrlSliceGuide: byId("ctrl-slice-guide"),
      ctrlSlicePulse: byId("ctrl-slice-pulse"),
      rotateScope: byId("rotate-scope"),
      btnStripMode: byId("btn-strip-mode"),
      btnMirrorX: byId("btn-mirror-x"),
      btnMirrorY: byId("btn-mirror-y"),
      btnOnion: byId("btn-onion"),
      onionAlpha: byId("onion-alpha"),
      onionAlphaOutput: byId("onion-alpha-output"),
      btnGrid: byId("btn-grid"),
      bgThemeSelect: byId("bg-theme-select"),
      btnAutoRotate: byId("btn-autorotate"),
      statusCoords: byId("status-coords"),
      statusDims: byId("status-dims"),
      statusHint: byId("status-hint"),
      toasts: byId("toasts"),
      dropOverlay: byId("drop-overlay"),
      modalNew: byId("modal-new"),
      newWidth: byId("new-width"),
      newHeight: byId("new-height"),
      newDepth: byId("new-depth"),
      thumbCar: byId("thumb-car"),
      thumbHouse: byId("thumb-house"),
      modalExport: byId("modal-export"),
      exportCanvas: byId("export-canvas"),
      exportInfo: byId("export-info"),
      exportScale: byId("export-scale"),
      exportColumns: byId("export-columns"),
      exportColumnsField: byId("export-columns-field"),
      exportFrames: byId("export-frames"),
      exportFramesField: byId("export-frames-field"),
      exportSubmit: byId("export-submit"),
      modalResize: byId("modal-resize"),
      resizeCurrentDims: byId("resize-current-dims"),
      resizeSheetInfo: byId("resize-sheet-info"),
      resizeMode: byId("resize-mode"),
      resizeWidth: byId("resize-width"),
      resizeHeight: byId("resize-height"),
      resizeDepth: byId("resize-depth"),
      resizeResliceGroup: byId("resize-reslice-group"),
      resizeReverseZ: byId("resize-reverse-z"),
      resizeAnchorGroup: byId("resize-anchor-group"),
      resizeAnchorXY: byId("resize-anchor-xy"),
      resizeAnchorZ: byId("resize-anchor-z"),
      modalSprite2D: byId("modal-sprite2d"),
      s2dInfo: byId("s2d-info"),
      s2dProfile: byId("s2d-profile"),
      s2dThickness: byId("s2d-thickness"),
      s2dRepeat: byId("s2d-repeat"),
      s2dStep: byId("s2d-step"),
      s2dTrim: byId("s2d-trim"),
      modalShortcuts: byId("modal-shortcuts"),
      shortcutsTbody: byId("shortcuts-tbody"),
      fileImport: byId("file-import"),
      fileImportSprite2D: byId("file-import-sprite2d"),
      fileOpenProject: byId("file-open-project")
    };

    this.ctx2D = this.dom.editorCanvas.getContext("2d");
    this.ctx3D = this.dom.previewCanvas.getContext("2d");

    this.thumbObserver = new IntersectionObserver((entries) => this.onThumbVisibility(entries), {
      root: this.dom.layerStrip,
      rootMargin: "0px 200px"
    });

    Object.entries(SpriteStackModel.PALETTES).forEach(([key, { label }]) => {
      this.dom.paletteSelect.add(new Option(label, key));
    });

    this.setupCanvasObservers();
  }

  get dpr() {
    return Math.min(window.devicePixelRatio || 1, 2);
  }

  get theme() {
    return SpriteStackModel.BG_THEMES[this.model.bgTheme] || SpriteStackModel.BG_THEMES.neutral;
  }

  setupCanvasObservers() {
    const syncSize = (viewport, canvas) => {
      const rect = viewport.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * this.dpr));
      const h = Math.max(1, Math.floor(rect.height * this.dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    // Redimensionar limpa o canvas, então estes desenhos são imediatos para não piscar
    new ResizeObserver(() => {
      syncSize(this.dom.editorViewport, this.dom.editorCanvas);
      if (this.autoFit2DActive) this.autoFit2D();
      this.render2D();
    }).observe(this.dom.editorViewport);

    new ResizeObserver(() => {
      syncSize(this.dom.previewViewport, this.dom.previewCanvas);
      if (this.autoFit3DActive) this.autoFit3D();
      this.render3D();
    }).observe(this.dom.previewViewport);
  }

  /* ==================== AGENDADOR DE RENDERIZAÇÃO ==================== */

  /**
   * Marca partes da tela para atualizar no próximo quadro. Vários eventos no mesmo quadro
   * (ex.: um traço rápido) resultam em uma única renderização.
   * Partes: "ui", "palette", "strip", "thumbs", "2d", "3d".
   */
  invalidate(...parts) {
    parts.forEach((part) => this.pendingParts.add(part));
    if (!this.frameRequest) this.frameRequest = requestAnimationFrame(() => this.flush());
  }

  flush() {
    cancelAnimationFrame(this.frameRequest);
    this.frameRequest = 0;
    const parts = this.pendingParts;
    this.pendingParts = new Set();
    if (parts.has("strip")) this.renderLayerStrip();
    else if (parts.has("thumbs")) this.updateStripThumbnails();
    if (parts.has("ui")) this.syncUI();
    if (parts.has("palette")) this.renderPalette();
    if (parts.has("2d")) this.render2D();
    if (parts.has("3d")) this.render3D();
  }

  renderAll() {
    this.model.allLayersDirty = true;
    this.invalidate("ui", "palette", "strip", "2d", "3d");
  }

  /* ==================== AUTO-ENQUADRAMENTO 2D E 3D ==================== */

  autoFit2D() {
    const m = this.model;
    const rect = this.dom.editorViewport.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const { sliceW, sliceH, sliceCount } = m.getAxisMetrics();
    const totalCols = m.stripMode ? sliceCount * sliceW + (sliceCount - 1) * SpriteStackView.STRIP_GAP_CELLS : sliceW;
    const fitX = (rect.width * 0.86) / Math.max(1, totalCols);
    const fitY = (rect.height * 0.86) / Math.max(1, sliceH);

    m.zoom2D = Math.max(3, Math.min(48, Math.min(fitX, fitY)));
    m.pan2DX = 0;
    m.pan2DY = 0;
    this.autoFit2DActive = true;
    this.invalidate("ui", "2d");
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
      const layerHFactor = this.usesCubes() ? Math.max(0.25, m.spacing3D * 0.52) : m.spacing3D / 5.5;
      const fitW = (rect.width * 0.8) / Math.max(1, diag);
      const fitH = (rect.height * 0.78) / Math.max(1, diag * m.pitch3D + m.depth * layerHFactor);
      m.zoom3D = Math.max(1.2, Math.min(24, Math.min(fitW, fitH)));
    }

    m.pan3DX = 0;
    m.pan3DY = 0;
    this.autoFit3DActive = true;
    this.invalidate("ui", "3d");
  }

  autoFitCameras(resetOrientation3D = false) {
    this.autoFit2D();
    this.autoFit3D(resetOrientation3D);
  }

  /** Aplica zoom no editor mantendo fixo o ponto (px, py), relativo ao centro da área. */
  zoom2DAt(factor, px = 0, py = 0) {
    const m = this.model;
    const nextZoom = Math.max(2, Math.min(64, m.zoom2D * factor));
    const ratio = nextZoom / m.zoom2D;
    m.pan2DX = px - (px - m.pan2DX) * ratio;
    m.pan2DY = py - (py - m.pan2DY) * ratio;
    m.zoom2D = nextZoom;
    this.autoFit2DActive = false;
    this.invalidate("ui", "2d");
  }

  /* ==================== SINCRONIZAÇÃO DE UI ==================== */

  syncUI() {
    const m = this.model;
    const d = this.dom;
    const tempEyedropper = document.body.classList.contains("alt-eyedropper");
    const { sliceCount } = m.getAxisMetrics();
    const setPressed = (el, on) => {
      el.classList.toggle("active", on);
      el.setAttribute("aria-pressed", String(on));
    };

    d.editorTitle.textContent = `Editor 2D — ${SpriteStackModel.AXIS_NAMES[m.axis]}`;
    if (document.activeElement !== d.projectName) d.projectName.value = m.doc.name;
    document.title = `${m.doc.name} — StackStudio Pro`;
    d.btnUndo.disabled = !m.canUndo;
    d.btnRedo.disabled = !m.canRedo;

    d.sliceSlider.max = Math.max(0, sliceCount - 1);
    d.sliceSlider.value = m.activeSlice;
    d.sliceOutput.textContent = `${m.activeSlice + 1} / ${sliceCount}`;
    d.btnPrevSlice.disabled = m.activeSlice === 0;
    d.btnNextSlice.disabled = m.activeSlice === sliceCount - 1;
    d.zoomOutput.textContent = `${Math.round((m.zoom2D / 18) * 100)}%`;

    const isShape = m.tool === "rect" || m.tool === "ellipse";
    d.toolName.textContent = SpriteStackView.TOOL_NAMES[tempEyedropper ? "eyedropper" : m.tool];
    d.brushSize.value = m.brushSize;
    d.brushOutput.textContent = `${m.brushSize}px`;
    d.brushSize.disabled = m.tool === "bucket" || m.tool === "eyedropper" || (isShape && m.shapeFilled);
    d.btnShapeFill.hidden = !isShape;
    setPressed(d.btnShapeFill, m.shapeFilled);
    d.primaryColor.value = m.color;
    d.hexOutput.textContent = m.color;

    d.ctrlSpacing.value = m.spacing3D;
    d.outSpacing.textContent = Number(m.spacing3D).toFixed(1);
    d.ctrlPitch.value = m.pitch3D;
    d.outPitch.textContent = `${Math.round(m.pitch3D * 100)}%`;
    d.ctrlShading.checked = m.shading3D;
    d.ctrlCubeMode.checked = m.cubeMode3D;
    d.ctrlSliceGuide.checked = m.showSliceGuide3D;
    d.ctrlSlicePulse.checked = m.pulseSlice3D;

    setPressed(d.btnStripMode, m.stripMode);
    setPressed(d.btnMirrorX, m.mirrorX);
    setPressed(d.btnMirrorY, m.mirrorY);
    setPressed(d.btnOnion, m.onionSkin);
    setPressed(d.btnGrid, m.showGrid);
    setPressed(d.btnAutoRotate, m.autoRotate3D);
    document.querySelectorAll("[data-check]").forEach((el) => {
      el.setAttribute("aria-checked", String(Boolean(m[el.dataset.check])));
    });

    const onionPct = Math.round(m.onionAlpha * 100);
    d.onionAlpha.value = onionPct;
    d.onionAlpha.disabled = !m.onionSkin;
    d.onionAlphaOutput.textContent = `${onionPct}%`;

    d.bgThemeSelect.value = m.bgTheme;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--checker-a", this.theme.checkerA);
    rootStyle.setProperty("--checker-b", this.theme.checkerB);
    rootStyle.setProperty("--viewport-bg", this.theme.stageBg);

    document.querySelectorAll("[data-axis]").forEach((el) => {
      const on = el.dataset.axis === m.axis;
      el.classList.toggle("active", on);
      el.setAttribute(el.hasAttribute("role") ? "aria-checked" : "aria-pressed", String(on));
    });

    document.querySelectorAll(".tool-btn").forEach((btn) => {
      const isActive = btn.dataset.tool === m.tool;
      setPressed(btn, isActive && !tempEyedropper);
      btn.classList.toggle("temp-active", tempEyedropper && btn.dataset.tool === "eyedropper");
    });

    d.statusDims.textContent = `${m.width} × ${m.height} × ${m.depth}`;
    this.updateHint();
    this.updateActiveStripCard();
    this.syncShortcutHints();
  }

  updateHint() {
    const { TOOL_HINTS, PREVIEW_HINT } = SpriteStackView;
    this.dom.statusHint.textContent = this.isPreviewHovered ? PREVIEW_HINT : TOOL_HINTS[this.model.tool];
  }

  static formatShortcut(combo) {
    return (combo || "")
      .split("+")
      .filter(Boolean)
      .map((part) => (part.length > 1 ? part[0].toUpperCase() + part.slice(1) : part.toUpperCase()))
      .join("+");
  }

  syncShortcutHints() {
    const { shortcuts } = this.model;
    const format = SpriteStackView.formatShortcut;
    document.querySelectorAll("[data-key-hint]").forEach((el) => {
      el.textContent = format(shortcuts[el.dataset.keyHint]);
    });

    const withKey = (label, action) => (shortcuts[action] ? `${label} (${format(shortcuts[action])})` : label);
    document.querySelectorAll(".tool-btn").forEach((btn) => {
      const { tool } = btn.dataset;
      btn.title = withKey(SpriteStackModel.SHORTCUT_LABELS[tool], tool);
    });

    const d = this.dom;
    d.btnUndo.title = withKey("Desfazer", "undo");
    d.btnRedo.title = withKey("Refazer", "redo");
    d.btnPrevSlice.title = withKey("Fatia anterior", "prevSlice");
    d.btnNextSlice.title = withKey("Próxima fatia", "nextSlice");
    d.btnMirrorX.title = withKey("Desenhar espelhado na horizontal", "mirrorX");
    d.btnMirrorY.title = withKey("Desenhar espelhado na vertical", "mirrorY");
    d.btnOnion.title = withKey("Mostrar a fatia anterior por baixo", "onionSkin");
    d.btnGrid.title = withKey("Grade de pixels", "toggleGrid");
    d.btnStripMode.title = withKey("Ver e pintar todas as fatias lado a lado", "stripMode");
  }

  updateStatusCoords(cell) {
    if (!cell) {
      this.dom.statusCoords.textContent = "X —  Y —  Z —";
      return;
    }
    const { x, y, z } = this.model.map2DTo3D(cell.u, cell.v, cell.slice);
    this.dom.statusCoords.textContent = `X ${x}  Y ${y}  Z ${z} (camada ${z + 1})`;
  }

  setSaveState(text, isWarning = false) {
    this.dom.saveState.textContent = text;
    this.dom.saveState.classList.toggle("warning", isWarning);
  }

  /** Aviso temporário, com um botão de ação opcional: { label, run }. */
  toast(message, { action = null, error = false, duration = 5000 } = {}) {
    const item = document.createElement("p");
    item.className = error ? "toast error" : "toast";
    const text = document.createElement("span");
    text.textContent = message;
    item.append(text);

    let timer = 0;
    const dismiss = () => {
      clearTimeout(timer);
      if (!item.isConnected) return;
      item.remove();
      this.dom.toasts.hidePopover();
    };
    if (action) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = action.label;
      btn.addEventListener("click", () => {
        dismiss();
        action.run();
      });
      item.append(btn);
    }

    // Mantém só o aviso mais recente: um "Desfazer" antigo desfaria a ação errada
    const { toasts } = this.dom;
    toasts.replaceChildren(item);
    // Reabrir o popover o coloca acima de qualquer modal aberto
    if (toasts.matches(":popover-open")) toasts.hidePopover();
    toasts.showPopover();
    timer = setTimeout(dismiss, duration);
  }

  renderPalette() {
    const items = this.model.palette.map((hex) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      const isActive = hex === this.model.color;
      btn.type = "button";
      btn.style.background = hex;
      btn.title = `${hex} • Botão direito remove`;
      btn.setAttribute("aria-label", `Cor ${hex}`);
      btn.setAttribute("aria-pressed", String(isActive));
      btn.dataset.paletteColor = hex;
      btn.classList.toggle("active", isActive);
      li.appendChild(btn);
      return li;
    });
    this.dom.paletteGrid.replaceChildren(...items);
  }

  renderShortcutsTable(recordingAction = null) {
    const rows = Object.entries(SpriteStackModel.SHORTCUT_LABELS).map(([action, label]) => {
      const tr = document.createElement("tr");
      const tdLabel = document.createElement("td");
      tdLabel.textContent = label;

      const tdKey = document.createElement("td");
      const btn = document.createElement("button");
      const isRecording = recordingAction === action;
      btn.type = "button";
      btn.className = "shortcut-key-btn";
      btn.dataset.remapAction = action;
      btn.classList.toggle("recording", isRecording);
      btn.textContent = isRecording
        ? "Pressione…"
        : SpriteStackView.formatShortcut(this.model.shortcuts[action]) || "—";
      btn.setAttribute("aria-label", `${label}: ${btn.textContent}`);

      tdKey.appendChild(btn);
      tr.append(tdLabel, tdKey);
      return tr;
    });
    this.dom.shortcutsTbody.replaceChildren(...rows);
  }

  /* ==================== CACHE DE CAMADAS Z & SUPERFÍCIE ==================== */

  /** Descarta do cache apenas o que mudou no volume desde a última renderização. */
  syncCaches() {
    const m = this.model;
    if (!m.allLayersDirty && !m.dirtyLayers.size && this.layerCache.length === m.depth) return;

    if (m.allLayersDirty || this.layerCache.length !== m.depth) {
      this.layerCache = Array.from({ length: m.depth }, () => ({}));
      this.visibleThumbs.forEach((z) => this.staleThumbs.add(z));
    } else {
      m.dirtyLayers.forEach((z) => {
        this.layerCache[z] = {};
        this.staleThumbs.add(z);
      });
    }
    this.surfaceCache.clear();
    m.allLayersDirty = false;
    m.dirtyLayers.clear();
  }

  static bufferToCanvas(buf, w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), w, h), 0, 0);
    return canvas;
  }

  /** Imagem de uma camada Z, criada sob demanda. kind: "raw" (cor pura) ou "shaded" (sombra por altura). */
  getLayerImage(z, kind = "raw") {
    this.syncCaches();
    const entry = this.layerCache[z];
    if (entry[kind]) return entry[kind];

    const m = this.model;
    const planeSize = m.width * m.height;
    const buf = m.voxels.slice(z * planeSize, (z + 1) * planeSize);
    if (kind === "shaded") {
      const shade = 0.62 + 0.38 * (z / Math.max(1, m.depth - 1));
      for (let i = 0; i < buf.length; i++) {
        const val = buf[i];
        if (!val) continue;
        const r = Math.round((val & 255) * shade);
        const g = Math.round(((val >>> 8) & 255) * shade);
        const b = Math.round(((val >>> 16) & 255) * shade);
        buf[i] = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
      }
    }
    entry[kind] = SpriteStackView.bufferToCanvas(buf, m.width, m.height);
    return entry[kind];
  }

  /** Imagem de uma fatia no eixo atual do editor. */
  getSliceImage(slice) {
    const m = this.model;
    if (m.axis === "top") return this.getLayerImage(slice);
    const { sliceW, sliceH } = m.getAxisMetrics();
    return SpriteStackView.bufferToCanvas(m.readPlane(slice), sliceW, sliceH);
  }

  /* ==================== TIRA INFERIOR DE CAMADAS ==================== */

  renderLayerStrip() {
    this.syncCaches();
    const m = this.model;
    this.thumbObserver.disconnect();
    this.visibleThumbs.clear();

    const scrollLeft = this.dom.layerStrip.scrollLeft;
    const items = Array.from({ length: m.depth }, (_, z) => {
      const li = document.createElement("li");
      li.draggable = true;
      li.dataset.layerItem = String(z);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "layer-card";
      btn.dataset.zLayer = String(z);

      const label = document.createElement("small");
      label.textContent = z === 0 ? "Base 1" : z === m.depth - 1 ? `Topo ${z + 1}` : String(z + 1);

      btn.append(document.createElement("canvas"), label);
      li.appendChild(btn);
      return li;
    });
    this.dom.layerStrip.replaceChildren(...items);
    this.dom.layerStrip.scrollLeft = scrollLeft;
    this.lastActiveLayer = -1;
    items.forEach((li) => this.thumbObserver.observe(li));
    this.updateActiveStripCard();
  }

  /** Só desenha miniaturas visíveis: projetos com centenas de camadas continuam leves. */
  onThumbVisibility(entries) {
    entries.forEach(({ target, isIntersecting }) => {
      const z = Number(target.dataset.layerItem);
      if (!isIntersecting) {
        this.visibleThumbs.delete(z);
      } else if (target.isConnected) {
        this.visibleThumbs.add(z);
        this.drawThumb(z);
      }
    });
  }

  drawThumb(z) {
    const canvas = this.dom.layerStrip.children[z]?.querySelector("canvas");
    if (!canvas || z >= this.model.depth) return;
    canvas.width = this.model.width;
    canvas.height = this.model.height;
    canvas.getContext("2d").drawImage(this.getLayerImage(z), 0, 0);
  }

  updateStripThumbnails() {
    if (this.dom.layerStrip.children.length !== this.model.depth) {
      this.renderLayerStrip();
      return;
    }
    this.syncCaches();
    // As que estão fora da tela são redesenhadas quando voltam a aparecer
    this.staleThumbs.forEach((z) => {
      if (this.visibleThumbs.has(z)) this.drawThumb(z);
    });
    this.staleThumbs.clear();
  }

  updateActiveStripCard() {
    const m = this.model;
    const strip = this.dom.layerStrip;
    const active = m.layerIndex;
    strip.querySelectorAll(".layer-card.active").forEach((card) => card.classList.remove("active"));
    const card = strip.children[active]?.firstElementChild;
    if (!card) return;
    card.classList.add("active");
    strip.classList.toggle("other-axis", m.axis !== "top");

    if (active === this.lastActiveLayer) return;
    this.lastActiveLayer = active;
    const cardRect = card.getBoundingClientRect();
    const stripRect = strip.getBoundingClientRect();
    if (cardRect.left < stripRect.left + 8) strip.scrollLeft += cardRect.left - stripRect.left - 40;
    else if (cardRect.right > stripRect.right - 8) strip.scrollLeft += cardRect.right - stripRect.right + 40;
  }

  /** Indica onde a camada arrastada vai cair (null limpa o indicador). */
  showDropMarker(index = null) {
    this.dom.layerStrip.querySelectorAll("li").forEach((li, i, all) => {
      li.classList.toggle("drop-before", index === i);
      li.classList.toggle("drop-after", index === all.length && i === all.length - 1);
    });
  }

  /* ==================== RENDERIZAÇÃO DO EDITOR 2D ==================== */

  get2DLayout() {
    const m = this.model;
    const { sliceW, sliceH, sliceCount } = m.getAxisMetrics();
    const dpr = this.dpr;
    const cellPx = m.zoom2D * dpr;
    const gap = SpriteStackView.STRIP_GAP_CELLS;
    const totalCols = m.stripMode ? sliceCount * sliceW + (sliceCount - 1) * gap : sliceW;
    const originX = (this.dom.editorCanvas.width - totalCols * cellPx) / 2 + m.pan2DX * dpr;
    const originY = (this.dom.editorCanvas.height - sliceH * cellPx) / 2 + m.pan2DY * dpr;
    return { sliceW, sliceH, sliceCount, cellPx, gap, originX, originY, dpr };
  }

  /**
   * Converte a posição do ponteiro em célula. Com lockSlice, devolve a célula relativa àquela fatia
   * mesmo fora dos limites, para que traços e formas que saem da área continuem corretos.
   */
  screenToCell2D(clientX, clientY, lockSlice = null) {
    const rect = this.dom.editorCanvas.getBoundingClientRect();
    const layout = this.get2DLayout();
    const col = Math.floor(((clientX - rect.left) * layout.dpr - layout.originX) / layout.cellPx);
    const row = Math.floor(((clientY - rect.top) * layout.dpr - layout.originY) / layout.cellPx);
    const stride = layout.sliceW + layout.gap;
    const { stripMode, activeSlice } = this.model;

    if (lockSlice !== null) {
      return { u: stripMode ? col - lockSlice * stride : col, v: row, slice: lockSlice };
    }

    const slice = stripMode ? Math.floor(col / stride) : activeSlice;
    const u = stripMode ? col - slice * stride : col;
    if (row < 0 || row >= layout.sliceH || u < 0 || u >= layout.sliceW) return null;
    if (slice < 0 || slice >= layout.sliceCount) return null;
    return { u, v: row, slice };
  }

  getChecker(w, h) {
    const key = `${w}x${h}:${this.model.bgTheme}`;
    if (this.checkerCache?.key === key) return this.checkerCache.canvas;
    const a = SpriteStackModel.hexToUint32(this.theme.checkerA);
    const b = SpriteStackModel.hexToUint32(this.theme.checkerB);
    const buf = new Uint32Array(w * h);
    for (let i = 0; i < buf.length; i++) buf[i] = ((i % w) + Math.floor(i / w)) % 2 === 0 ? a : b;
    this.checkerCache = { key, canvas: SpriteStackView.bufferToCanvas(buf, w, h) };
    return this.checkerCache.canvas;
  }

  render2D() {
    this.syncCaches();
    const ctx = this.ctx2D;
    const m = this.model;
    const canvas = this.dom.editorCanvas;
    const layout = this.get2DLayout();
    const { sliceW, sliceH, cellPx, dpr } = layout;
    const { theme } = this;
    const sw = sliceW * cellPx;
    const sh = sliceH * cellPx;

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = theme.stageBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const first = m.stripMode ? 0 : m.activeSlice;
    const last = m.stripMode ? layout.sliceCount - 1 : m.activeSlice;
    for (let sliceIdx = first; sliceIdx <= last; sliceIdx++) {
      const sx = layout.originX + (sliceIdx - first) * (sliceW + layout.gap) * cellPx;
      const sy = layout.originY;
      if (sx + sw < 0 || sx > canvas.width) continue;

      const isActive = sliceIdx === m.activeSlice;

      // Sombra suave para destacar a área de pintura e fundo quadriculado
      ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
      ctx.fillRect(sx + 3 * dpr, sy + 4 * dpr, sw, sh);
      ctx.drawImage(this.getChecker(sliceW, sliceH), sx, sy, sw, sh);

      if (m.onionSkin && sliceIdx > 0) this.drawOnionSkin(ctx, layout, sliceIdx, sx, sy);
      ctx.drawImage(this.getSliceImage(sliceIdx), sx, sy, sw, sh);

      // Prévia da ferramenta de forma (já com pincel e espelhos)
      if (this.shapePreview?.slice === sliceIdx) {
        const { tool, u0, v0, u1, v1, erase } = this.shapePreview;
        ctx.save();
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = erase ? theme.checkerA : m.color;
        m.getShapeCells(tool, u0, v0, u1, v1).forEach(([u, v]) => {
          ctx.fillRect(sx + u * cellPx, sy + v * cellPx, Math.ceil(cellPx), Math.ceil(cellPx));
        });
        ctx.restore();
      }

      if (m.showGrid && cellPx >= 6) {
        ctx.strokeStyle = theme.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let u = 0; u <= sliceW; u++) {
          const x = Math.round(sx + u * cellPx) + 0.5;
          ctx.moveTo(x, sy);
          ctx.lineTo(x, sy + sh);
        }
        for (let v = 0; v <= sliceH; v++) {
          const y = Math.round(sy + v * cellPx) + 0.5;
          ctx.moveTo(sx, y);
          ctx.lineTo(sx + sw, y);
        }
        ctx.stroke();
      }

      if (m.mirrorX || m.mirrorY) {
        ctx.save();
        ctx.setLineDash([4 * dpr, 4 * dpr]);
        ctx.strokeStyle = "rgba(79, 140, 255, 0.9)";
        ctx.lineWidth = 1.5 * dpr;
        ctx.beginPath();
        if (m.mirrorX) {
          ctx.moveTo(sx + sw / 2, sy);
          ctx.lineTo(sx + sw / 2, sy + sh);
        }
        if (m.mirrorY) {
          ctx.moveTo(sx, sy + sh / 2);
          ctx.lineTo(sx + sw, sy + sh / 2);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = isActive ? "#4f8cff" : "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = (isActive ? 2 : 1) * dpr;
      ctx.strokeRect(sx, sy, sw, sh);

      if (m.stripMode) {
        ctx.fillStyle = isActive ? "#a9c8ff" : "#c3cad8";
        ctx.font = `600 ${11 * dpr}px system-ui`;
        ctx.fillText(String(sliceIdx + 1), sx, sy - 6 * dpr);
      }

      if (this.hoverCell?.slice === sliceIdx) this.drawBrushCursor(ctx, layout, sx, sy);
    }
  }

  /** Fatia anterior translúcida, com contorno nas células que ainda estão vazias na fatia atual. */
  drawOnionSkin(ctx, { sliceW, sliceH, cellPx, dpr }, sliceIdx, sx, sy) {
    const m = this.model;
    ctx.save();
    ctx.globalAlpha = m.onionAlpha;
    ctx.drawImage(this.getSliceImage(sliceIdx - 1), sx, sy, sliceW * cellPx, sliceH * cellPx);

    if (cellPx >= 9) {
      const outer = new Path2D();
      const inner = new Path2D();
      for (let v = 0; v < sliceH; v++) {
        for (let u = 0; u < sliceW; u++) {
          if (!m.getPixel2D(u, v, sliceIdx - 1) || m.getPixel2D(u, v, sliceIdx)) continue;
          const px = sx + u * cellPx;
          const py = sy + v * cellPx;
          outer.rect(px + 0.5, py + 0.5, cellPx - 1, cellPx - 1);
          inner.rect(px + 1.5, py + 1.5, cellPx - 3, cellPx - 3);
        }
      }
      ctx.globalAlpha = Math.min(0.95, m.onionAlpha + 0.16);
      ctx.lineWidth = Math.max(1, dpr * 0.75);
      ctx.strokeStyle = "rgba(15, 18, 28, 0.42)";
      ctx.stroke(outer);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.stroke(inner);
    }
    ctx.restore();
  }

  /** Contorno do pincel, em preto e branco para aparecer sobre qualquer cor; repete nos espelhos. */
  drawBrushCursor(ctx, { sliceW, sliceH, cellPx, dpr }, sx, sy) {
    const m = this.model;
    const size = this.getCursorSize();
    const start = -Math.floor(size / 2);
    const u = this.hoverCell.u + start;
    const v = this.hoverCell.v + start;

    const draw = (cu, cv, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
      ctx.lineWidth = 3 * dpr;
      ctx.strokeRect(sx + cu * cellPx, sy + cv * cellPx, size * cellPx, size * cellPx);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.25 * dpr;
      ctx.strokeRect(sx + cu * cellPx, sy + cv * cellPx, size * cellPx, size * cellPx);
    };

    ctx.save();
    if (m.tool !== "eyedropper") {
      const mu = sliceW - u - size;
      const mv = sliceH - v - size;
      if (m.mirrorX) draw(mu, v, 0.5);
      if (m.mirrorY) draw(u, mv, 0.5);
      if (m.mirrorX && m.mirrorY) draw(mu, mv, 0.5);
    }
    draw(u, v, 1);
    ctx.restore();
  }

  getCursorSize() {
    const { tool, brushSize, shapeFilled } = this.model;
    const isSingle = tool === "bucket" || tool === "eyedropper" || (shapeFilled && (tool === "rect" || tool === "ellipse"));
    return isSingle ? 1 : brushSize;
  }

  /* ==================== RENDERIZAÇÃO 3D (SPRITE STACKING 360°) ==================== */

  /**
   * Voxels com alguma face visível, na ordem exata do pintor (de trás para frente) para o quadrante
   * da câmera. Formato: [índice, máscara, índice, máscara...], máscara: 1 = topo, 2 = lateral X, 4 = lateral Y.
   */
  static buildSurface(m, showXPos, showYPos) {
    const { width: w, height: h, depth: d, voxels } = m;
    const planeSize = w * h;
    const surface = [];
    const xStep = showXPos ? 1 : -1;
    const yStep = showYPos ? 1 : -1;

    for (let z = 0; z < d; z++) {
      for (let j = 0; j < h; j++) {
        const y = showYPos ? j : h - 1 - j;
        const row = z * planeSize + y * w;
        const hasNextY = y + yStep >= 0 && y + yStep < h;
        for (let i = 0; i < w; i++) {
          const x = showXPos ? i : w - 1 - i;
          const idx = row + x;
          if (!voxels[idx]) continue;
          let mask = 0;
          if (z === d - 1 || !voxels[idx + planeSize]) mask |= 1;
          if (x + xStep < 0 || x + xStep >= w || !voxels[idx + xStep]) mask |= 2;
          if (!hasNextY || !voxels[idx + yStep * w]) mask |= 4;
          if (mask) surface.push(idx, mask);
        }
      }
    }
    return surface;
  }

  getSurface(angle) {
    this.syncCaches();
    const showXPos = Math.sin(angle) >= 0;
    const showYPos = Math.cos(angle) >= 0;
    const key = `${showXPos}${showYPos}`;
    if (!this.surfaceCache.has(key)) {
      this.surfaceCache.set(key, SpriteStackView.buildSurface(this.model, showXPos, showYPos));
    }
    return this.surfaceCache.get(key);
  }

  /** Modelos com superfície enorme caem para o modo de fatias, que custa o mesmo por camada. */
  usesCubes() {
    const m = this.model;
    return m.cubeMode3D && this.getSurface(m.angle3D).length / 2 <= SpriteStackView.MAX_CUBE_FACES;
  }

  /** Parâmetros de projeção do modelo centralizado em (cx, cy). */
  static createCamera(m, { cx, cy, scale, angle, pitch, spacing, cubes, line = 1 }) {
    const stepY = cubes ? scale * Math.max(0.25, spacing * 0.52) : spacing * (scale / 5.5);
    const stackH = (cubes ? m.depth : Math.max(0, m.depth - 1)) * stepY;
    return { cx, cy, scale, angle, pitch, cubes, line, stepY, baseY: cy + stackH / 2, cos: Math.cos(angle), sin: Math.sin(angle) };
  }

  getPreviewCamera() {
    const m = this.model;
    const { previewCanvas: canvas } = this.dom;
    return SpriteStackView.createCamera(m, {
      cx: canvas.width / 2 + m.pan3DX * this.dpr,
      cy: canvas.height / 2 + m.pan3DY * this.dpr,
      scale: m.zoom3D * this.dpr,
      angle: m.angle3D,
      pitch: m.pitch3D,
      spacing: m.spacing3D,
      cubes: this.usesCubes(),
      line: this.dpr
    });
  }

  static project(m, cam, x, y, z) {
    const lx = (x - m.width / 2) * cam.scale;
    const ly = (y - m.height / 2) * cam.scale;
    return {
      x: cam.cx + lx * cam.cos - ly * cam.sin,
      y: cam.baseY - z * cam.stepY + (lx * cam.sin + ly * cam.cos) * cam.pitch
    };
  }

  render3D() {
    this.syncCaches();
    const ctx = this.ctx3D;
    const canvas = this.dom.previewCanvas;
    const m = this.model;
    const { dpr, theme } = this;
    const cam = this.getPreviewCamera();

    const grad = ctx.createRadialGradient(cam.cx, cam.cy, 10, cam.cx, cam.cy, Math.max(canvas.width, canvas.height) * 0.68);
    grad.addColorStop(0, theme.gradInner);
    grad.addColorStop(1, theme.gradOuter);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.drawFloor(ctx, cam);

    const guideRgb = m.bgTheme === "light" ? "2, 132, 199" : "56, 189, 248";
    this.drawModel(ctx, cam, {
      shading: m.shading3D,
      edges: cam.scale >= 3.2 * dpr,
      guideRgb: m.showSliceGuide3D ? guideRgb : null,
      pulse: this.getPulse()
    });
    if (this.hoverCell) this.drawHover3D(ctx, cam);

    const deg = ((Math.round((m.angle3D * 180) / Math.PI) % 360) + 360) % 360;
    ctx.fillStyle = "rgba(12, 14, 20, 0.58)";
    ctx.fillRect(8 * dpr, 8 * dpr, 42 * dpr, 19 * dpr);
    ctx.fillStyle = "rgba(240, 243, 250, 0.92)";
    ctx.font = `600 ${11 * dpr}px ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.fillText(`${deg}°`, 29 * dpr, 21.5 * dpr);
    ctx.textAlign = "start";
  }

  /** Pulso suave (~2,4 s por ciclo); fixo quando o sistema pede menos movimento. */
  getPulse() {
    if (!this.model.pulseSlice3D) return 0;
    return this.reducedMotion ? 0.5 : 0.5 - 0.5 * Math.cos(performance.now() * 0.0026);
  }

  /** Contorno da base com a indicação de qual lado é a frente. */
  drawFloor(ctx, cam) {
    const m = this.model;
    const { theme } = this;
    const { line } = cam;
    const p = (x, y) => SpriteStackView.project(m, cam, x, y, 0);
    SpriteStackView.tracePolygon(ctx, [p(0, 0), p(m.width, 0), p(m.width, m.height), p(0, m.height)]);
    ctx.strokeStyle = theme.compassStroke;
    ctx.lineWidth = 1.5 * line;
    ctx.stroke();

    const unit = line / cam.scale;
    const mid = m.width / 2;
    ctx.fillStyle = theme.compassArrow;
    SpriteStackView.tracePolygon(ctx, [
      p(mid, m.height + 13 * unit),
      p(mid - 6 * unit, m.height + 4 * unit),
      p(mid + 6 * unit, m.height + 4 * unit)
    ]);
    ctx.fill();

    const label = p(mid, m.height + 30 * unit);
    ctx.font = `600 ${10.5 * line}px system-ui`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Frente", label.x, label.y);
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
  }

  static tracePolygon(ctx, points) {
    ctx.beginPath();
    points.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
    ctx.closePath();
  }

  /** Desenha o modelo em qualquer canvas (visualizador ou exportação), no modo da câmera. */
  drawModel(ctx, cam, { shading = true, edges = false, guideRgb = null, pulse = 0 } = {}) {
    const m = this.model;
    const bounds = this.getActiveSliceBounds3D();
    if (guideRgb && cam.cubes) this.drawBoxBack(ctx, cam, bounds, guideRgb);

    if (cam.cubes) {
      SpriteStackView.drawCubes(ctx, m, cam, this.getSurface(cam.angle), { shading, edges, pulse, bounds });
    } else {
      this.drawSlices(ctx, cam, { shading, guideRgb, pulse });
    }

    if (guideRgb) {
      this.drawBox(ctx, cam, bounds, {
        stroke: `rgba(${guideRgb}, 0.84)`,
        sideFill: `rgba(${guideRgb}, 0.14)`,
        topFill: `rgba(${guideRgb}, 0.06)`,
        lineWidth: 1.7
      });
    }
  }

  /** Empilhamento clássico das fatias (Base -> Topo) com sub-passos para volume sólido. */
  drawSlices(ctx, cam, { shading, guideRgb, pulse }) {
    const m = this.model;
    const subPasses = Math.max(1, Math.min(4, Math.ceil(cam.stepY / cam.line)));
    const drawW = m.width * cam.scale;
    const drawH = m.height * cam.scale;

    const place = (level, draw) => {
      ctx.save();
      ctx.translate(cam.cx, cam.baseY - level * cam.stepY);
      ctx.scale(1, cam.pitch);
      ctx.rotate(cam.angle);
      draw();
      ctx.restore();
    };

    ctx.imageSmoothingEnabled = false;
    for (let z = 0; z < m.depth; z++) {
      const isActive = m.axis === "top" && z === m.activeSlice;
      let source = this.getLayerImage(z, shading ? "shaded" : "raw");
      if (pulse > 0.01 && isActive) source = this.getPulsedSliceCanvas(source, pulse);
      for (let p = 0; p < subPasses; p++) {
        place(z + p / subPasses, () => ctx.drawImage(source, -drawW / 2, -drawH / 2, drawW, drawH));
      }
      if (guideRgb && isActive) {
        place(z + 0.5, () => {
          ctx.fillStyle = `rgba(${guideRgb}, 0.14)`;
          ctx.fillRect(-drawW / 2, -drawH / 2, drawW, drawH);
        });
      }
    }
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

  /** Cantos das faces visíveis de um voxel: { top, side, front }, conforme o quadrante da câmera. */
  static voxelFaces(m, cam, x, y, z) {
    const p = (dx, dy, dz) => SpriteStackView.project(m, cam, x + dx, y + dy, z + dz);
    const fx = cam.sin >= 0 ? 1 : 0;
    const fy = cam.cos >= 0 ? 1 : 0;
    return {
      top: [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
      side: [p(fx, 0, 0), p(fx, 1, 0), p(fx, 1, 1), p(fx, 0, 1)],
      front: [p(0, fy, 0), p(1, fy, 0), p(1, fy, 1), p(0, fy, 1)]
    };
  }

  /** Renderiza a superfície como cubos 3D ortográficos. */
  static drawCubes(ctx, m, cam, surface, { shading = true, edges = false, pulse = 0, bounds = null } = {}) {
    const { width: w, height: h, depth: d, voxels } = m;
    const planeSize = w * h;
    const { scale, cos, sin, pitch } = cam;
    const ux = cos * scale;
    const uy = sin * scale * pitch;
    const vx = -sin * scale;
    const vy = cos * scale * pitch;
    const wz = -cam.stepY;
    const originX = cam.cx - (w / 2) * ux - (h / 2) * vx;
    const originY = cam.baseY - (w / 2) * uy - (h / 2) * vy;

    // Deslocamento da face lateral e frontal visíveis em relação ao canto (0, 0) do voxel
    const sideX = sin >= 0 ? ux : 0;
    const sideY = sin >= 0 ? uy : 0;
    const frontX = cos >= 0 ? vx : 0;
    const frontY = cos >= 0 ? vy : 0;

    const pulseMix = pulse > 0.01 ? pulse * 0.68 : 0;
    const activeStroke = `rgba(110, 210, 255, ${(0.35 + pulse * 0.55).toFixed(2)})`;
    const normalStroke = "rgba(10, 12, 18, 0.30)";
    ctx.lineWidth = edges ? Math.max(0.55, 0.65 * cam.line) : 0.7;
    ctx.lineJoin = "round";

    const quad = (x0, y0, ax, ay, bx, by, fill, stroke) => {
      ctx.fillStyle = fill;
      // Sem arestas, o contorno usa a própria cor para fechar as frestas do anti-aliasing
      ctx.strokeStyle = stroke || fill;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + ax, y0 + ay);
      ctx.lineTo(x0 + ax + bx, y0 + ay + by);
      ctx.lineTo(x0 + bx, y0 + by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };

    for (let i = 0; i < surface.length; i += 2) {
      const idx = surface[i];
      const mask = surface[i + 1];
      const z = Math.floor(idx / planeSize);
      const inPlane = idx - z * planeSize;
      const y = Math.floor(inPlane / w);
      const x = inPlane - y * w;

      const val = voxels[idx];
      let r = val & 255;
      let g = (val >>> 8) & 255;
      let b = (val >>> 16) & 255;

      let stroke = edges ? normalStroke : null;
      if (
        pulseMix &&
        z >= bounds.z0 && z < bounds.z1 &&
        y >= bounds.y0 && y < bounds.y1 &&
        x >= bounds.x0 && x < bounds.x1
      ) {
        r += (56 - r) * pulseMix;
        g += (172 - g) * pulseMix;
        b += (255 - b) * pulseMix;
        if (edges) stroke = activeStroke;
      }

      const color = (mult) => `rgb(${Math.round(r * mult)},${Math.round(g * mult)},${Math.round(b * mult)})`;
      const heightShade = shading ? 0.84 + 0.16 * (z / Math.max(1, d - 1)) : 1;
      const bx = originX + x * ux + y * vx;
      const by = originY + x * uy + y * vy + z * wz;

      if (mask & 2) quad(bx + sideX, by + sideY, vx, vy, 0, wz, color(shading ? heightShade * 0.8 : 0.9), stroke);
      if (mask & 4) quad(bx + frontX, by + frontY, ux, uy, 0, wz, color(shading ? heightShade * 0.66 : 0.8), stroke);
      if (mask & 1) quad(bx, by + wz, ux, uy, vx, vy, color(heightShade), stroke);
    }
  }

  getActiveSliceBounds3D() {
    const m = this.model;
    const s = m.activeSlice;
    const full = { x0: 0, x1: m.width, y0: 0, y1: m.height, z0: 0, z1: m.depth };
    switch (m.axis) {
      case "front": return { ...full, y0: m.height - 1 - s, y1: m.height - s };
      case "back": return { ...full, y0: s, y1: s + 1 };
      case "left": return { ...full, x0: s, x1: s + 1 };
      case "right": return { ...full, x0: m.width - 1 - s, x1: m.width - s };
      default: return { ...full, z0: s, z1: s + 1 };
    }
  }

  /** Base tracejada da caixa, desenhada antes do modelo para ficar por trás dos voxels. */
  drawBoxBack(ctx, cam, { x0, x1, y0, y1, z0 }, rgb) {
    const p = (x, y) => SpriteStackView.project(this.model, cam, x, y, z0);
    ctx.save();
    SpriteStackView.tracePolygon(ctx, [p(x0, y0), p(x1, y0), p(x1, y1), p(x0, y1)]);
    ctx.fillStyle = `rgba(${rgb}, 0.08)`;
    ctx.fill();
    ctx.setLineDash([4 * cam.line, 3 * cam.line]);
    ctx.lineWidth = 1.2 * cam.line;
    ctx.strokeStyle = `rgba(${rgb}, 0.38)`;
    ctx.stroke();
    ctx.restore();
  }

  /** Faces visíveis de uma caixa em coordenadas do volume (guia da fatia ativa e cursor no 3D). */
  drawBox(ctx, cam, { x0, x1, y0, y1, z0, z1 }, { stroke, sideFill = null, topFill = null, lineWidth = 1.5 }) {
    const p = (x, y, z) => SpriteStackView.project(this.model, cam, x, y, z);
    const fx = cam.sin >= 0 ? x1 : x0;
    const fy = cam.cos >= 0 ? y1 : y0;
    const faces = [
      [[p(fx, y0, z0), p(fx, y1, z0), p(fx, y1, z1), p(fx, y0, z1)], sideFill],
      [[p(x0, fy, z0), p(x1, fy, z0), p(x1, fy, z1), p(x0, fy, z1)], sideFill],
      [[p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1)], topFill]
    ];
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineWidth = lineWidth * cam.line;
    ctx.strokeStyle = stroke;
    faces.forEach(([points, fill]) => {
      SpriteStackView.tracePolygon(ctx, points);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Mostra no 3D onde está o cursor do editor 2D. */
  drawHover3D(ctx, cam) {
    const m = this.model;
    const { u, v, slice } = this.hoverCell;
    const { sliceW, sliceH } = m.getAxisMetrics();
    const size = this.getCursorSize();
    const start = -Math.floor(size / 2);
    const clamp = (n, max) => Math.max(0, Math.min(max - 1, n));
    const a = m.map2DTo3D(clamp(u + start, sliceW), clamp(v + start, sliceH), slice);
    const b = m.map2DTo3D(clamp(u + start + size - 1, sliceW), clamp(v + start + size - 1, sliceH), slice);
    const bounds = {
      x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x) + 1,
      y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) + 1,
      z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z) + 1
    };
    this.drawBox(ctx, cam, bounds, { stroke: "rgba(0, 0, 0, 0.7)", lineWidth: 3.2 });
    this.drawBox(ctx, cam, bounds, { stroke: "#ffffff", lineWidth: 1.4 });
  }

  /** Voxel visível sob o ponteiro no visualizador 3D, ou null. */
  pickVoxel3D(clientX, clientY) {
    const m = this.model;
    const rect = this.dom.previewCanvas.getBoundingClientRect();
    const px = (clientX - rect.left) * this.dpr;
    const py = (clientY - rect.top) * this.dpr;
    const cam = this.getPreviewCamera();
    const surface = this.getSurface(cam.angle);
    const planeSize = m.width * m.height;

    const contains = (points) => {
      let sign = 0;
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        const cross = (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
        if (cross === 0) continue;
        if (sign && Math.sign(cross) !== sign) return false;
        sign = Math.sign(cross);
      }
      return true;
    };

    // Do último ao primeiro desenhado: o primeiro acerto é o que está na frente
    for (let i = surface.length - 2; i >= 0; i -= 2) {
      const idx = surface[i];
      const mask = surface[i + 1];
      const z = Math.floor(idx / planeSize);
      const y = Math.floor((idx - z * planeSize) / m.width);
      const x = idx - z * planeSize - y * m.width;
      const faces = SpriteStackView.voxelFaces(m, cam, x, y, z);
      if (
        ((mask & 1) && contains(faces.top)) ||
        ((mask & 2) && contains(faces.side)) ||
        ((mask & 4) && contains(faces.front))
      ) {
        return { x, y, z, color: m.voxels[idx] };
      }
    }
    return null;
  }

  /** Miniatura 3D de um modelo qualquer (cartões de exemplo do Novo Projeto). */
  static renderModelThumb(canvas, m) {
    const ctx = canvas.getContext("2d");
    const angle = 0.65;
    const pitch = 0.56;
    const spacing = 1.6;
    const diag = Math.hypot(m.width, m.height);
    const scale = Math.min(
      (canvas.width * 1.05) / diag,
      (canvas.height * 1.05) / (diag * pitch + m.depth * spacing * 0.52)
    );
    const cam = SpriteStackView.createCamera(m, {
      cx: canvas.width / 2, cy: canvas.height / 2, scale, angle, pitch, spacing, cubes: true
    });
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    SpriteStackView.drawCubes(ctx, m, cam, SpriteStackView.buildSurface(m, true, true), { edges: true });
  }

  /* ==================== EXPORTAÇÃO ==================== */

  /**
   * Monta o canvas de exportação com fundo transparente. kind: "strip" (camadas), "rotation" (N direções,
   * começando pela frente) ou "current" (vista atual). Retorna { canvas, frameW, frameH, cols, rows, count }
   * ou { tooLarge: true } se passar do limite seguro para texturas.
   */
  buildExport({ kind, scale, columns, frames }) {
    const m = this.model;
    const isStrip = kind === "strip";
    const isTooLarge = (w, h) => Math.max(w, h) > SpriteStackView.MAX_EXPORT_SIDE;

    if (isStrip) {
      const cols = Math.min(m.depth, Math.max(1, columns | 0));
      const rows = Math.ceil(m.depth / cols);
      const size = { frameW: m.width * scale, frameH: m.height * scale, cols, rows, count: m.depth };
      // Em 1× a tira nunca é bloqueada: é o formato de troca do projeto
      if (scale > 1 && isTooLarge(cols * size.frameW, rows * size.frameH)) return { tooLarge: true, ...size };
      const strip = m.exportHorizontalStripCanvas(cols);
      if (scale === 1) return { canvas: strip, ...size };
      const canvas = document.createElement("canvas");
      canvas.width = strip.width * scale;
      canvas.height = strip.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(strip, 0, 0, canvas.width, canvas.height);
      return { canvas, ...size };
    }

    const count = kind === "rotation" ? frames : 1;
    const cubes = this.usesCubes();
    const options = { scale, pitch: m.pitch3D, spacing: m.spacing3D, cubes };
    const { stepY } = SpriteStackView.createCamera(m, { cx: 0, cy: 0, angle: 0, ...options });
    const diag = Math.hypot(m.width, m.height) * scale;

    // O quadro comporta o modelo em qualquer ângulo, para a animação não tremer
    const frameW = Math.ceil(diag) + 2;
    const frameH = Math.ceil(diag * m.pitch3D + (m.depth + 1) * stepY) + 2;
    const cols = Math.min(count, 8);
    const rows = Math.ceil(count / cols);
    const size = { frameW, frameH, cols, rows, count };
    if (isTooLarge(cols * frameW, rows * frameH)) return { tooLarge: true, ...size };

    const canvas = document.createElement("canvas");
    canvas.width = cols * frameW;
    canvas.height = rows * frameH;
    const ctx = canvas.getContext("2d");
    for (let i = 0; i < count; i++) {
      const cam = SpriteStackView.createCamera(m, {
        cx: (i % cols) * frameW + Math.floor(frameW / 2),
        cy: Math.floor(i / cols) * frameH + Math.floor(frameH / 2),
        angle: kind === "rotation" ? (i / count) * Math.PI * 2 : m.angle3D,
        ...options
      });
      this.drawModel(ctx, cam, { shading: m.shading3D });
    }
    return { canvas, ...size };
  }

  /** Mostra a prévia encaixada no modal, sem suavizar pixels ao ampliar. */
  drawExportPreview(source) {
    const canvas = this.dom.exportCanvas;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(rect.width * this.dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * this.dpr));
    if (!source) return;
    const ctx = canvas.getContext("2d");
    const fit = Math.min((canvas.width * 0.94) / source.width, (canvas.height * 0.88) / source.height);
    const zoom = fit >= 1 ? Math.min(12, Math.floor(fit)) : fit;
    const w = source.width * zoom;
    const h = source.height * zoom;
    ctx.imageSmoothingEnabled = zoom < 1;
    ctx.drawImage(source, Math.round((canvas.width - w) / 2), Math.round((canvas.height - h) / 2), w, h);
  }
}

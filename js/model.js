class SpriteStackModel {
  static STORAGE_SHORTCUTS_KEY = "stackstudio_shortcuts_v2";
  static STORAGE_PREFS_KEY = "stackstudio_prefs_v1";
  static STORAGE_AUTOSAVE_KEY = "stackstudio_autosave_v1";
  static PROJECT_FORMAT = "stackstudio-project";
  static PROJECT_VERSION = 1;
  static UNTITLED = "Sem título";
  static MAX_DIM = 128;
  static MAX_BRUSH = 8;
  static MAX_VOXELS = 128 * 128 * 1024;
  static MAX_HISTORY_BYTES = 256 * 1024 * 1024;
  static MAX_EXPORT_COLS = 26;

  static BG_THEMES = {
    neutral: {
      label: "Neutro",
      checkerA: "#949aa6",
      checkerB: "#7d8390",
      stageBg: "#2b303c",
      grid: "rgba(15, 18, 26, 0.22)",
      gradInner: "#828999",
      gradOuter: "#525866",
      compassStroke: "rgba(255, 255, 255, 0.42)",
      compassArrow: "rgba(255, 255, 255, 0.85)"
    },
    light: {
      label: "Claro",
      checkerA: "#e2e6ee",
      checkerB: "#cbd1dc",
      stageBg: "#444b5c",
      grid: "rgba(15, 18, 26, 0.18)",
      gradInner: "#dce1ea",
      gradOuter: "#aab2c2",
      compassStroke: "rgba(30, 41, 59, 0.35)",
      compassArrow: "rgba(37, 99, 235, 0.85)"
    },
    dark: {
      label: "Escuro",
      checkerA: "#363c4a",
      checkerB: "#2a2f3b",
      stageBg: "#161922",
      grid: "rgba(255, 255, 255, 0.13)",
      gradInner: "#3a4254",
      gradOuter: "#1d212b",
      compassStroke: "rgba(79, 140, 255, 0.38)",
      compassArrow: "rgba(96, 165, 250, 0.85)"
    },
    chroma: {
      label: "Contraste",
      checkerA: "#6e5d7f",
      checkerB: "#584968",
      stageBg: "#251f2d",
      grid: "rgba(255, 255, 255, 0.16)",
      gradInner: "#6a597a",
      gradOuter: "#3d3249",
      compassStroke: "rgba(255, 255, 255, 0.4)",
      compassArrow: "rgba(250, 204, 21, 0.9)"
    }
  };

  static SHORTCUT_PRESETS = {
    padrao: {
      pencil: "v",
      eraser: "c",
      bucket: "g",
      line: "l",
      rect: "u",
      ellipse: "shift+u",
      eyedropper: "i",
      undo: "ctrl+z",
      redo: "ctrl+y",
      stripMode: "t",
      toggleGrid: "h",
      onionSkin: "o",
      mirrorX: "m",
      mirrorY: "shift+m",
      brushDown: "-",
      brushUp: "=",
      fitView: "f",
      prevSlice: "[",
      nextSlice: "]",
      axisTop: "1",
      axisFront: "2",
      axisBack: "3",
      axisLeft: "4",
      axisRight: "5",
      autoRotate: "r"
    },
    aseprite: {
      pencil: "b",
      eraser: "e",
      bucket: "g",
      line: "l",
      rect: "u",
      ellipse: "shift+u",
      eyedropper: "i",
      undo: "ctrl+z",
      redo: "ctrl+y",
      stripMode: "t",
      toggleGrid: "h",
      onionSkin: "o",
      mirrorX: "m",
      mirrorY: "shift+m",
      brushDown: "-",
      brushUp: "=",
      fitView: "f",
      prevSlice: "[",
      nextSlice: "]",
      axisTop: "1",
      axisFront: "2",
      axisBack: "3",
      axisLeft: "4",
      axisRight: "5",
      autoRotate: "r"
    },
    photoshop: {
      pencil: "b",
      eraser: "e",
      bucket: "g",
      line: "u",
      rect: "k",
      ellipse: "shift+k",
      eyedropper: "i",
      undo: "ctrl+z",
      redo: "ctrl+shift+z",
      stripMode: "t",
      toggleGrid: "h",
      onionSkin: "o",
      mirrorX: "m",
      mirrorY: "shift+m",
      brushDown: "-",
      brushUp: "=",
      fitView: "f",
      prevSlice: "[",
      nextSlice: "]",
      axisTop: "1",
      axisFront: "2",
      axisBack: "3",
      axisLeft: "4",
      axisRight: "5",
      autoRotate: "r"
    }
  };

  static SHORTCUT_LABELS = {
    pencil: "Lápis",
    eraser: "Borracha",
    bucket: "Balde de Tinta",
    line: "Linha",
    rect: "Retângulo",
    ellipse: "Elipse",
    eyedropper: "Conta-Gotas",
    undo: "Desfazer",
    redo: "Refazer",
    stripMode: "Modo Tira Lado a Lado",
    toggleGrid: "Alternar Grade",
    onionSkin: "Alternar Onion Skin",
    mirrorX: "Espelho Horizontal (X)",
    mirrorY: "Espelho Vertical (Y)",
    brushDown: "Diminuir Pincel",
    brushUp: "Aumentar Pincel",
    fitView: "Enquadrar 2D e 3D",
    prevSlice: "Fatia Anterior",
    nextSlice: "Próxima Fatia",
    axisTop: "Vista Topo / Base (Z)",
    axisFront: "Vista Frente (Y)",
    axisBack: "Vista Trás (-Y)",
    axisLeft: "Vista Lado Esquerdo (X)",
    axisRight: "Vista Lado Direito (-X)",
    autoRotate: "Auto-Girar 360°"
  };

  static AXIS_NAMES = {
    top: "Topo / Base (Z)",
    front: "Frente (Y)",
    back: "Trás (-Y)",
    left: "Lado Esquerdo (X)",
    right: "Lado Direito (-X)"
  };

  static DEFAULT_PALETTE = [
    "#181a20", "#3a4052", "#707a94", "#c7cedb", "#ffffff",
    "#e63946", "#ff6b6b", "#f77f00", "#fcbf49", "#ffe66d",
    "#2a9d8f", "#52b788", "#264653", "#4f8cff", "#8ecae6",
    "#7209b7", "#b5179e", "#6f4e37", "#a47148", "#d4a373"
  ];

  static PALETTES = {
    padrao: { label: "Padrão", colors: SpriteStackModel.DEFAULT_PALETTE },
    pico8: {
      label: "PICO-8",
      colors: [
        "#000000", "#1d2b53", "#7e2553", "#008751", "#ab5236", "#5f574f", "#c2c3c7", "#fff1e8",
        "#ff004d", "#ffa300", "#ffec27", "#00e436", "#29adff", "#83769c", "#ff77a8", "#ffccaa"
      ]
    },
    sweetie16: {
      label: "Sweetie 16",
      colors: [
        "#1a1c2c", "#5d275d", "#b13e53", "#ef7d57", "#ffcd75", "#a7f070", "#38b764", "#257179",
        "#29366f", "#3b5dc9", "#41a6f6", "#73eff7", "#f4f4f4", "#94b0c2", "#566c86", "#333c57"
      ]
    },
    endesga32: {
      label: "Endesga 32",
      colors: [
        "#be4a2f", "#d77643", "#ead4aa", "#e4a672", "#b86f50", "#733e39", "#3e2731", "#a22633",
        "#e43b44", "#f77622", "#feae34", "#fee761", "#63c74d", "#3e8948", "#265c42", "#193c3e",
        "#124e89", "#0099db", "#2ce8f5", "#ffffff", "#c0cbdc", "#8b9bb4", "#5a6988", "#3a4466",
        "#262b44", "#181425", "#ff0044", "#68386c", "#b55088", "#f6757a", "#e8b796", "#c28569"
      ]
    },
    gameboy: { label: "Game Boy", colors: ["#0f380f", "#306230", "#8bac0f", "#9bbc0f"] }
  };

  constructor() {
    this.listeners = new Map();

    // Documento atual: compartilhado por referência entre os snapshots do histórico, de modo que
    // renomear vale para todos os estados do mesmo projeto e "Desfazer" volta ao projeto anterior.
    this.doc = { name: SpriteStackModel.UNTITLED, palette: [...SpriteStackModel.DEFAULT_PALETTE] };

    // Controle incremental de renderização: camadas Z alteradas desde o último quadro
    this.dirtyLayers = new Set();
    this.allLayersDirty = true;

    // Volume 3D unificado: índice = z * (width * height) + y * width + x
    this.width = 16;
    this.height = 24;
    this.depth = 12;
    this.voxels = new Uint32Array(this.width * this.height * this.depth);

    // Spritesheet PNG ou Sprite 2D comum original preservado para refatiamento sem perda
    this.sourceImage = null;
    this.sourceSprite2D = null;
    this.sourceEdited = false; // true quando o volume já difere do PNG importado

    // Preferências visuais persistentes
    const prefs = this.loadPrefs();

    // Estado do editor 2D
    this.axis = "top";
    this.activeSlice = 0;
    this.sliceMemory = {}; // última fatia visitada em cada eixo
    this.clipboard = null;
    this.tool = "pencil";
    this.shapeFilled = false;
    this.color = "#e63946";
    this.brushSize = 1;
    this.stripMode = false;
    this.mirrorX = false;
    this.mirrorY = false;
    this.onionSkin = true;
    this.onionAlpha = prefs.onionAlpha;
    this.bgTheme = prefs.bgTheme;
    this.showGrid = true;

    // Câmera 2D
    this.zoom2D = 18;
    this.pan2DX = 0;
    this.pan2DY = 0;

    // Câmera 3D (Visualizador)
    this.angle3D = 0.65;
    this.pitch3D = 0.56;
    this.spacing3D = 1.6;
    this.zoom3D = 9;
    this.pan3DX = 0;
    this.pan3DY = 0;
    this.shading3D = true;
    this.cubeMode3D = prefs.cubeMode3D;
    this.showSliceGuide3D = prefs.showSliceGuide3D;
    this.pulseSlice3D = prefs.pulseSlice3D;
    this.layout = prefs.layout; // tamanhos dos painéis escolhidos pelo usuário
    this.autoRotate3D = false;

    // Histórico
    this.history = [];
    this.historyIndex = -1;
    this.maxHistory = 50;

    // Atalhos
    this.shortcuts = this.loadShortcuts();
  }

  get palette() {
    return this.doc.palette;
  }

  get canUndo() {
    return this.historyIndex > 0;
  }

  get canRedo() {
    return this.historyIndex < this.history.length - 1;
  }

  /** Camada Z alvo das operações da tira, mesmo quando se edita por Frente/Trás/Lados. */
  get layerIndex() {
    const z = this.axis === "top" ? this.activeSlice : this.sliceMemory.top ?? 0;
    return Math.max(0, Math.min(this.depth - 1, z));
  }

  setLayerIndex(z) {
    if (this.axis === "top") this.activeSlice = z;
    else this.sliceMemory.top = z;
  }

  /* ==================== OBSERVER ==================== */

  on(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event).add(callback);
  }

  emit(event, payload) {
    const subs = this.listeners.get(event);
    if (!subs) return;
    subs.forEach((cb) => cb(payload));
  }

  /* ==================== UTILITÁRIOS DE COR ==================== */

  static hexToUint32(hex) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  }

  static uint32ToHex(val) {
    if (!val) return null;
    const r = val & 255;
    const g = (val >>> 8) & 255;
    const b = (val >>> 16) & 255;
    return "#" + [r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("");
  }

  /* ==================== GEOMETRIA DOS 5 EIXOS ==================== */

  getAxisMetrics(axis = this.axis) {
    switch (axis) {
      case "front":
      case "back":
        return { sliceW: this.width, sliceH: this.depth, sliceCount: this.height };
      case "left":
      case "right":
        return { sliceW: this.height, sliceH: this.depth, sliceCount: this.width };
      case "top":
      default:
        return { sliceW: this.width, sliceH: this.height, sliceCount: this.depth };
    }
  }

  map2DTo3D(u, v, slice, axis = this.axis) {
    switch (axis) {
      case "front":
        return { x: u, y: this.height - 1 - slice, z: this.depth - 1 - v };
      case "back":
        return { x: this.width - 1 - u, y: slice, z: this.depth - 1 - v };
      case "left":
        return { x: slice, y: u, z: this.depth - 1 - v };
      case "right":
        return { x: this.width - 1 - slice, y: this.height - 1 - u, z: this.depth - 1 - v };
      case "top":
      default:
        return { x: u, y: v, z: slice };
    }
  }

  /** Inverso de map2DTo3D para o índice da fatia: em qual fatia do eixo está o voxel (x, y, z). */
  sliceOfVoxel(x, y, z, axis = this.axis) {
    switch (axis) {
      case "front": return this.height - 1 - y;
      case "back": return y;
      case "left": return x;
      case "right": return this.width - 1 - x;
      default: return z;
    }
  }

  inBounds3D(x, y, z) {
    return x >= 0 && x < this.width && y >= 0 && y < this.height && z >= 0 && z < this.depth;
  }

  getVoxel(x, y, z) {
    if (!this.inBounds3D(x, y, z)) return 0;
    return this.voxels[z * (this.width * this.height) + y * this.width + x];
  }

  setVoxel(x, y, z, colorUint32) {
    if (!this.inBounds3D(x, y, z)) return false;
    const idx = z * (this.width * this.height) + y * this.width + x;
    if (this.voxels[idx] === colorUint32) return false;
    this.voxels[idx] = colorUint32;
    this.dirtyLayers.add(z);
    return true;
  }

  getPixel2D(u, v, slice = this.activeSlice, axis = this.axis) {
    const { x, y, z } = this.map2DTo3D(u, v, slice, axis);
    return this.getVoxel(x, y, z);
  }

  /** Lê uma fatia inteira do eixo como buffer plano (v * sliceW + u). */
  readPlane(slice, axis = this.axis) {
    const { sliceW, sliceH } = this.getAxisMetrics(axis);
    const buf = new Uint32Array(sliceW * sliceH);
    for (let v = 0; v < sliceH; v++) {
      for (let u = 0; u < sliceW; u++) buf[v * sliceW + u] = this.getPixel2D(u, v, slice, axis);
    }
    return buf;
  }

  /** Grava uma fatia inteira; retorna true se algum voxel mudou. */
  writePlane(slice, buf, axis = this.axis) {
    const { sliceW, sliceH } = this.getAxisMetrics(axis);
    let changed = false;
    for (let v = 0; v < sliceH; v++) {
      for (let u = 0; u < sliceW; u++) {
        const { x, y, z } = this.map2DTo3D(u, v, slice, axis);
        if (this.setVoxel(x, y, z, buf[v * sliceW + u])) changed = true;
      }
    }
    return changed;
  }

  /* ==================== FORMAS & PINTURA ==================== */

  static lineCells(u0, v0, u1, v1) {
    const cells = [];
    let x = u0;
    let y = v0;
    const dx = Math.abs(u1 - u0);
    const dy = Math.abs(v1 - v0);
    const sx = u0 < u1 ? 1 : -1;
    const sy = v0 < v1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      cells.push([x, y]);
      if (x === u1 && y === v1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
    return cells;
  }

  static rectCells(u0, v0, u1, v1, filled = false) {
    const [ua, ub] = u0 < u1 ? [u0, u1] : [u1, u0];
    const [va, vb] = v0 < v1 ? [v0, v1] : [v1, v0];
    const cells = [];
    for (let v = va; v <= vb; v++) {
      for (let u = ua; u <= ub; u++) {
        if (filled || u === ua || u === ub || v === va || v === vb) cells.push([u, v]);
      }
    }
    return cells;
  }

  static ellipseCells(u0, v0, u1, v1, filled = false) {
    const [ua, ub] = u0 < u1 ? [u0, u1] : [u1, u0];
    const [va, vb] = v0 < v1 ? [v0, v1] : [v1, v0];
    const rx = (ub - ua + 1) / 2;
    const ry = (vb - va + 1) / 2;
    const cu = ua + rx;
    const cv = va + ry;
    const inside = (u, v) => ((u + 0.5 - cu) / rx) ** 2 + ((v + 0.5 - cv) / ry) ** 2 <= 1;
    const cells = [];
    for (let v = va; v <= vb; v++) {
      for (let u = ua; u <= ub; u++) {
        if (!inside(u, v)) continue;
        const isEdge = !inside(u - 1, v) || !inside(u + 1, v) || !inside(u, v - 1) || !inside(u, v + 1);
        if (filled || isEdge) cells.push([u, v]);
      }
    }
    return cells;
  }

  /** Com Shift: linhas em 0/45/90° e formas com lados iguais (quadrado / círculo). */
  static constrainShape(tool, u0, v0, u1, v1) {
    const du = u1 - u0;
    const dv = v1 - v0;
    const size = Math.max(Math.abs(du), Math.abs(dv));
    if (tool === "line") {
      if (Math.abs(du) > 2 * Math.abs(dv)) return [u1, v0];
      if (Math.abs(dv) > 2 * Math.abs(du)) return [u0, v1];
    }
    return [u0 + (du < 0 ? -size : size), v0 + (dv < 0 ? -size : size)];
  }

  /** Células finais de uma forma, já com pincel e espelhos (usado na prévia e na pintura). */
  getShapeCells(tool, u0, v0, u1, v1) {
    if (tool === "line") return this.expandCells(SpriteStackModel.lineCells(u0, v0, u1, v1));

    const cells = tool === "rect"
      ? SpriteStackModel.rectCells(u0, v0, u1, v1, this.shapeFilled)
      : SpriteStackModel.ellipseCells(u0, v0, u1, v1, this.shapeFilled);
    return this.expandCells(cells, this.shapeFilled ? 1 : this.brushSize);
  }

  /** Expande células pelo tamanho do pincel e pelos espelhos, sem repetir e sem sair da fatia. */
  expandCells(cells, brush = this.brushSize) {
    const { sliceW, sliceH } = this.getAxisMetrics();
    const start = -Math.floor(brush / 2);
    const end = start + brush - 1;
    const seen = new Set();
    const out = [];

    const add = (u, v) => {
      if (u < 0 || u >= sliceW || v < 0 || v >= sliceH) return;
      const key = v * sliceW + u;
      if (seen.has(key)) return;
      seen.add(key);
      out.push([u, v]);
    };

    for (const [u, v] of cells) {
      for (let dy = start; dy <= end; dy++) {
        for (let dx = start; dx <= end; dx++) {
          const tu = u + dx;
          const tv = v + dy;
          add(tu, tv);
          if (this.mirrorX) add(sliceW - 1 - tu, tv);
          if (this.mirrorY) add(tu, sliceH - 1 - tv);
          if (this.mirrorX && this.mirrorY) add(sliceW - 1 - tu, sliceH - 1 - tv);
        }
      }
    }
    return out;
  }

  /** Pinta células já expandidas e notifica a View uma única vez. */
  paintCells(cells, slice, colorUint32) {
    let changed = false;
    for (const [u, v] of cells) {
      const { x, y, z } = this.map2DTo3D(u, v, slice);
      if (this.setVoxel(x, y, z, colorUint32)) changed = true;
    }
    if (changed) this.notifyEdit();
    return changed;
  }

  paintBrush2D(u, v, slice, colorUint32) {
    return this.paintCells(this.expandCells([[u, v]]), slice, colorUint32);
  }

  paintLine2D(u0, v0, u1, v1, slice, colorUint32) {
    return this.paintCells(this.getShapeCells("line", u0, v0, u1, v1), slice, colorUint32);
  }

  paintShape2D(tool, u0, v0, u1, v1, slice, colorUint32) {
    return this.paintCells(this.getShapeCells(tool, u0, v0, u1, v1), slice, colorUint32);
  }

  floodFill2D(startU, startV, slice, newColorUint32) {
    // O balde respeita os espelhos: repete o preenchimento a partir dos pontos espelhados
    let changed = false;
    for (const [u, v] of this.expandCells([[startU, startV]], 1)) {
      if (this.floodFillFrom(u, v, slice, newColorUint32)) changed = true;
    }
    if (changed) this.notifyEdit();
    return changed;
  }

  floodFillFrom(startU, startV, slice, newColorUint32) {
    const { sliceW, sliceH } = this.getAxisMetrics();
    const targetColor = this.getPixel2D(startU, startV, slice);
    if (targetColor === newColorUint32) return false;

    const stack = [[startU, startV]];
    while (stack.length > 0) {
      const [u, v] = stack.pop();
      if (u < 0 || u >= sliceW || v < 0 || v >= sliceH) continue;
      if (this.getPixel2D(u, v, slice) !== targetColor) continue;
      const { x, y, z } = this.map2DTo3D(u, v, slice);
      this.setVoxel(x, y, z, newColorUint32);
      stack.push([u + 1, v], [u - 1, v], [u, v + 1], [u, v - 1]);
    }
    return true;
  }

  /** Troca todos os voxels de uma cor por outra em todas as camadas. */
  replaceColor(fromUint32, toUint32) {
    if (!fromUint32 || fromUint32 === toUint32) return 0;
    const planeSize = this.width * this.height;
    let count = 0;
    for (let i = 0; i < this.voxels.length; i++) {
      if (this.voxels[i] !== fromUint32) continue;
      this.voxels[i] = toUint32;
      this.dirtyLayers.add(Math.floor(i / planeSize));
      count++;
    }
    if (count) this.notifyEdit();
    return count;
  }

  notifyEdit() {
    this.sourceEdited = true;
    this.emit("voxelsChanged");
  }

  /** Registra no histórico e notifica uma edição estrutural (camadas, rotação, limpeza...). */
  commitEdit(event = "projectChanged", historyTag = null) {
    this.sourceEdited = true;
    this.pushHistory(historyTag);
    this.emit(event);
  }

  /* ==================== SNAPSHOTS & HISTÓRICO (UNDO / REDO) ==================== */

  createSnapshot() {
    return {
      width: this.width,
      height: this.height,
      depth: this.depth,
      axis: this.axis,
      activeSlice: this.activeSlice,
      sourceImage: this.sourceImage,
      sourceSprite2D: this.sourceSprite2D,
      sourceEdited: this.sourceEdited,
      doc: this.doc,
      voxels: new Uint32Array(this.voxels)
    };
  }

  applySnapshot(snap, silent = false) {
    this.width = snap.width;
    this.height = snap.height;
    this.depth = snap.depth;
    this.voxels = new Uint32Array(snap.voxels);
    this.sourceImage = snap.sourceImage ?? null;
    this.sourceSprite2D = snap.sourceSprite2D ?? null;
    this.sourceEdited = Boolean(snap.sourceEdited);
    if (snap.doc) this.doc = snap.doc;
    if (snap.axis) this.axis = snap.axis;
    if (typeof snap.activeSlice === "number") this.activeSlice = snap.activeSlice;
    this.clampActiveSlice();
    if (!silent) this.emit("projectChanged");
  }

  /**
   * Guarda o estado atual. Com uma tag, repetições rápidas da mesma ação (ex.: mover com as setas)
   * são agrupadas em um único passo de Desfazer.
   */
  pushHistory(tag = null) {
    const snapshot = this.createSnapshot();
    snapshot.tag = tag;
    snapshot.time = Date.now();

    this.history = this.history.slice(0, this.historyIndex + 1);
    const last = this.history[this.history.length - 1];
    if (tag && last?.tag === tag && snapshot.time - last.time < 700) this.history.pop();
    this.history.push(snapshot);

    let bytes = this.history.reduce((sum, snap) => sum + snap.voxels.byteLength, 0);
    while (
      this.history.length > this.maxHistory ||
      (bytes > SpriteStackModel.MAX_HISTORY_BYTES && this.history.length > 2)
    ) {
      bytes -= this.history.shift().voxels.byteLength;
    }
    this.historyIndex = this.history.length - 1;
    this.emit("historyChanged");
  }

  undo() {
    if (!this.canUndo) return false;
    // Mostra a fatia onde estava a alteração desfeita, em vez de pular para a edição anterior
    const undone = this.history[this.historyIndex];
    this.historyIndex--;
    const target = this.history[this.historyIndex];
    const sameDoc = undone.doc === target.doc;
    this.applySnapshot(sameDoc ? { ...target, axis: undone.axis, activeSlice: undone.activeSlice } : target);
    this.emit("historyChanged");
    return true;
  }

  redo() {
    if (!this.canRedo) return false;
    this.historyIndex++;
    this.applySnapshot(this.history[this.historyIndex]);
    this.emit("historyChanged");
    return true;
  }

  /** O volume atual é igual ao último estado registrado? */
  matchesHistory() {
    const snap = this.history[this.historyIndex];
    return (
      snap.width === this.width &&
      snap.height === this.height &&
      snap.depth === this.depth &&
      snap.sourceImage === this.sourceImage &&
      snap.voxels.every((val, i) => val === this.voxels[i])
    );
  }

  /** Descarta alterações ainda não registradas (ex.: traço cancelado com Esc). */
  revertToHistory() {
    const { axis, activeSlice } = this;
    this.applySnapshot({ ...this.history[this.historyIndex], axis, activeSlice });
  }

  /* ==================== PROJETO, REDIMENSIONAMENTO & REFATIAMENTO ==================== */

  /** Inicia um novo documento mantendo o histórico, para que "Desfazer" recupere o projeto anterior. */
  startDocument(name = SpriteStackModel.UNTITLED, palette = this.palette) {
    this.doc = { name: SpriteStackModel.cleanName(name), palette: [...palette] };
    this.sourceEdited = false;
    this.sliceMemory = {};
  }

  static cleanName(name) {
    return String(name ?? "").trim().slice(0, 60) || SpriteStackModel.UNTITLED;
  }

  renameDocument(name) {
    this.doc.name = SpriteStackModel.cleanName(name);
    this.emit("documentChanged");
  }

  static clampDepth(width, height, depth) {
    const maxDepth = Math.max(1, Math.floor(SpriteStackModel.MAX_VOXELS / (width * height)));
    return Math.max(1, Math.min(maxDepth, depth | 0));
  }

  createBlank(width, height, depth) {
    this.startDocument();
    this.width = Math.max(1, Math.min(SpriteStackModel.MAX_DIM, width | 0));
    this.height = Math.max(1, Math.min(SpriteStackModel.MAX_DIM, height | 0));
    this.depth = SpriteStackModel.clampDepth(this.width, this.height, depth);
    this.voxels = new Uint32Array(this.width * this.height * this.depth);
    this.sourceImage = null;
    this.sourceSprite2D = null;
    this.axis = "top";
    this.activeSlice = 0;
    this.pushHistory();
    this.emit("projectChanged");
  }

  resizeVolume(
    newWidth,
    newHeight,
    newDepth,
    { mode = "canvas", anchorXY = "center", anchorZ = "base", pushHist = true } = {}
  ) {
    const w = Math.max(1, Math.min(SpriteStackModel.MAX_DIM, newWidth | 0));
    const h = Math.max(1, Math.min(SpriteStackModel.MAX_DIM, newHeight | 0));
    const d = SpriteStackModel.clampDepth(w, h, newDepth);

    if (w === this.width && h === this.height && d === this.depth) return false;

    const oldW = this.width;
    const oldH = this.height;
    const oldD = this.depth;
    const oldVoxels = this.voxels;
    const nextVoxels = new Uint32Array(w * h * d);

    if (mode === "scale") {
      // Escala pixel-perfect (Nearest-Neighbor) em 3D sem borrar
      for (let z = 0; z < d; z++) {
        const oz = Math.min(oldD - 1, Math.floor((z * oldD) / d));
        for (let y = 0; y < h; y++) {
          const oy = Math.min(oldH - 1, Math.floor((y * oldH) / h));
          for (let x = 0; x < w; x++) {
            const ox = Math.min(oldW - 1, Math.floor((x * oldW) / w));
            nextVoxels[z * (w * h) + y * w + x] = oldVoxels[oz * (oldW * oldH) + oy * oldW + ox];
          }
        }
      }
    } else {
      // Mantém os pixels intactos reposicionando conforme a âncora (padrão: centro X/Y, base Z)
      const offsetX = anchorXY === "center" ? Math.floor((w - oldW) / 2) : 0;
      const offsetY = anchorXY === "center" ? Math.floor((h - oldH) / 2) : 0;
      const offsetZ = anchorZ === "center" ? Math.floor((d - oldD) / 2) : 0;

      for (let z = 0; z < oldD; z++) {
        const nz = z + offsetZ;
        if (nz < 0 || nz >= d) continue;
        for (let y = 0; y < oldH; y++) {
          const ny = y + offsetY;
          if (ny < 0 || ny >= h) continue;
          for (let x = 0; x < oldW; x++) {
            const nx = x + offsetX;
            if (nx < 0 || nx >= w) continue;
            nextVoxels[nz * (w * h) + ny * w + nx] = oldVoxels[z * (oldW * oldH) + y * oldW + x];
          }
        }
      }
    }

    this.width = w;
    this.height = h;
    this.depth = d;
    this.voxels = nextVoxels;
    this.sourceEdited = true;
    this.clampActiveSlice();
    if (pushHist) this.pushHistory();
    this.emit("projectChanged");
    return true;
  }

  /* ==================== LEITURA DE SPRITESHEET (GRADE MULTI-LINHA) ==================== */

  static ALPHA_THRESHOLD = 20;
  static PIXEL_CACHE = new WeakMap();

  static clampSliceDim(value) {
    return Math.max(1, Math.min(SpriteStackModel.MAX_DIM, value | 0));
  }

  static isOpaque(px) {
    return ((px >>> 24) & 255) > SpriteStackModel.ALPHA_THRESHOLD;
  }

  static toOpaqueColor(px) {
    return ((255 << 24) | (px & 0x00ffffff)) >>> 0;
  }

  /** Extrai os pixels 1:1 (sem suavização) de uma imagem/canvas como Uint32 (ABGR little-endian). */
  static readImagePixels(source) {
    const cached = SpriteStackModel.PIXEL_CACHE.get(source);
    if (cached && cached.width === source.width && cached.height === source.height) return cached.data;

    const off = document.createElement("canvas");
    off.width = source.width;
    off.height = source.height;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0);
    const data = new Uint32Array(ctx.getImageData(0, 0, source.width, source.height).data.buffer);
    SpriteStackModel.PIXEL_CACHE.set(source, { width: source.width, height: source.height, data });
    return data;
  }

  static isFrameEmpty(data, imgW, imgH, x0, y0, w, h) {
    const x1 = Math.min(imgW, x0 + w);
    const y1 = Math.min(imgH, y0 + h);
    for (let y = y0; y < y1; y++) {
      const rowOff = y * imgW;
      for (let x = x0; x < x1; x++) {
        if (SpriteStackModel.isOpaque(data[rowOff + x])) return false;
      }
    }
    return true;
  }

  /**
   * Ordem de leitura do spritesheet: cada linha é lida da ESQUERDA PARA A DIREITA e a linha de baixo
   * CONTINUA a sequência da linha de cima (como texto). Ex.: uma grade 5 × 2
   *     1  2  3  4  5
   *     6  7  8  9 10
   * vira as camadas Z 1 → 10 (Base → Topo). Quadros vazios no fim da última linha são descartados.
   */
  static computeSheetLayout(data, imgW, imgH, frameW, frameH) {
    const w = SpriteStackModel.clampSliceDim(frameW);
    const h = SpriteStackModel.clampSliceDim(frameH);
    const cols = Math.max(1, Math.floor(imgW / w));
    const rows = Math.max(1, Math.floor(imgH / h));

    const frames = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * w;
        const y = row * h;
        frames.push({ row, col, x, y, empty: SpriteStackModel.isFrameEmpty(data, imgW, imgH, x, y, w, h) });
      }
    }

    // Em grades com várias linhas, remove apenas as células vazias que sobram no fim da última linha
    // (linha incompleta). Tiras de uma linha só e camadas vazias intermediárias são preservadas.
    let used = frames.length;
    if (rows > 1) {
      const lastRowStart = (rows - 1) * cols;
      while (used > lastRowStart && frames[used - 1].empty) used--;
    }
    const ordered = frames.slice(0, used);

    return { w, h, cols, rows, gridCells: cols * rows, frames: ordered, total: ordered.length, truncated: false };
  }

  static getSheetLayout(source, frameW, frameH) {
    if (!source || !source.width || !source.height) return null;
    const data = SpriteStackModel.readImagePixels(source);
    return SpriteStackModel.computeSheetLayout(data, source.width, source.height, frameW, frameH);
  }

  /**
   * Lê um spritesheet (PNG importado ou tira atual) linha a linha (Esq → Dir, Cima → Baixo),
   * tratando cada nova linha como continuação da anterior e reconstruindo as fatias Z (Base → Topo).
   */
  sliceFromImage(source, sliceW, sliceH, { reverseZ = false, pushHist = true, saveAsSource = false } = {}) {
    if (!source || !source.width || !source.height) return null;

    const data = SpriteStackModel.readImagePixels(source);
    const layout = SpriteStackModel.computeSheetLayout(data, source.width, source.height, sliceW, sliceH);
    const { w, h, frames } = layout;
    const total = Math.max(1, frames.length);

    this.width = w;
    this.height = h;
    this.depth = total;
    this.voxels = new Uint32Array(w * h * total);
    this.sourceImage = saveAsSource ? source : null;
    this.sourceSprite2D = null;
    this.sourceEdited = false;

    frames.forEach((frame, order) => {
      const z = reverseZ ? total - 1 - order : order;
      this.blitFrameToLayer(data, source.width, source.height, frame.x, frame.y, z);
    });

    this.axis = "top";
    this.activeSlice = 0;
    if (pushHist) this.pushHistory();
    this.emit("projectChanged");
    return {
      cols: layout.cols,
      rows: layout.rows,
      total,
      gridCells: layout.gridCells,
      truncated: layout.truncated,
      srcW: source.width,
      srcH: source.height
    };
  }

  /** Copia um quadro (x0, y0, width × height) do spritesheet para a camada Z informada. */
  blitFrameToLayer(data, imgW, imgH, x0, y0, z) {
    const planeOffset = z * this.width * this.height;
    for (let y = 0; y < this.height; y++) {
      const srcY = y0 + y;
      if (srcY >= imgH) break;
      const rowOffset = srcY * imgW;
      for (let x = 0; x < this.width; x++) {
        const srcX = x0 + x;
        if (srcX >= imgW) break;
        const px = data[rowOffset + srcX];
        if (SpriteStackModel.isOpaque(px)) {
          this.voxels[planeOffset + y * this.width + x] = SpriteStackModel.toOpaqueColor(px);
        }
      }
    }
  }

  /**
   * Detecta automaticamente o tamanho de cada quadro de um spritesheet (tira única OU grade com várias linhas)
   * analisando o conteúdo da imagem:
   *  - "costuras": bordas de quadro corretas quase não têm pixels encostando de um quadro no outro;
   *  - "periodicidade": quadros vizinhos de um sprite stack são parecidos entre si;
   *  - quadros quadrados recebem leve preferência quando não há evidência contrária.
   */
  static detectSheetGrid(source) {
    if (!source || !source.width || !source.height) return null;
    const imgW = source.width;
    const imgH = source.height;
    const data = SpriteStackModel.readImagePixels(source);

    const divisors = (n) => {
      const out = [];
      for (let d = 4; d <= Math.min(n, SpriteStackModel.MAX_DIM); d++) {
        if (n % d === 0) out.push(d);
      }
      return out;
    };

    const widths = divisors(imgW);
    const heights = divisors(imgH);
    if (!widths.length || !heights.length) {
      const guess = SpriteStackModel.guessSliceDimensions(imgW, imgH);
      return SpriteStackModel.computeSheetLayout(data, imgW, imgH, guess.w, guess.h);
    }

    const scoresX = SpriteStackModel.scoreAxisPeriods(data, imgW, imgH, "x", widths);
    const scoresY = SpriteStackModel.scoreAxisPeriods(data, imgW, imgH, "y", heights);
    const SQUARE_BONUS = 0.15;
    const TIE_TOLERANCE = 0.03;

    const candidates = [];
    for (const w of scoresX.keys()) {
      for (const h of scoresY.keys()) {
        const cells = (imgW / w) * (imgH / h);
        const score = scoresX.get(w) + scoresY.get(h) + (w === h ? SQUARE_BONUS : 0);
        candidates.push({ w, h, score, cells });
      }
    }

    if (!candidates.length) {
      const guess = SpriteStackModel.guessSliceDimensions(imgW, imgH);
      return SpriteStackModel.computeSheetLayout(data, imgW, imgH, guess.w, guess.h);
    }

    // Em empate técnico, prefere a grade com mais quadros (período fundamental, sem juntar quadros vizinhos)
    const topScore = Math.max(...candidates.map((c) => c.score));
    const best = candidates
      .filter((c) => c.score >= topScore - TIE_TOLERANCE)
      .sort((a, b) => b.cells - a.cells || b.score - a.score)[0];
    return SpriteStackModel.computeSheetLayout(data, imgW, imgH, best.w, best.h);
  }

  /**
   * Pontua cada tamanho de quadro candidato em um eixo ("x" = colunas, "y" = linhas) entre 0 e 1.
   * O tamanho igual à imagem inteira (1 único quadro no eixo) recebe pontuação neutra.
   * Múltiplos de um período bom (ex.: 64 quando 32 já encaixa) são descartados para não juntar quadros.
   */
  static scoreAxisPeriods(data, imgW, imgH, axis, candidates) {
    const NEUTRAL = 0.5;
    const isX = axis === "x";
    const len = isX ? imgW : imgH;      // eixo analisado
    const across = isX ? imgH : imgW;   // eixo perpendicular
    const strideAlong = isX ? 1 : imgW;
    const strideAcross = isX ? imgW : 1;

    // Amostragem do eixo perpendicular em imagens muito grandes
    const sampleStep = Math.max(1, Math.floor((imgW * imgH) / 1500000));

    // Continuidade entre a posição i-1 e i (dois pixels opacos da mesma cor encostados) para medir costuras:
    // na borda real entre dois quadros ela cai (margem transparente ou troca de conteúdo).
    const adjacency = new Float64Array(len);
    let adjacencySum = 0;
    for (let i = 1; i < len; i++) {
      let count = 0;
      for (let j = 0; j < across; j += sampleStep) {
        const base = j * strideAcross;
        const a = data[base + (i - 1) * strideAlong];
        const b = data[base + i * strideAlong];
        if (!SpriteStackModel.isOpaque(a) || !SpriteStackModel.isOpaque(b)) continue;
        count += (a & 0x00ffffff) === (b & 0x00ffffff) ? 1 : 0.5;
      }
      adjacency[i] = count;
      adjacencySum += count;
    }
    const baseline = len > 1 ? adjacencySum / (len - 1) : 0;

    const raw = new Map();
    for (const p of candidates) {
      if (p >= len) {
        raw.set(p, NEUTRAL);
        continue;
      }

      // 1) Qualidade das costuras: bordas reais de quadro raramente têm pixels encostados dos dois lados
      const seams = len / p - 1;
      let crossing = 0;
      for (let b = p; b < len; b += p) crossing += adjacency[b];
      const seamRate = baseline > 0 ? (crossing / seams) / baseline : 0;
      const seamQuality = Math.max(0, Math.min(1, 1 - seamRate));

      // 2) Periodicidade: compara cada pixel com o pixel equivalente do quadro seguinte
      let match = 0;
      let union = 0;
      for (let j = 0; j < across; j += sampleStep) {
        const base = j * strideAcross;
        for (let i = 0; i + p < len; i++) {
          const a = data[base + i * strideAlong];
          const b = data[base + (i + p) * strideAlong];
          const oa = SpriteStackModel.isOpaque(a);
          const ob = SpriteStackModel.isOpaque(b);
          if (!oa && !ob) continue;
          union++;
          if (oa && ob) match += (a & 0x00ffffff) === (b & 0x00ffffff) ? 1 : 0.5;
        }
      }
      const similarity = union > 0 ? match / union : 0;

      raw.set(p, 0.5 * seamQuality + 0.5 * similarity);
    }

    // Remove múltiplos redundantes de um período menor e já confiável (mantém sempre o tamanho total)
    const result = new Map();
    for (const [p, score] of raw) {
      const redundant =
        p < len &&
        candidates.some((d) => d < p && p % d === 0 && d < len && raw.get(d) >= Math.max(0.6, score - 0.1));
      if (!redundant) result.set(p, score);
    }
    return result;
  }

  /** Palpite simples apenas pelas dimensões (usado como reserva quando a análise de conteúdo não se aplica). */
  static guessSliceDimensions(imgWidth, imgHeight) {
    // 1. Tira horizontal clássica (1 linha de quadros quadrados)
    if (imgHeight >= 4 && imgHeight <= SpriteStackModel.MAX_DIM && imgWidth >= imgHeight && imgWidth % imgHeight === 0) {
      return { w: imgHeight, h: imgHeight };
    }
    // 2. Tira vertical clássica (1 coluna de quadros quadrados)
    if (imgWidth >= 4 && imgWidth <= SpriteStackModel.MAX_DIM && imgHeight > imgWidth && imgHeight % imgWidth === 0) {
      return { w: imgWidth, h: imgWidth };
    }
    // 3. Grid multi-linha: busca tamanho comum divisor exato (32, 16, 24, 48, 64, 8)
    for (const candidate of [32, 16, 24, 48, 64, 8]) {
      if (imgWidth >= candidate && imgHeight >= candidate && imgWidth % candidate === 0 && imgHeight % candidate === 0) {
        return { w: candidate, h: candidate };
      }
    }
    return {
      w: Math.max(4, Math.min(SpriteStackModel.MAX_DIM, Math.min(imgWidth, 32))),
      h: Math.max(4, Math.min(SpriteStackModel.MAX_DIM, Math.min(imgHeight, 32)))
    };
  }

  static detectSpriteScale(data, imgW, minX, maxX, minY, maxY) {
    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    for (const s of [8, 6, 5, 4, 3, 2]) {
      if (cropW < s * 6 || cropH < s * 6) continue;
      let checked = 0;
      let uniform = 0;
      const stepY = Math.max(s, Math.floor(cropH / 16));
      const stepX = Math.max(s, Math.floor(cropW / 16));
      for (let by = minY; by + s - 1 <= maxY; by += stepY) {
        for (let bx = minX; bx + s - 1 <= maxX; bx += stepX) {
          checked++;
          const basePx = data[by * imgW + bx];
          let same = true;
          for (let dy = 0; dy < s && same; dy++) {
            const rowOff = (by + dy) * imgW;
            for (let dx = 0; dx < s; dx++) {
              if (data[rowOff + bx + dx] !== basePx) {
                same = false;
                break;
              }
            }
          }
          if (same) uniform++;
        }
      }
      if (checked > 0 && uniform / checked >= 0.96) return s;
    }
    if (Math.max(cropW, cropH) > SpriteStackModel.MAX_DIM) {
      return Math.ceil(Math.max(cropW, cropH) / 64);
    }
    return 1;
  }

  /**
   * Converte um sprite 2D comum em camadas Sprite Stacking 3D lendo de BAIXO PARA CIMA:
   * a linha inferior do sprite vira a camada Z = 0 (Base 1) e a superior vira Z = depth - 1 (Topo).
   */
  convertSprite2DToStack(
    source,
    { profile = "rounded", thickness = 0, layerRepeat = 1, pixelStep = 0, trimAlpha = true, pushHist = true, saveAsSource = true } = {}
  ) {
    if (!source || !source.width || !source.height) return null;

    const data = SpriteStackModel.readImagePixels(source);

    let minX = source.width;
    let maxX = -1;
    let minY = source.height;
    let maxY = -1;
    if (trimAlpha) {
      for (let y = 0; y < source.height; y++) {
        const rowOff = y * source.width;
        for (let x = 0; x < source.width; x++) {
          const alpha = (data[rowOff + x] >>> 24) & 255;
          if (alpha > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    }
    if (maxX < minX || maxY < minY) {
      minX = 0;
      minY = 0;
      maxX = source.width - 1;
      maxY = source.height - 1;
    }

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    const step = pixelStep > 0 ? Math.max(1, pixelStep | 0) : SpriteStackModel.detectSpriteScale(data, source.width, minX, maxX, minY, maxY);
    const repeat = Math.max(1, Math.min(4, layerRepeat | 0));

    let sampledW = Math.max(1, Math.ceil(cropW / step));
    let sampledH = Math.max(1, Math.ceil(cropH / step));

    let downScale = 1;
    if (sampledW > SpriteStackModel.MAX_DIM) {
      downScale = sampledW / SpriteStackModel.MAX_DIM;
      sampledW = Math.max(1, Math.floor(sampledW / downScale));
      sampledH = Math.max(1, Math.floor(sampledH / downScale));
    }

    const w = Math.max(4, Math.min(SpriteStackModel.MAX_DIM, sampledW));
    const padX = Math.floor((w - sampledW) / 2);
    const autoThickness = Math.max(4, Math.min(24, Math.round(sampledW * 0.55)));
    const maxT = Math.max(1, Math.min(SpriteStackModel.MAX_DIM, (thickness > 0 ? thickness : autoThickness) | 0));
    const h = Math.max(4, Math.min(SpriteStackModel.MAX_DIM, Math.max(w, maxT)));
    const d = Math.max(1, sampledH * repeat);

    this.width = w;
    this.height = h;
    this.depth = d;
    this.voxels = new Uint32Array(w * h * d);
    if (saveAsSource) this.sourceSprite2D = source;
    this.sourceImage = null;

    const midY = h / 2;
    const grid = new Uint32Array(sampledW * sampledH);
    for (let sy = 0; sy < sampledH; sy++) {
      const srcY = Math.min(maxY, minY + Math.floor((sy * downScale + 0.5) * step));
      const rowOff = srcY * source.width;
      for (let sx = 0; sx < sampledW; sx++) {
        const srcX = Math.min(maxX, minX + Math.floor((sx * downScale + 0.5) * step));
        const px = data[rowOff + srcX];
        const alpha = (px >>> 24) & 255;
        if (alpha > 20) {
          grid[sy * sampledW + sx] = ((255 << 24) | (px & 0x00ffffff)) >>> 0;
        }
      }
    }

    const fillSpanY = (x, yCenter, span, col, zStart) => {
      const half = span / 2;
      const y0 = Math.max(0, Math.floor(yCenter - half));
      const y1 = Math.min(h - 1, Math.ceil(yCenter + half) - 1);
      const startY = Math.min(y0, y1);
      const endY = Math.max(y0, y1);
      for (let rep = 0; rep < repeat; rep++) {
        const z = zStart + rep;
        if (z < 0 || z >= d) continue;
        for (let y = startY; y <= endY; y++) {
          this.setVoxel(x, y, z, col);
        }
      }
    };

    for (let rowFromBottom = 0; rowFromBottom < sampledH; rowFromBottom++) {
      const sy = sampledH - 1 - rowFromBottom;
      const rowBase = sy * sampledW;
      const zStart = rowFromBottom * repeat;

      if (profile === "rounded") {
        let sx = 0;
        while (sx < sampledW) {
          if (!grid[rowBase + sx]) {
            sx++;
            continue;
          }
          const runStart = sx;
          while (sx < sampledW && grid[rowBase + sx]) sx++;
          const runEnd = sx - 1;
          const runW = runEnd - runStart + 1;
          const runMaxT = Math.min(maxT, Math.max(1, Math.round(runW * 1.15)));

          for (let ix = runStart; ix <= runEnd; ix++) {
            const col = grid[rowBase + ix];
            const t = ((ix - runStart + 0.5) / runW) * 2 - 1;
            const chord = Math.max(1, Math.round(runMaxT * Math.sqrt(Math.max(0.06, 1 - t * t))));
            fillSpanY(padX + ix, midY, chord, col, zStart);
          }
        }
      } else {
        for (let sx = 0; sx < sampledW; sx++) {
          const col = grid[rowBase + sx];
          if (!col) continue;
          let localT = maxT;
          if (profile === "flat") {
            localT = 1;
          } else if (profile === "relief") {
            const r = col & 255;
            const g = (col >>> 8) & 255;
            const b = (col >>> 16) & 255;
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            localT = Math.max(1, Math.round(1 + (maxT - 1) * (0.35 + 0.65 * lum)));
          }
          fillSpanY(padX + sx, midY, localT, col, zStart);
        }
      }
    }

    this.axis = "top";
    this.activeSlice = 0;
    if (pushHist) this.pushHistory();
    this.emit("projectChanged");
    return {
      srcW: source.width,
      srcH: source.height,
      sampledW,
      sampledH,
      width: w,
      height: h,
      depth: d,
      detectedStep: step,
      appliedThickness: maxT
    };
  }

  clampActiveSlice() {
    const { sliceCount } = this.getAxisMetrics();
    this.activeSlice = Math.max(0, Math.min(sliceCount - 1, this.activeSlice));
  }

  addLayerZ(duplicateCurrent = false) {
    const planeSize = this.width * this.height;
    const insertAt = this.layerIndex + 1;
    const nextDepth = this.depth + 1;
    if (planeSize * nextDepth > SpriteStackModel.MAX_VOXELS) return false;
    const nextVoxels = new Uint32Array(planeSize * nextDepth);

    for (let z = 0; z < insertAt; z++) {
      nextVoxels.set(this.voxels.subarray(z * planeSize, (z + 1) * planeSize), z * planeSize);
    }
    if (duplicateCurrent && insertAt > 0) {
      const srcZ = insertAt - 1;
      nextVoxels.set(this.voxels.subarray(srcZ * planeSize, (srcZ + 1) * planeSize), insertAt * planeSize);
    }
    for (let z = insertAt; z < this.depth; z++) {
      nextVoxels.set(this.voxels.subarray(z * planeSize, (z + 1) * planeSize), (z + 1) * planeSize);
    }

    this.depth = nextDepth;
    this.voxels = nextVoxels;
    this.setLayerIndex(insertAt);
    this.commitEdit();
    return true;
  }

  deleteLayerZ() {
    if (this.depth <= 1) return false;
    const planeSize = this.width * this.height;
    const delZ = this.layerIndex;
    const nextDepth = this.depth - 1;
    const nextVoxels = new Uint32Array(planeSize * nextDepth);

    let dst = 0;
    for (let z = 0; z < this.depth; z++) {
      if (z === delZ) continue;
      nextVoxels.set(this.voxels.subarray(z * planeSize, (z + 1) * planeSize), dst * planeSize);
      dst++;
    }

    this.depth = nextDepth;
    this.voxels = nextVoxels;
    this.setLayerIndex(Math.min(delZ, nextDepth - 1));
    this.clampActiveSlice();
    this.commitEdit();
    return true;
  }

  moveLayerZ(delta) {
    return this.moveLayerTo(this.layerIndex, this.layerIndex + delta);
  }

  /** Move uma camada para outra posição, deslocando as intermediárias (usado também ao arrastar na tira). */
  moveLayerTo(from, to) {
    if (from === to || from < 0 || to < 0 || from >= this.depth || to >= this.depth) return false;

    const planeSize = this.width * this.height;
    const moved = this.voxels.slice(from * planeSize, (from + 1) * planeSize);
    if (from < to) {
      this.voxels.copyWithin(from * planeSize, (from + 1) * planeSize, (to + 1) * planeSize);
    } else {
      this.voxels.copyWithin((to + 1) * planeSize, to * planeSize, from * planeSize);
    }
    this.voxels.set(moved, to * planeSize);

    this.setLayerIndex(to);
    this.commitEdit();
    return true;
  }

  /** Espelha o conteúdo da fatia atual (ou de todas as fatias do eixo). */
  flipSlices(direction = "h", { scope = "current" } = {}) {
    const { sliceW, sliceH, sliceCount } = this.getAxisMetrics();
    const slices = scope === "all" ? Array.from({ length: sliceCount }, (_, i) => i) : [this.activeSlice];
    let changed = false;
    for (const s of slices) {
      const src = this.readPlane(s);
      const dst = new Uint32Array(src.length);
      for (let v = 0; v < sliceH; v++) {
        for (let u = 0; u < sliceW; u++) {
          const su = direction === "h" ? sliceW - 1 - u : u;
          const sv = direction === "h" ? v : sliceH - 1 - v;
          dst[v * sliceW + u] = src[sv * sliceW + su];
        }
      }
      if (this.writePlane(s, dst)) changed = true;
    }
    if (changed) this.commitEdit("voxelsChanged");
    return changed;
  }

  /** Desloca o conteúdo da fatia; o que sai por um lado volta pelo outro, sem perder pixels. */
  shiftSlice(du, dv) {
    const { sliceW, sliceH } = this.getAxisMetrics();
    const src = this.readPlane(this.activeSlice);
    const dst = new Uint32Array(src.length);
    for (let v = 0; v < sliceH; v++) {
      for (let u = 0; u < sliceW; u++) {
        const nu = (u + du + sliceW) % sliceW;
        const nv = (v + dv + sliceH) % sliceH;
        dst[nv * sliceW + nu] = src[v * sliceW + u];
      }
    }
    if (!this.writePlane(this.activeSlice, dst)) return false;
    this.commitEdit("voxelsChanged", "shift");
    return true;
  }

  copySlice() {
    const { sliceW, sliceH } = this.getAxisMetrics();
    const data = this.readPlane(this.activeSlice);
    if (!data.some(Boolean)) return false;
    this.clipboard = { w: sliceW, h: sliceH, data };
    return true;
  }

  /** Cola por cima da fatia atual; áreas vazias da cópia não apagam o que já existe. */
  pasteSlice() {
    if (!this.clipboard) return false;
    const { sliceW, sliceH } = this.getAxisMetrics();
    const { w, h, data } = this.clipboard;
    const dst = this.readPlane(this.activeSlice);
    for (let v = 0; v < Math.min(h, sliceH); v++) {
      for (let u = 0; u < Math.min(w, sliceW); u++) {
        const val = data[v * w + u];
        if (val) dst[v * sliceW + u] = val;
      }
    }
    if (this.writePlane(this.activeSlice, dst)) this.commitEdit("voxelsChanged");
    return true;
  }

  /**
   * Gira 90° (horário "cw" ou anti-horário "ccw") apenas a camada ativa ou todas as camadas
   * do eixo atual. Ao girar todas em volumes não quadrados, troca largura/altura sem cortar pixels.
   */
  rotateSlices(direction = "cw", { scope = "current", axis = this.axis } = {}) {
    const dir = direction === "ccw" ? "ccw" : "cw";
    const { sliceW, sliceH, sliceCount } = this.getAxisMetrics(axis);

    if (scope === "all") {
      const planes = [];
      for (let s = 0; s < sliceCount; s++) {
        const buf = new Uint32Array(sliceW * sliceH);
        for (let v = 0; v < sliceH; v++) {
          for (let u = 0; u < sliceW; u++) {
            buf[v * sliceW + u] = this.getPixel2D(u, v, s, axis);
          }
        }
        planes.push(buf);
      }

      const newSliceW = sliceH;
      const newSliceH = sliceW;
      const resized = newSliceW !== sliceW || newSliceH !== sliceH;

      if (axis === "top") {
        this.width = newSliceW;
        this.height = newSliceH;
      } else if (axis === "front" || axis === "back") {
        this.width = newSliceW;
        this.depth = newSliceH;
      } else {
        this.height = newSliceW;
        this.depth = newSliceH;
      }

      this.voxels = new Uint32Array(this.width * this.height * this.depth);
      for (let s = 0; s < sliceCount; s++) {
        const buf = planes[s];
        for (let v = 0; v < sliceH; v++) {
          for (let u = 0; u < sliceW; u++) {
            const val = buf[v * sliceW + u];
            if (!val) continue;
            const nu = dir === "cw" ? sliceH - 1 - v : v;
            const nv = dir === "cw" ? u : sliceW - 1 - u;
            const { x, y, z } = this.map2DTo3D(nu, nv, s, axis);
            this.setVoxel(x, y, z, val);
          }
        }
      }

      this.clampActiveSlice();
      this.commitEdit();
      return { rotated: sliceCount, resized };
    }

    // Camada única: gira em torno do centro (1-para-1, sem buracos) mantendo dimensões do volume
    const s = this.activeSlice;
    const buf = new Uint32Array(sliceW * sliceH);
    let hasPixels = false;
    for (let v = 0; v < sliceH; v++) {
      for (let u = 0; u < sliceW; u++) {
        const val = this.getPixel2D(u, v, s, axis);
        buf[v * sliceW + u] = val;
        if (val) hasPixels = true;
      }
    }
    if (!hasPixels) return { rotated: 0, resized: false };

    const ox = Math.floor((sliceW - sliceH) / 2);
    const oy = Math.floor((sliceH - sliceW) / 2);

    for (let v = 0; v < sliceH; v++) {
      for (let u = 0; u < sliceW; u++) {
        const { x, y, z } = this.map2DTo3D(u, v, s, axis);
        this.setVoxel(x, y, z, 0);
      }
    }

    for (let v = 0; v < sliceH; v++) {
      for (let u = 0; u < sliceW; u++) {
        const val = buf[v * sliceW + u];
        if (!val) continue;
        const nu = (dir === "cw" ? sliceH - 1 - v : v) + ox;
        const nv = (dir === "cw" ? u : sliceW - 1 - u) + oy;
        if (nu < 0 || nu >= sliceW || nv < 0 || nv >= sliceH) continue;
        const { x, y, z } = this.map2DTo3D(nu, nv, s, axis);
        this.setVoxel(x, y, z, val);
      }
    }

    this.commitEdit("voxelsChanged");
    return { rotated: 1, resized: false };
  }

  clearCurrentSlice() {
    const { sliceW, sliceH } = this.getAxisMetrics();
    if (!this.writePlane(this.activeSlice, new Uint32Array(sliceW * sliceH))) return false;
    this.commitEdit("voxelsChanged");
    return true;
  }

  clearAll() {
    if (!this.voxels.some(Boolean)) return false;
    this.voxels.fill(0);
    this.allLayersDirty = true;
    this.commitEdit("voxelsChanged");
    return true;
  }

  /* ==================== SETTERS DE ESTADO ==================== */

  setAxis(axis) {
    if (!SpriteStackModel.AXIS_NAMES[axis] || axis === this.axis) return;
    this.sliceMemory[this.axis] = this.activeSlice;
    this.axis = axis;
    // Volta à última fatia vista neste eixo; na primeira visita, abre a primeira fatia com conteúdo
    this.activeSlice = this.sliceMemory[axis] ?? this.firstFilledSlice(axis);
    this.clampActiveSlice();
    this.emit("uiChanged");
  }

  firstFilledSlice(axis) {
    const { sliceCount } = this.getAxisMetrics(axis);
    for (let s = 0; s < sliceCount; s++) {
      if (this.readPlane(s, axis).some(Boolean)) return s;
    }
    return 0;
  }

  setActiveSlice(index) {
    const { sliceCount } = this.getAxisMetrics();
    const clamped = Math.max(0, Math.min(sliceCount - 1, index | 0));
    if (clamped === this.activeSlice) return;
    this.activeSlice = clamped;
    this.emit("uiChanged");
  }

  setTool(tool) {
    this.tool = tool;
    this.emit("uiChanged");
  }

  setColor(hex) {
    this.color = hex.toLowerCase();
    this.emit("uiChanged");
  }

  addPaletteColor(hex = this.color) {
    const normalized = hex.toLowerCase();
    if (this.palette.includes(normalized)) return false;
    this.palette.push(normalized);
    this.emit("paletteChanged");
    return true;
  }

  removePaletteColor(hex) {
    const index = this.palette.indexOf(hex);
    if (index < 0) return -1;
    this.palette.splice(index, 1);
    this.emit("paletteChanged");
    return index;
  }

  setPalette(colors) {
    this.doc.palette = [...new Set(colors.map((c) => c.toLowerCase()))];
    this.emit("paletteChanged");
  }

  /** Cores presentes no modelo, da mais usada para a menos usada. */
  getUsedColors(limit = 64) {
    const counts = new Map();
    for (const val of this.voxels) {
      if (val) counts.set(val, (counts.get(val) || 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([val]) => SpriteStackModel.uint32ToHex(val));
  }

  setBrushSize(size) {
    this.brushSize = Math.max(1, Math.min(SpriteStackModel.MAX_BRUSH, size | 0));
    this.emit("uiChanged");
  }

  toggleFlag(prop) {
    this[prop] = !this[prop];
    this.emit("uiChanged");
    if (prop === "shading3D" || prop === "showSliceGuide3D" || prop === "cubeMode3D" || prop === "pulseSlice3D") {
      if (prop === "showSliceGuide3D" || prop === "cubeMode3D" || prop === "pulseSlice3D") this.savePrefs();
      this.emit("previewChanged");
    }
  }

  setCamera3D(patch) {
    Object.assign(this, patch);
    this.emit("previewChanged");
  }

  /* ==================== PREFERÊNCIAS VISUAIS ==================== */

  loadPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(SpriteStackModel.STORAGE_PREFS_KEY));
      if (saved && typeof saved === "object") {
        const alpha = Number(saved.onionAlpha);
        const theme = typeof saved.bgTheme === "string" && SpriteStackModel.BG_THEMES[saved.bgTheme]
          ? saved.bgTheme
          : "neutral";
        return {
          onionAlpha: Number.isFinite(alpha) ? Math.max(0.25, Math.min(0.9, alpha)) : 0.58,
          bgTheme: theme,
          showSliceGuide3D: typeof saved.showSliceGuide3D === "boolean" ? saved.showSliceGuide3D : true,
          cubeMode3D: typeof saved.cubeMode3D === "boolean" ? saved.cubeMode3D : true,
          pulseSlice3D: typeof saved.pulseSlice3D === "boolean" ? saved.pulseSlice3D : true,
          layout: saved.layout && typeof saved.layout === "object" ? saved.layout : {}
        };
      }
    } catch (_) {
      // Ignora erro de armazenamento local
    }
    return { onionAlpha: 0.58, bgTheme: "neutral", showSliceGuide3D: true, cubeMode3D: true, pulseSlice3D: true, layout: {} };
  }

  savePrefs() {
    try {
      localStorage.setItem(
        SpriteStackModel.STORAGE_PREFS_KEY,
        JSON.stringify({
          onionAlpha: this.onionAlpha,
          bgTheme: this.bgTheme,
          showSliceGuide3D: this.showSliceGuide3D,
          cubeMode3D: this.cubeMode3D,
          pulseSlice3D: this.pulseSlice3D,
          layout: this.layout
        })
      );
    } catch (_) {
      // Ignora erro de armazenamento local
    }
  }

  setPulseSlice3D(enabled) {
    this.pulseSlice3D = Boolean(enabled);
    this.savePrefs();
    this.emit("uiChanged");
    this.emit("previewChanged");
  }

  setCubeMode3D(enabled) {
    this.cubeMode3D = Boolean(enabled);
    this.savePrefs();
    this.emit("uiChanged");
    this.emit("previewChanged");
  }

  setShowSliceGuide3D(enabled) {
    this.showSliceGuide3D = Boolean(enabled);
    this.savePrefs();
    this.emit("uiChanged");
    this.emit("previewChanged");
  }

  setOnionAlpha(alpha) {
    const clamped = Math.max(0.25, Math.min(0.9, Number(alpha) || 0.58));
    this.onionAlpha = Math.round(clamped * 100) / 100;
    this.savePrefs();
    this.emit("uiChanged");
  }

  setBgTheme(theme) {
    if (!SpriteStackModel.BG_THEMES[theme]) return;
    this.bgTheme = theme;
    this.savePrefs();
    this.emit("uiChanged");
    this.emit("previewChanged");
  }

  cycleBgTheme() {
    const keys = Object.keys(SpriteStackModel.BG_THEMES);
    const idx = keys.indexOf(this.bgTheme);
    const next = keys[(idx + 1) % keys.length];
    this.setBgTheme(next);
  }

  /* ==================== ATALHOS ==================== */

  loadShortcuts() {
    try {
      const saved = JSON.parse(localStorage.getItem(SpriteStackModel.STORAGE_SHORTCUTS_KEY));
      if (saved && typeof saved === "object") {
        // Ações novas entram com a tecla padrão, exceto se o usuário já a usa em outra ação
        const inUse = new Set(Object.values(saved));
        const merged = { ...saved };
        Object.entries(SpriteStackModel.SHORTCUT_PRESETS.padrao).forEach(([action, combo]) => {
          if (!(action in saved)) merged[action] = inUse.has(combo) ? "" : combo;
        });
        return merged;
      }
    } catch (_) {
      // Ignora erro de armazenamento local
    }
    return { ...SpriteStackModel.SHORTCUT_PRESETS.padrao };
  }

  saveShortcuts() {
    try {
      localStorage.setItem(SpriteStackModel.STORAGE_SHORTCUTS_KEY, JSON.stringify(this.shortcuts));
    } catch (_) {
      // Ignora erro de armazenamento local
    }
  }

  applyShortcutPreset(name) {
    const preset = SpriteStackModel.SHORTCUT_PRESETS[name];
    if (!preset) return;
    this.shortcuts = { ...preset };
    this.saveShortcuts();
    this.emit("shortcutsChanged");
  }

  /** Define um atalho e libera a tecla de quem a usava. Retorna a ação que perdeu o atalho, se houver. */
  setShortcut(action, combo) {
    const previous = Object.keys(this.shortcuts).find((a) => a !== action && this.shortcuts[a] === combo) ?? null;
    if (previous) this.shortcuts[previous] = "";
    this.shortcuts[action] = combo;
    this.saveShortcuts();
    this.emit("shortcutsChanged");
    return previous;
  }

  /* ==================== PROJETO: SALVAR, ABRIR & AUTOSAVE ==================== */

  /** Serializa o projeto. Os voxels viram pares [índice da cor, repetições] (0 = vazio). */
  toProject() {
    const colors = [];
    const indexOf = new Map([[0, 0]]);
    const runs = [];
    let lastIndex = -1;
    for (const val of this.voxels) {
      let index = indexOf.get(val);
      if (index === undefined) {
        colors.push(SpriteStackModel.uint32ToHex(val));
        index = colors.length;
        indexOf.set(val, index);
      }
      if (index === lastIndex) runs[runs.length - 1]++;
      else runs.push(index, 1);
      lastIndex = index;
    }
    return {
      format: SpriteStackModel.PROJECT_FORMAT,
      version: SpriteStackModel.PROJECT_VERSION,
      name: this.doc.name,
      width: this.width,
      height: this.height,
      depth: this.depth,
      palette: [...this.palette],
      colors,
      voxels: runs
    };
  }

  /** Valida e decodifica um projeto. Lança Error com mensagem amigável se o arquivo for inválido. */
  static parseProject(data) {
    if (!data || data.format !== SpriteStackModel.PROJECT_FORMAT) {
      throw new Error("Este arquivo não é um projeto do StackStudio.");
    }
    if (data.version > SpriteStackModel.PROJECT_VERSION) {
      throw new Error("Este projeto foi salvo em uma versão mais nova do StackStudio.");
    }

    const { width, height, depth } = data;
    const validDim = (n, max) => Number.isInteger(n) && n >= 1 && n <= max;
    if (
      !validDim(width, SpriteStackModel.MAX_DIM) ||
      !validDim(height, SpriteStackModel.MAX_DIM) ||
      !validDim(depth, SpriteStackModel.MAX_VOXELS / (width * height))
    ) {
      throw new Error("As dimensões do projeto são inválidas.");
    }

    const isHex = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
    const { colors, voxels: runs } = data;
    if (!Array.isArray(colors) || !colors.every(isHex) || !Array.isArray(runs) || runs.length % 2) {
      throw new Error("O conteúdo do projeto está corrompido.");
    }

    const lookup = [0, ...colors.map(SpriteStackModel.hexToUint32)];
    const voxels = new Uint32Array(width * height * depth);
    let pos = 0;
    for (let i = 0; i < runs.length; i += 2) {
      const color = lookup[runs[i]];
      const count = runs[i + 1];
      if (color === undefined || !Number.isInteger(count) || count < 1 || pos + count > voxels.length) {
        throw new Error("O conteúdo do projeto está corrompido.");
      }
      voxels.fill(color, pos, pos + count);
      pos += count;
    }
    if (pos !== voxels.length) throw new Error("O conteúdo do projeto está incompleto.");

    const palette = Array.isArray(data.palette) ? data.palette.filter(isHex).map((c) => c.toLowerCase()) : [];
    return { name: data.name, width, height, depth, voxels, palette };
  }

  loadProject(data) {
    const project = SpriteStackModel.parseProject(data);
    this.startDocument(project.name, project.palette.length ? project.palette : this.palette);
    this.width = project.width;
    this.height = project.height;
    this.depth = project.depth;
    this.voxels = project.voxels;
    this.sourceImage = null;
    this.sourceSprite2D = null;
    this.axis = "top";
    this.activeSlice = 0;
    this.pushHistory();
    this.emit("projectChanged");
  }

  /** Salva o projeto no navegador. Retorna false se não couber ou se o armazenamento estiver bloqueado. */
  saveAutosave() {
    try {
      localStorage.setItem(SpriteStackModel.STORAGE_AUTOSAVE_KEY, JSON.stringify(this.toProject()));
      return true;
    } catch (_) {
      return false;
    }
  }

  restoreAutosave() {
    try {
      const saved = localStorage.getItem(SpriteStackModel.STORAGE_AUTOSAVE_KEY);
      if (!saved) return false;
      this.loadProject(JSON.parse(saved));
      return true;
    } catch (_) {
      return false;
    }
  }

  /* ==================== MODELOS PRONTOS (PRESETS) ==================== */

  loadPresetCar() {
    this.startDocument("Carro 3D");
    this.width = 16;
    this.height = 24;
    this.depth = 12;
    this.voxels = new Uint32Array(this.width * this.height * this.depth);
    this.sourceImage = null;
    this.sourceSprite2D = null;

    const C = {
      tire: SpriteStackModel.hexToUint32("#181a20"),
      rim: SpriteStackModel.hexToUint32("#c7cedb"),
      chassis: SpriteStackModel.hexToUint32("#2b303a"),
      body: SpriteStackModel.hexToUint32("#e63946"),
      stripe: SpriteStackModel.hexToUint32("#ffffff"),
      glass: SpriteStackModel.hexToUint32("#8ecae6"),
      headlight: SpriteStackModel.hexToUint32("#ffe66d"),
      taillight: SpriteStackModel.hexToUint32("#ff6b6b"),
      roof: SpriteStackModel.hexToUint32("#d62828")
    };

    const fillBox = (x0, x1, y0, y1, z0, z1, col) => {
      for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) this.setVoxel(x, y, z, col);
        }
      }
    };

    [4, 5, 6, 17, 18, 19].forEach((y) => {
      fillBox(2, 3, y, y, 0, 2, C.tire);
      fillBox(12, 13, y, y, 0, 2, C.tire);
    });
    [5, 18].forEach((y) => {
      this.setVoxel(2, y, 1, C.rim);
      this.setVoxel(13, y, 1, C.rim);
    });

    fillBox(3, 12, 2, 21, 1, 2, C.chassis);
    fillBox(3, 12, 2, 21, 3, 5, C.body);
    fillBox(7, 8, 2, 21, 5, 5, C.stripe);

    fillBox(4, 5, 21, 21, 3, 4, C.headlight);
    fillBox(10, 11, 21, 21, 3, 4, C.headlight);
    fillBox(4, 5, 2, 2, 3, 4, C.taillight);
    fillBox(10, 11, 2, 2, 3, 4, C.taillight);

    fillBox(4, 11, 7, 15, 6, 8, C.glass);
    fillBox(5, 10, 8, 14, 6, 8, C.chassis);
    [7, 15].forEach((y) => {
      fillBox(4, 4, y, y, 6, 8, C.body);
      fillBox(11, 11, y, y, 6, 8, C.body);
    });

    fillBox(4, 11, 7, 15, 9, 10, C.roof);
    fillBox(7, 8, 7, 15, 10, 10, C.stripe);

    fillBox(4, 11, 3, 3, 7, 7, C.chassis);
    this.setVoxel(5, 3, 6, C.chassis);
    this.setVoxel(10, 3, 6, C.chassis);

    this.axis = "top";
    this.activeSlice = 0;
    this.pushHistory();
    this.emit("projectChanged");
  }

  loadPresetHouse() {
    this.startDocument("Casa e Árvore");
    this.width = 16;
    this.height = 16;
    this.depth = 14;
    this.voxels = new Uint32Array(this.width * this.height * this.depth);
    this.sourceImage = null;
    this.sourceSprite2D = null;

    const C = {
      grass: SpriteStackModel.hexToUint32("#52b788"),
      stone: SpriteStackModel.hexToUint32("#707a94"),
      wall: SpriteStackModel.hexToUint32("#d4a373"),
      wood: SpriteStackModel.hexToUint32("#6f4e37"),
      window: SpriteStackModel.hexToUint32("#ffe66d"),
      roof: SpriteStackModel.hexToUint32("#e63946"),
      leaf: SpriteStackModel.hexToUint32("#2a9d8f")
    };

    const fillBox = (x0, x1, y0, y1, z0, z1, col) => {
      for (let z = z0; z <= z1; z++) {
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) this.setVoxel(x, y, z, col);
        }
      }
    };

    fillBox(1, 14, 1, 14, 0, 0, C.grass);
    fillBox(2, 10, 3, 12, 1, 1, C.stone);
    fillBox(2, 10, 3, 12, 2, 7, C.wall);
    fillBox(3, 9, 4, 11, 2, 7, 0);

    fillBox(5, 7, 12, 12, 2, 5, C.wood);
    fillBox(3, 4, 12, 12, 4, 5, C.window);
    fillBox(8, 9, 12, 12, 4, 5, C.window);
    fillBox(2, 2, 6, 8, 4, 5, C.window);

    for (let step = 0; step < 5; step++) {
      fillBox(1 + step, 11 - step, 2, 13, 8 + step, 8 + step, C.roof);
    }

    fillBox(8, 9, 5, 6, 9, 13, C.stone);
    fillBox(13, 13, 6, 6, 1, 4, C.wood);
    fillBox(12, 14, 5, 7, 5, 7, C.leaf);
    fillBox(13, 13, 6, 6, 8, 8, C.leaf);

    this.axis = "top";
    this.activeSlice = 0;
    this.pushHistory();
    this.emit("projectChanged");
  }

  /* ==================== EXPORTAÇÃO PNG ==================== */

  exportHorizontalStripCanvas(maxCols = SpriteStackModel.MAX_EXPORT_COLS) {
    const perRow = Math.max(1, maxCols | 0);
    const cols = Math.min(this.depth, perRow);
    const rows = Math.ceil(this.depth / perRow);

    const canvas = document.createElement("canvas");
    canvas.width = this.width * cols;
    canvas.height = this.height * rows;
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(canvas.width, canvas.height);
    const out = new Uint32Array(img.data.buffer);

    for (let z = 0; z < this.depth; z++) {
      const col = z % cols;
      const row = Math.floor(z / cols);
      const startX = col * this.width;
      const startY = row * this.height;
      for (let y = 0; y < this.height; y++) {
        const dstRow = (startY + y) * canvas.width + startX;
        for (let x = 0; x < this.width; x++) {
          out[dstRow + x] = this.getVoxel(x, y, z);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
}

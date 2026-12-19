class SpriteStackController {
  constructor(model, view) {
    this.model = model;
    this.view = view;

    // Estados de interação
    this.isSpacePressed = false;
    this.isAltPressed = false;
    this.isDrawing2D = false;
    this.drawMode2D = null; // "paint" | "erase" | "line" | "pan"
    this.lastCell2D = null;
    this.lineStart = null;
    this.panStart = null;

    this.isInteracting3D = false;
    this.isMiddlePan3D = false;
    this.lastPointer3D = null;

    this.menuOpen = false;
    this.recordingShortcutAction = null;

    // Controle de prévia ao vivo no modal de Redimensionar / Refatiar
    this.resizeOriginSnapshot = null;
    this.resizeFallbackSheet = null;
    this.resizeCommitted = false;

    // Controle de prévia ao vivo no conversor Sprite Comum 2D -> 3D
    this.s2dOriginSnapshot = null;
    this.s2dImage = null;
    this.s2dCommitted = false;

    this.bindModelEvents();
    this.bindMenuBar();
    this.bindActionsAndControls();
    this.bindEditor2D();
    this.bindPreview3D();
    this.bindResizers();
    this.bindKeyboard();
    this.startAnimationLoop();

    // Carrega exemplo inicial para visualização imediata e abre modal de dimensões
    this.model.loadPresetCar();
    this.view.autoFitCameras(true);
    this.view.dom.modalNew.showModal();
  }

  /* ==================== EVENTOS DO MODEL ==================== */

  bindModelEvents() {
    this.model.on("voxelsChanged", () => {
      this.view.cacheDirty = true;
      this.view.render2D();
      this.view.render3D();
      this.view.updateStripThumbnails();
    });

    this.model.on("projectChanged", () => {
      this.view.renderAll();
    });

    this.model.on("uiChanged", () => {
      this.view.syncUI(this.isAltPressed);
      this.view.renderPalette();
      this.view.render2D();
      this.view.render3D();
    });

    this.model.on("paletteChanged", () => {
      this.view.renderPalette();
    });

    this.model.on("previewChanged", () => {
      this.view.syncUI(this.isAltPressed);
      this.view.render3D();
    });

    this.model.on("shortcutsChanged", () => {
      this.view.syncShortcutHints();
      if (this.view.dom.modalShortcuts.open) {
        this.view.renderShortcutsTable(this.recordingShortcutAction);
      }
    });
  }

  /* ==================== MENU ESTILO PHOTOSHOP ==================== */

  bindMenuBar() {
    const items = document.querySelectorAll(".menu-item");

    const closeAll = () => {
      items.forEach((item) => {
        item.classList.remove("open");
        item.querySelector("button")?.setAttribute("aria-expanded", "false");
      });
      this.menuOpen = false;
    };

    items.forEach((item) => {
      const trigger = item.querySelector(":scope > button");
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = !item.classList.contains("open");
        closeAll();
        if (willOpen) {
          item.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
          this.menuOpen = true;
        }
      });

      item.addEventListener("mouseenter", () => {
        if (!this.menuOpen) return;
        closeAll();
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
        this.menuOpen = true;
      });
    });

    document.addEventListener("click", () => closeAll());
    this.closeMenus = closeAll;
  }

  /* ==================== AÇÕES DE UI, MODAIS E PALETA ==================== */

  bindActionsAndControls() {
    const d = this.view.dom;

    document.addEventListener("click", (e) => {
      const actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        this.runAction(actionBtn.dataset.action);
        this.closeMenus();
        return;
      }

      const axisBtn = e.target.closest("[data-axis]");
      if (axisBtn) {
        this.model.setAxis(axisBtn.dataset.axis);
        this.closeMenus();
        return;
      }

      const toolBtn = e.target.closest("[data-tool]");
      if (toolBtn) {
        this.model.setTool(toolBtn.dataset.tool);
        return;
      }

      const swatch = e.target.closest("[data-palette-color]");
      if (swatch) {
        this.model.setColor(swatch.dataset.paletteColor);
        return;
      }

      const stripCard = e.target.closest("[data-z-layer]");
      if (stripCard) {
        this.model.setAxis("top");
        this.model.setActiveSlice(Number(stripCard.dataset.zLayer));
        return;
      }

      const closeModalBtn = e.target.closest("[data-close-modal]");
      if (closeModalBtn) {
        document.getElementById(closeModalBtn.dataset.closeModal)?.close();
        this.recordingShortcutAction = null;
        return;
      }

      const resizePresetBtn = e.target.closest("[data-resize-preset]");
      if (resizePresetBtn) {
        const size = Number(resizePresetBtn.dataset.resizePreset);
        d.resizeWidth.value = size;
        d.resizeHeight.value = size;
        this.previewLiveResize();
        return;
      }

      const presetBtn = e.target.closest("[data-shortcut-preset]");
      if (presetBtn) {
        this.recordingShortcutAction = null;
        this.model.applyShortcutPreset(presetBtn.dataset.shortcutPreset);
        return;
      }

      const remapBtn = e.target.closest("[data-remap-action]");
      if (remapBtn) {
        this.recordingShortcutAction = remapBtn.dataset.remapAction;
        this.view.renderShortcutsTable(this.recordingShortcutAction);
      }
    });

    // Inputs diretos
    d.sliceSlider.addEventListener("input", () => {
      this.model.setActiveSlice(Number(d.sliceSlider.value));
    });

    d.brushSize.addEventListener("input", () => {
      this.model.setBrushSize(Number(d.brushSize.value));
    });

    d.primaryColor.addEventListener("input", () => {
      this.model.setColor(d.primaryColor.value);
    });

    d.ctrlSpacing.addEventListener("input", () => {
      this.model.setCamera3D({ spacing3D: Number(d.ctrlSpacing.value) });
    });

    d.ctrlPitch.addEventListener("input", () => {
      this.model.setCamera3D({ pitch3D: Number(d.ctrlPitch.value) });
    });

    d.ctrlShading.addEventListener("change", () => {
      this.model.shading3D = d.ctrlShading.checked;
      this.model.emit("previewChanged");
    });

    if (d.ctrlCubeMode) {
      d.ctrlCubeMode.addEventListener("change", () => {
        this.model.setCubeMode3D(d.ctrlCubeMode.checked);
        this.view.autoFit3D(false);
      });
    }

    if (d.ctrlSliceGuide) {
      d.ctrlSliceGuide.addEventListener("change", () => {
        this.model.setShowSliceGuide3D(d.ctrlSliceGuide.checked);
      });
    }

    if (d.ctrlSlicePulse) {
      d.ctrlSlicePulse.addEventListener("change", () => {
        this.model.setPulseSlice3D(d.ctrlSlicePulse.checked);
      });
    }

    if (d.onionAlpha) {
      d.onionAlpha.addEventListener("input", () => {
        if (!this.model.onionSkin) this.model.onionSkin = true;
        this.model.setOnionAlpha(Number(d.onionAlpha.value) / 100);
      });
    }

    if (d.bgThemeSelect) {
      d.bgThemeSelect.addEventListener("change", () => {
        this.model.setBgTheme(d.bgThemeSelect.value);
      });
    }

    // Formulário de Novo Projeto
    document.getElementById("form-new-project").addEventListener("submit", () => {
      const w = Number(d.newWidth.value);
      const h = Number(d.newHeight.value);
      const z = Number(d.newDepth.value);
      this.model.createBlank(w, h, z);
      this.view.autoFitCameras(true);
    });

    // Prévia ao vivo no modal de Redimensionar / Refatiar
    const liveInputs = [
      d.resizeMode,
      d.resizeWidth,
      d.resizeHeight,
      d.resizeDepth,
      d.resizeReverseZ,
      d.resizeAnchorXY,
      d.resizeAnchorZ
    ];
    liveInputs.forEach((input) => {
      input.addEventListener("input", () => this.previewLiveResize());
      input.addEventListener("change", () => this.previewLiveResize());
    });

    document.getElementById("form-resize-project").addEventListener("submit", () => {
      this.previewLiveResize();
      this.resizeCommitted = true;
      this.model.pushHistory();
      this.resizeOriginSnapshot = null;
      this.resizeFallbackSheet = null;
    });

    // Se fechar sem clicar em Aplicar (Cancelar, X ou Esc), restaura estado anterior
    d.modalResize.addEventListener("close", () => {
      if (!this.resizeCommitted && this.resizeOriginSnapshot) {
        this.model.applySnapshot(this.resizeOriginSnapshot);
        this.view.autoFitCameras(false);
      }
      this.resizeOriginSnapshot = null;
      this.resizeFallbackSheet = null;
      this.resizeCommitted = false;
    });

    // Importação de Spritesheet PNG (lê de cima para baixo, esquerda para direita)
    d.fileImport.addEventListener("change", () => {
      const file = d.fileImport.files[0];
      if (!file) return;
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        // Detecta a grade pelo conteúdo (tira única ou várias linhas). Cada linha continua a anterior:
        // 1 2 3 4 5 / 6 7 8 9 10 → camadas Z 1..10
        const grid = SpriteStackModel.detectSheetGrid(img);
        this.model.sliceFromImage(img, grid.w, grid.h, { reverseZ: false, pushHist: true, saveAsSource: true });
        this.view.autoFitCameras(true);
        URL.revokeObjectURL(url);
        d.fileImport.value = "";

        // Abre o painel de Refatiar ao lado do 3D para ajustar em 1 clique caso o tamanho seja outro
        this.openResizeModal(true);
      };
      img.src = url;
    });

    // Importação exclusiva de Sprite Comum 2D -> Sprite Stacking 3D (de baixo para cima)
    if (d.fileImportSprite2D) {
      d.fileImportSprite2D.addEventListener("change", () => {
        const file = d.fileImportSprite2D.files[0];
        if (!file) return;
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(url);
          d.fileImportSprite2D.value = "";
          this.openSprite2DModalWithImage(img);
        };
        img.src = url;
      });

      const s2dInputs = [d.s2dProfile, d.s2dThickness, d.s2dRepeat, d.s2dStep, d.s2dTrim];
      s2dInputs.forEach((input) => {
        if (!input) return;
        input.addEventListener("input", () => this.previewLiveSprite2D());
        input.addEventListener("change", () => this.previewLiveSprite2D());
      });

      document.getElementById("form-sprite2d")?.addEventListener("submit", () => {
        this.previewLiveSprite2D();
        this.s2dCommitted = true;
        this.model.pushHistory();
        this.s2dOriginSnapshot = null;
        this.s2dImage = null;
      });

      d.modalSprite2D?.addEventListener("close", () => {
        if (!this.s2dCommitted && this.s2dOriginSnapshot) {
          this.model.applySnapshot(this.s2dOriginSnapshot);
          this.view.autoFitCameras(false);
        }
        this.s2dOriginSnapshot = null;
        this.s2dImage = null;
        this.s2dCommitted = false;
      });
    }
  }

  openSprite2DModalWithImage(img) {
    if (!img) return;
    const d = this.view.dom;
    const alreadyOpen = d.modalSprite2D.open;
    if (!alreadyOpen) {
      this.s2dOriginSnapshot = this.model.createSnapshot();
      this.s2dCommitted = false;
    }
    this.s2dImage = img;

    // Detecta automaticamente escala do pixel art e dimensões sugeridas
    const data = SpriteStackModel.readImagePixels(img);
    let minX = img.width, maxX = -1, minY = img.height, maxY = -1;
    for (let y = 0; y < img.height; y++) {
      for (let x = 0; x < img.width; x++) {
        if (SpriteStackModel.isOpaque(data[y * img.width + x])) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX) { minX = 0; minY = 0; maxX = img.width - 1; maxY = img.height - 1; }
    const detectedStep = SpriteStackModel.detectSpriteScale(data, img.width, minX, maxX, minY, maxY);
    const sampledW = Math.max(1, Math.ceil((maxX - minX + 1) / detectedStep));
    const suggestedThick = Math.max(4, Math.min(24, Math.round(sampledW * 0.55)));

    const stepOpt = Array.from(d.s2dStep.options).find((o) => Number(o.value) === detectedStep);
    if (!stepOpt && detectedStep > 1) {
      const opt = document.createElement("option");
      opt.value = String(detectedStep);
      opt.textContent = `${detectedStep}px (Auto)`;
      d.s2dStep.appendChild(opt);
    }
    d.s2dStep.value = String(detectedStep);
    d.s2dProfile.value = "rounded";
    d.s2dThickness.value = suggestedThick;
    d.s2dRepeat.value = "1";
    d.s2dTrim.checked = true;

    this.model.setCamera3D({ angle3D: 0.45, pitch3D: 0.58 });
    this.previewLiveSprite2D();
    if (!alreadyOpen) d.modalSprite2D.showModal();
  }

  previewLiveSprite2D() {
    if (!this.s2dImage || !this.s2dOriginSnapshot) return;
    const d = this.view.dom;
    const profile = d.s2dProfile.value || "rounded";
    const isFlat = profile === "flat";
    d.s2dThickness.disabled = isFlat;

    const thickness = isFlat ? 1 : Math.max(1, Math.min(64, Number(d.s2dThickness.value) || 8));
    const layerRepeat = Math.max(1, Math.min(3, Number(d.s2dRepeat.value) || 1));
    const pixelStep = Math.max(1, Number(d.s2dStep.value) || 1);
    const trimAlpha = Boolean(d.s2dTrim.checked);

    const res = this.model.convertSprite2DToStack(this.s2dImage, {
      profile,
      thickness,
      layerRepeat,
      pixelStep,
      trimAlpha,
      pushHist: false,
      saveAsSource: true
    });

    if (res) {
      d.s2dInfo.textContent = `Sprite ${res.srcW}×${res.srcH}px → ${res.width}×${res.height}×${res.depth} (${res.depth} camadas Base→Topo)`;
    }
    this.view.autoFitCameras(false);
  }

  openResizeModal(forceReslice = false) {
    const m = this.model;
    const d = this.view.dom;

    this.resizeOriginSnapshot = m.createSnapshot();
    this.resizeFallbackSheet = m.sourceImage ? null : m.exportHorizontalStripCanvas();
    this.resizeCommitted = false;

    d.resizeCurrentDims.textContent = `${m.width} × ${m.height} × ${m.depth}`;
    d.resizeWidth.value = m.width;
    d.resizeHeight.value = m.height;
    d.resizeDepth.value = m.depth;
    d.resizeReverseZ.checked = false;

    // Se existe um PNG importado (ou acabou de importar), entra direto no modo Refatiar
    d.resizeMode.value = (forceReslice || m.sourceImage) ? "reslice" : "canvas";
    this.updateResizeModalControls();
    d.modalResize.showModal();
  }

  updateResizeModalControls() {
    const d = this.view.dom;
    const mode = d.resizeMode.value;
    const isReslice = mode === "reslice";
    const isCanvas = mode === "canvas";

    d.resizeResliceGroup.hidden = !isReslice;
    d.resizeAnchorGroup.hidden = !isCanvas;
    d.resizeDepth.disabled = isReslice;

    const source = this.getResizeSheetSource();
    if (isReslice && source) {
      const w = Number(d.resizeWidth.value) || 16;
      const h = Number(d.resizeHeight.value) || 16;
      const layout = SpriteStackModel.getSheetLayout(source, w, h);
      d.resizeDepth.value = layout.total;
      const originLabel = this.resizeOriginSnapshot?.sourceImage ? "PNG original" : "Tira atual";
      const skipped = layout.gridCells - layout.total;
      const notes = [];
      if (layout.rows > 1) notes.push("linhas lidas em sequência");
      if (skipped > 0) notes.push(`${skipped} quadro(s) vazio(s) no fim ignorado(s)`);
      d.resizeSheetInfo.textContent =
        `${originLabel} (${source.width}×${source.height}px) → ${layout.cols} col × ${layout.rows} lin = ${layout.total} fatias Z` +
        (notes.length ? ` (${notes.join(" • ")})` : "");
    } else {
      d.resizeSheetInfo.textContent = "";
    }
  }

  getResizeSheetSource() {
    return this.resizeOriginSnapshot?.sourceImage || this.resizeFallbackSheet || null;
  }

  /** Preenche o modal de Refatiar com a grade detectada automaticamente no spritesheet. */
  autoDetectResizeGrid() {
    const d = this.view.dom;
    const source = this.getResizeSheetSource();
    if (!source) return;
    const grid = SpriteStackModel.detectSheetGrid(source);
    if (!grid) return;
    d.resizeMode.value = "reslice";
    d.resizeWidth.value = grid.w;
    d.resizeHeight.value = grid.h;
    this.previewLiveResize();
  }

  previewLiveResize() {
    if (!this.resizeOriginSnapshot) return;
    const d = this.view.dom;
    const mode = d.resizeMode.value;

    this.updateResizeModalControls();

    const w = Math.max(1, Math.min(SpriteStackModel.MAX_DIM, Number(d.resizeWidth.value) || 16));
    const h = Math.max(1, Math.min(SpriteStackModel.MAX_DIM, Number(d.resizeHeight.value) || 16));
    const z = Math.max(1, Number(d.resizeDepth.value) || 1);

    // Parte sempre do snapshot original para evitar distorção cumulativa durante os testes ao vivo
    this.model.applySnapshot(this.resizeOriginSnapshot, true);

    if (mode === "reslice") {
      const source = this.getResizeSheetSource();
      if (source) {
        const res = this.model.sliceFromImage(source, w, h, {
          reverseZ: d.resizeReverseZ.checked,
          pushHist: false,
          saveAsSource: Boolean(this.resizeOriginSnapshot.sourceImage)
        });
        if (res) d.resizeDepth.value = res.total;
      }
    } else {
      const changed = this.model.resizeVolume(w, h, z, {
        mode,
        anchorXY: d.resizeAnchorXY.value,
        anchorZ: d.resizeAnchorZ.value,
        pushHist: false
      });
      if (!changed) this.model.emit("projectChanged");
    }

    // Reposiciona e reenquadra automaticamente o sprite no 3D e no 2D
    this.view.autoFitCameras(false);
  }

  applyRotate(direction, scope) {
    const res = this.model.rotateSlices(direction, { scope });
    if (res?.resized) this.view.autoFitCameras(false);
  }

  runAction(action) {
    const m = this.model;
    const d = this.view.dom;

    switch (action) {
      case "openNewModal":
        d.newWidth.value = m.width;
        d.newHeight.value = m.height;
        d.newDepth.value = m.depth;
        d.modalNew.showModal();
        break;
      case "openResizeModal":
        this.openResizeModal(false);
        break;
      case "openShortcuts":
        this.recordingShortcutAction = null;
        this.view.renderShortcutsTable();
        d.modalShortcuts.showModal();
        break;
      case "loadCar":
        m.loadPresetCar();
        this.view.autoFitCameras(true);
        break;
      case "loadCarAndClose":
        m.loadPresetCar();
        this.view.autoFitCameras(true);
        d.modalNew.close();
        break;
      case "loadHouse":
        m.loadPresetHouse();
        this.view.autoFitCameras(true);
        break;
      case "loadHouseAndClose":
        m.loadPresetHouse();
        this.view.autoFitCameras(true);
        d.modalNew.close();
        break;
      case "autoDetectGrid":
        this.autoDetectResizeGrid();
        break;
      case "importPng":
        d.fileImport.click();
        break;
      case "importPngAndClose":
        d.modalNew.close();
        d.fileImport.click();
        break;
      case "importSprite2D":
        d.fileImportSprite2D.click();
        break;
      case "importSprite2DAndClose":
        d.modalNew.close();
        d.fileImportSprite2D.click();
        break;
      case "pickAnotherSprite2D":
        d.fileImportSprite2D.click();
        break;
      case "openSprite2DAction":
        if (m.sourceSprite2D) {
          this.openSprite2DModalWithImage(m.sourceSprite2D);
        } else {
          d.fileImportSprite2D.click();
        }
        break;
      case "cycleBgTheme":
        m.cycleBgTheme();
        break;
      case "exportPng":
        this.downloadHorizontalStrip();
        break;
      case "undo":
        if (m.undo()) this.view.autoFitCameras(false);
        break;
      case "redo":
        if (m.redo()) this.view.autoFitCameras(false);
        break;
      case "clearSlice":
        m.clearCurrentSlice();
        break;
      case "clearAll":
        m.clearAll();
        break;
      case "addLayer":
        m.addLayerZ(false);
        break;
      case "duplicateLayer":
        m.addLayerZ(true);
        break;
      case "deleteLayer":
        m.deleteLayerZ();
        break;
      case "moveLayerDown":
        m.moveLayerZ(-1);
        break;
      case "moveLayerUp":
        m.moveLayerZ(1);
        break;
      case "rotateCCW":
        this.applyRotate("ccw", d.rotateScope?.value || "current");
        break;
      case "rotateCW":
        this.applyRotate("cw", d.rotateScope?.value || "current");
        break;
      case "rotateCurrentCCW":
        this.applyRotate("ccw", "current");
        break;
      case "rotateCurrentCW":
        this.applyRotate("cw", "current");
        break;
      case "rotateAllCCW":
        this.applyRotate("ccw", "all");
        break;
      case "rotateAllCW":
        this.applyRotate("cw", "all");
        break;
      case "prevSlice":
        m.setActiveSlice(m.activeSlice - 1);
        break;
      case "nextSlice":
        m.setActiveSlice(m.activeSlice + 1);
        break;
      case "toggleStripMode":
        m.toggleFlag("stripMode");
        this.view.autoFit2D();
        break;
      case "toggleMirrorX":
        m.toggleFlag("mirrorX");
        break;
      case "toggleMirrorY":
        m.toggleFlag("mirrorY");
        break;
      case "toggleOnion":
        m.toggleFlag("onionSkin");
        break;
      case "toggleGrid":
        m.toggleFlag("showGrid");
        break;
      case "toggleAutoRotate":
        m.toggleFlag("autoRotate3D");
        break;
      case "toggleShading":
        m.toggleFlag("shading3D");
        break;
      case "toggleCubeMode":
        m.toggleFlag("cubeMode3D");
        this.view.autoFit3D(false);
        break;
      case "toggleSliceGuide":
        m.toggleFlag("showSliceGuide3D");
        break;
      case "toggleSlicePulse":
        m.toggleFlag("pulseSlice3D");
        break;
      case "reset3DCamera":
        this.view.autoFit3D(true);
        break;
      case "reset2DCamera":
        this.view.autoFit2D();
        break;
      case "resetLayout":
        this.resetLayout();
        break;
      case "addPaletteColor":
        m.addPaletteColor();
        break;
    }
  }

  downloadHorizontalStrip() {
    const canvas = this.model.exportHorizontalStripCanvas();
    const link = document.createElement("a");
    link.download = `stack_${this.model.width}x${this.model.height}_${this.model.depth}camadas.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  /* ==================== EDITOR 2D (DESENHO, ZOOM, PAN) ==================== */

  bindEditor2D() {
    const canvas = this.view.dom.editorCanvas;

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);

      // Pan com Espaço + Arraste ou Botão do Meio
      if (this.isSpacePressed || e.button === 1) {
        this.isDrawing2D = true;
        this.drawMode2D = "pan";
        this.panStart = { x: e.clientX, y: e.clientY, px: this.model.pan2DX, py: this.model.pan2DY };
        document.body.classList.add("is-panning");
        return;
      }

      const cell = this.view.screenToCell2D(e.clientX, e.clientY);
      if (!cell) return;

      if (this.model.stripMode && cell.slice !== this.model.activeSlice) {
        this.model.setActiveSlice(cell.slice);
      }

      // Conta-Gotas temporário (segurar Alt) ou ferramenta Conta-Gotas
      if (this.isAltPressed || this.model.tool === "eyedropper") {
        const picked = SpriteStackModel.uint32ToHex(this.model.getPixel2D(cell.u, cell.v, cell.slice));
        if (picked) this.model.setColor(picked);
        return;
      }

      // Padrão: com Lápis selecionado, botão direito apaga continuamente
      const isRightErase = e.button === 2 && this.model.tool === "pencil";
      const activeTool = isRightErase ? "eraser" : this.model.tool;

      if (e.button === 2 && !isRightErase) return;

      if (activeTool === "bucket") {
        const col = SpriteStackModel.hexToUint32(this.model.color);
        if (this.model.floodFill2D(cell.u, cell.v, cell.slice, col)) {
          this.model.pushHistory();
        }
        return;
      }

      if (activeTool === "line") {
        this.isDrawing2D = true;
        this.drawMode2D = "line";
        this.lineStart = cell;
        this.view.linePreview = { u0: cell.u, v0: cell.v, u1: cell.u, v1: cell.v, slice: cell.slice };
        this.view.render2D();
        return;
      }

      // Lápis ou Borracha
      this.isDrawing2D = true;
      this.drawMode2D = activeTool === "eraser" ? "erase" : "paint";
      this.lastCell2D = cell;
      const colorUint = this.drawMode2D === "erase" ? 0 : SpriteStackModel.hexToUint32(this.model.color);
      this.model.paintBrush2D(cell.u, cell.v, cell.slice, colorUint);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (this.isDrawing2D && this.drawMode2D === "pan") {
        this.model.pan2DX = this.panStart.px + (e.clientX - this.panStart.x);
        this.model.pan2DY = this.panStart.py + (e.clientY - this.panStart.y);
        this.view.render2D();
        return;
      }

      const cell = this.view.screenToCell2D(e.clientX, e.clientY);
      this.view.hoverCell = cell;
      this.view.updateStatusCoords(cell);

      if (!this.isDrawing2D || !cell) {
        this.view.render2D();
        return;
      }

      if (this.drawMode2D === "line" && this.lineStart && cell.slice === this.lineStart.slice) {
        this.view.linePreview = {
          u0: this.lineStart.u,
          v0: this.lineStart.v,
          u1: cell.u,
          v1: cell.v,
          slice: this.lineStart.slice
        };
        this.view.render2D();
        return;
      }

      if (this.drawMode2D === "paint" || this.drawMode2D === "erase") {
        const colorUint = this.drawMode2D === "erase" ? 0 : SpriteStackModel.hexToUint32(this.model.color);
        if (this.lastCell2D && this.lastCell2D.slice === cell.slice) {
          this.model.paintLine2D(this.lastCell2D.u, this.lastCell2D.v, cell.u, cell.v, cell.slice, colorUint);
        } else {
          this.model.paintBrush2D(cell.u, cell.v, cell.slice, colorUint);
        }
        this.lastCell2D = cell;
      }
    });

    const finishStroke = () => {
      if (!this.isDrawing2D) return;
      if (this.drawMode2D === "line" && this.view.linePreview) {
        const lp = this.view.linePreview;
        this.model.paintLine2D(lp.u0, lp.v0, lp.u1, lp.v1, lp.slice, SpriteStackModel.hexToUint32(this.model.color));
        this.view.linePreview = null;
        this.model.pushHistory();
      } else if (this.drawMode2D === "paint" || this.drawMode2D === "erase") {
        this.model.pushHistory();
      }

      this.isDrawing2D = false;
      this.drawMode2D = null;
      this.lastCell2D = null;
      this.lineStart = null;
      document.body.classList.remove("is-panning");
      this.view.render2D();
    };

    canvas.addEventListener("pointerup", finishStroke);
    canvas.addEventListener("pointercancel", finishStroke);
    canvas.addEventListener("pointerleave", () => {
      this.view.hoverCell = null;
      this.view.updateStatusCoords(null);
      this.view.render2D();
    });

    // Zoom pelo Scroll focado no cursor
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - rect.width / 2;
      const mouseY = e.clientY - rect.top - rect.height / 2;

      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      const prevZoom = this.model.zoom2D;
      const nextZoom = Math.max(2, Math.min(64, prevZoom * factor));
      const ratio = nextZoom / prevZoom;

      this.model.pan2DX = mouseX - (mouseX - this.model.pan2DX) * ratio;
      this.model.pan2DY = mouseY - (mouseY - this.model.pan2DY) * ratio;
      this.model.zoom2D = nextZoom;

      this.view.syncUI(this.isAltPressed);
      this.view.render2D();
    }, { passive: false });
  }

  /* ==================== VISUALIZADOR 3D (ESPAÇO = MOVER / SEM ESPAÇO = GIRAR) ==================== */

  bindPreview3D() {
    const canvas = this.view.dom.previewCanvas;

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      this.isInteracting3D = true;
      this.isMiddlePan3D = e.button === 1;
      this.lastPointer3D = { x: e.clientX, y: e.clientY };

      if (this.isSpacePressed || this.isMiddlePan3D) {
        document.body.classList.add("is-panning");
      } else if (this.model.autoRotate3D) {
        this.model.toggleFlag("autoRotate3D");
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!this.isInteracting3D || !this.lastPointer3D) return;
      const dx = e.clientX - this.lastPointer3D.x;
      const dy = e.clientY - this.lastPointer3D.y;
      this.lastPointer3D = { x: e.clientX, y: e.clientY };

      if (this.isSpacePressed || this.isMiddlePan3D) {
        this.model.setCamera3D({
          pan3DX: this.model.pan3DX + dx,
          pan3DY: this.model.pan3DY + dy
        });
      } else {
        const nextPitch = Math.max(0.25, Math.min(1, this.model.pitch3D + dy * 0.004));
        this.model.setCamera3D({
          angle3D: this.model.angle3D + dx * 0.015,
          pitch3D: nextPitch
        });
      }
    });

    const end3D = () => {
      this.isInteracting3D = false;
      this.isMiddlePan3D = false;
      this.lastPointer3D = null;
      document.body.classList.remove("is-panning");
    };

    canvas.addEventListener("pointerup", end3D);
    canvas.addEventListener("pointercancel", end3D);

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      const nextZoom = Math.max(1, Math.min(32, this.model.zoom3D * factor));
      this.model.setCamera3D({ zoom3D: nextZoom });
    }, { passive: false });
  }

  /* ==================== REDIMENSIONAMENTO DOS PAINÉIS ==================== */

  bindResizers() {
    const root = document.documentElement;
    const defaults = {
      left: { prop: "--left-w", value: "58px" },
      right: { prop: "--right-w", value: "330px" },
      bottom: { prop: "--bottom-h", value: "136px" },
      inspector: { prop: "--preview-h", value: "62%" }
    };

    document.querySelectorAll("hr.resizer").forEach((resizer) => {
      const type = resizer.dataset.resize;

      resizer.addEventListener("dblclick", () => {
        const def = defaults[type];
        if (def) root.style.setProperty(def.prop, def.value);
      });

      resizer.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        resizer.setPointerCapture(e.pointerId);
        resizer.classList.add("dragging");

        const wsRect = this.view.dom.workspace.getBoundingClientRect();
        const inspRect = this.view.dom.inspector.getBoundingClientRect();

        const onMove = (ev) => {
          if (type === "left") {
            const w = Math.max(46, Math.min(180, ev.clientX - wsRect.left));
            root.style.setProperty("--left-w", `${w}px`);
          } else if (type === "right") {
            const w = Math.max(220, Math.min(wsRect.width - 320, wsRect.right - ev.clientX));
            root.style.setProperty("--right-w", `${w}px`);
          } else if (type === "bottom") {
            const h = Math.max(88, Math.min(wsRect.height - 200, wsRect.bottom - ev.clientY));
            root.style.setProperty("--bottom-h", `${h}px`);
          } else if (type === "inspector") {
            const pct = Math.max(25, Math.min(82, ((ev.clientY - inspRect.top) / inspRect.height) * 100));
            root.style.setProperty("--preview-h", `${pct.toFixed(1)}%`);
          }
        };

        const onUp = () => {
          resizer.classList.remove("dragging");
          resizer.removeEventListener("pointermove", onMove);
          resizer.removeEventListener("pointerup", onUp);
          resizer.removeEventListener("pointercancel", onUp);
        };

        resizer.addEventListener("pointermove", onMove);
        resizer.addEventListener("pointerup", onUp);
        resizer.addEventListener("pointercancel", onUp);
      });
    });
  }

  resetLayout() {
    const root = document.documentElement;
    root.style.setProperty("--left-w", "58px");
    root.style.setProperty("--right-w", "330px");
    root.style.setProperty("--bottom-h", "136px");
    root.style.setProperty("--preview-h", "62%");
  }

  /* ==================== TECLADO & ATALHOS CUSTOMIZÁVEIS ==================== */

  formatKeyCombo(e) {
    const key = e.key.toLowerCase();
    if (["control", "shift", "alt", "meta"].includes(key)) return null;
    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push("ctrl");
    if (e.shiftKey && key.length > 1) parts.push("shift");
    else if (e.shiftKey && (e.ctrlKey || e.metaKey)) parts.push("shift");
    if (e.altKey) parts.push("alt");
    parts.push(key);
    return parts.join("+");
  }

  bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      if (this.recordingShortcutAction) {
        e.preventDefault();
        if (e.key === "Escape") {
          this.recordingShortcutAction = null;
          this.view.renderShortcutsTable();
          return;
        }
        const combo = this.formatKeyCombo(e);
        if (combo) {
          const targetAction = this.recordingShortcutAction;
          this.recordingShortcutAction = null;
          this.model.setShortcut(targetAction, combo);
        }
        return;
      }

      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
      if (isTyping) return;

      if (e.code === "Space") {
        e.preventDefault();
        if (!this.isSpacePressed) {
          this.isSpacePressed = true;
          document.body.classList.add("space-panning");
        }
        return;
      }

      if (e.key === "Alt") {
        e.preventDefault();
        if (!this.isAltPressed) {
          this.isAltPressed = true;
          document.body.classList.add("alt-eyedropper");
          this.view.syncUI(true);
        }
        return;
      }

      const combo = this.formatKeyCombo(e);
      if (!combo) return;

      if (combo === "ctrl+n") {
        e.preventDefault();
        this.runAction("openNewModal");
        return;
      }
      if (combo === "ctrl+s") {
        e.preventDefault();
        this.runAction("exportPng");
        return;
      }
      if (combo === "ctrl+r") {
        e.preventDefault();
        this.runAction("openResizeModal");
        return;
      }

      const matched = Object.entries(this.model.shortcuts).find(([, bind]) => bind === combo);
      if (!matched) return;

      e.preventDefault();
      this.executeShortcutAction(matched[0]);
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") {
        this.isSpacePressed = false;
        document.body.classList.remove("space-panning");
        if (!this.isMiddlePan3D) document.body.classList.remove("is-panning");
      }
      if (e.key === "Alt") {
        this.isAltPressed = false;
        document.body.classList.remove("alt-eyedropper");
        this.view.syncUI(false);
      }
    });

    window.addEventListener("blur", () => {
      this.isSpacePressed = false;
      this.isAltPressed = false;
      document.body.classList.remove("space-panning", "is-panning", "alt-eyedropper");
      this.view.syncUI(false);
    });
  }

  executeShortcutAction(action) {
    const map = {
      pencil: () => this.model.setTool("pencil"),
      eraser: () => this.model.setTool("eraser"),
      bucket: () => this.model.setTool("bucket"),
      line: () => this.model.setTool("line"),
      eyedropper: () => this.model.setTool("eyedropper"),
      undo: () => { if (this.model.undo()) this.view.autoFitCameras(false); },
      redo: () => { if (this.model.redo()) this.view.autoFitCameras(false); },
      stripMode: () => { this.model.toggleFlag("stripMode"); this.view.autoFit2D(); },
      toggleGrid: () => this.model.toggleFlag("showGrid"),
      onionSkin: () => this.model.toggleFlag("onionSkin"),
      mirrorX: () => this.model.toggleFlag("mirrorX"),
      prevSlice: () => this.model.setActiveSlice(this.model.activeSlice - 1),
      nextSlice: () => this.model.setActiveSlice(this.model.activeSlice + 1),
      axisTop: () => this.model.setAxis("top"),
      axisFront: () => this.model.setAxis("front"),
      axisBack: () => this.model.setAxis("back"),
      axisLeft: () => this.model.setAxis("left"),
      axisRight: () => this.model.setAxis("right"),
      autoRotate: () => this.model.toggleFlag("autoRotate3D")
    };
    map[action]?.();
  }

  /* ==================== LOOP DE AUTO-ROTAÇÃO 3D ==================== */

  startAnimationLoop() {
    let lastPulseRender = 0;
    const tick = (now) => {
      if (!document.hidden) {
        if (this.model.autoRotate3D && !this.isInteracting3D) {
          this.model.angle3D += 0.015;
          this.view.render3D();
          lastPulseRender = now;
        } else if (this.model.pulseSlice3D && now - lastPulseRender >= 33) {
          this.view.render3D();
          lastPulseRender = now;
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const model = new SpriteStackModel();
  const view = new SpriteStackView(model);
  window.stackStudio = new SpriteStackController(model, view);
});
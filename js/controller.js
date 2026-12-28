class SpriteStackController {
  static PANELS = {
    left: { prop: "--left-w", min: 50, max: 180 },
    right: { prop: "--right-w", min: 260, max: 900 },
    bottom: { prop: "--bottom-h", min: 96, max: 420 },
    inspector: { prop: "--preview-h", min: 30, max: 85, unit: "%" }
  };

  constructor(model, view) {
    this.model = model;
    this.view = view;

    // Estados de interação
    this.isSpacePressed = false;
    this.isAltPressed = false;
    this.drawMode2D = null; // "paint" | "shape" | "pick" | "pan"
    this.drawColor = 0;
    this.strokeChanged = false;
    this.lastCell2D = null;
    this.lastPainted = null; // último ponto pintado, para Shift + clique
    this.panStart = null;

    this.drag3D = null;
    this.rotationTarget = null;

    this.menuOpen = false;
    this.recordingShortcutAction = null;
    this.autosaveTimer = 0;
    this.previewTimer = 0;
    this.fileDragDepth = 0;

    // Controle de prévia ao vivo no modal de Redimensionar / Refatiar
    this.resizeOriginSnapshot = null;
    this.resizeFallbackSheet = null;
    this.resizeCommitted = false;

    // Controle de prévia ao vivo no conversor Sprite Comum 2D -> 3D
    this.s2dOriginSnapshot = null;
    this.s2dImage = null;
    this.s2dName = "";
    this.s2dCommitted = false;

    this.bindModelEvents();
    this.bindMenuBar();
    this.bindActionsAndControls();
    this.bindProjectDialogs();
    this.bindExportDialog();
    this.bindDialogDismiss();
    this.bindEditor2D();
    this.bindPreview3D();
    this.bindLayerStrip();
    this.bindFileDrop();
    this.bindResizers();
    this.bindKeyboard();
    this.start();
    this.startAnimationLoop();
  }

  /** Retoma o trabalho salvo no navegador ou, na primeira visita, mostra um exemplo e as opções de início. */
  start() {
    this.applyLayout();
    const restored = this.model.restoreAutosave();
    if (!restored) this.model.loadPresetCar();
    this.view.autoFitCameras(true);
    this.view.flush();
    this.view.setSaveState(restored ? "Salvo no navegador" : "");
    if (!restored) this.openNewModal();
  }

  /* ==================== EVENTOS DO MODEL ==================== */

  bindModelEvents() {
    const { model, view } = this;
    model.on("voxelsChanged", () => view.invalidate("thumbs", "2d", "3d"));
    model.on("projectChanged", () => view.renderAll());
    model.on("uiChanged", () => view.invalidate("ui", "palette", "2d", "3d"));
    model.on("previewChanged", () => view.invalidate("ui", "3d"));
    model.on("documentChanged", () => {
      view.invalidate("ui");
      this.scheduleAutosave();
    });
    model.on("historyChanged", () => {
      view.invalidate("ui");
      this.scheduleAutosave();
    });
    model.on("paletteChanged", () => {
      view.invalidate("palette");
      this.scheduleAutosave();
    });
    model.on("shortcutsChanged", () => {
      view.syncShortcutHints();
      if (view.dom.modalShortcuts.open) view.renderShortcutsTable(this.recordingShortcutAction);
    });
  }

  /* ==================== AUTOSAVE ==================== */

  scheduleAutosave() {
    clearTimeout(this.autosaveTimer);
    this.view.setSaveState("Salvando…");
    this.autosaveTimer = setTimeout(() => this.runAutosave(), 600);
  }

  runAutosave() {
    clearTimeout(this.autosaveTimer);
    this.autosaveTimer = 0;
    // Uma prévia de modal aberta ainda não é o projeto do usuário: salva quando ela terminar
    if (this.resizeOriginSnapshot || this.s2dOriginSnapshot) {
      this.autosaveTimer = setTimeout(() => this.runAutosave(), 600);
      return;
    }
    if (this.model.saveAutosave()) {
      this.view.setSaveState("Salvo no navegador");
    } else {
      this.view.setSaveState("Não salvo: use Ctrl+S", true);
    }
  }

  /* ==================== MENU PRINCIPAL ==================== */

  bindMenuBar() {
    const items = [...document.querySelectorAll(".menu-item")];
    const triggerOf = (item) => item.querySelector(":scope > button");
    const entriesOf = (item) => [...item.querySelectorAll(".dropdown button")];

    const closeAll = () => {
      items.forEach((item) => {
        item.classList.remove("open");
        triggerOf(item).setAttribute("aria-expanded", "false");
      });
      this.menuOpen = false;
    };

    const open = (item) => {
      closeAll();
      item.classList.add("open");
      triggerOf(item).setAttribute("aria-expanded", "true");
      this.menuOpen = true;
    };

    items.forEach((item, index) => {
      const trigger = triggerOf(item);
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        if (item.classList.contains("open")) closeAll();
        else open(item);
      });
      item.addEventListener("mouseenter", () => {
        if (this.menuOpen) open(item);
      });

      item.addEventListener("keydown", (e) => {
        const entries = entriesOf(item);
        const pos = entries.indexOf(document.activeElement);
        const focusEntry = (i) => entries[(i + entries.length) % entries.length].focus();

        if (e.key === "Escape" && this.menuOpen) {
          closeAll();
          trigger.focus();
        } else if (e.key === "ArrowDown") {
          open(item);
          focusEntry(pos + 1);
        } else if (e.key === "ArrowUp") {
          open(item);
          focusEntry(pos < 0 ? -1 : pos - 1);
        } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          const next = items[(index + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length];
          const wasOpen = this.menuOpen;
          if (wasOpen) open(next);
          triggerOf(next).focus();
        } else {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
      });
    });

    document.addEventListener("click", () => closeAll());
    this.closeMenus = closeAll;
  }

  /* ==================== AÇÕES DE UI, CONTROLES E PALETA ==================== */

  bindActionsAndControls() {
    const d = this.view.dom;
    const { model, view } = this;

    document.addEventListener("click", (e) => {
      const on = (selector, handler) => {
        const el = e.target.closest(selector);
        if (el) handler(el);
        return Boolean(el);
      };

      on("[data-action]", (el) => {
        this.runAction(el.dataset.action);
        this.closeMenus();
      }) ||
        on("[data-axis]", (el) => {
          model.setAxis(el.dataset.axis);
          if (view.autoFit2DActive) view.autoFit2D();
          this.closeMenus();
        }) ||
        on("[data-tool]", (el) => model.setTool(el.dataset.tool)) ||
        on("[data-palette-color]", (el) => model.setColor(el.dataset.paletteColor)) ||
        on("[data-z-layer]", (el) => this.goToLayer(Number(el.dataset.zLayer))) ||
        on("[data-close-modal]", (el) => document.getElementById(el.dataset.closeModal)?.close()) ||
        on("[data-new-preset]", (el) => {
          [d.newWidth, d.newHeight, d.newDepth].forEach((input) => (input.value = el.dataset.newPreset));
        }) ||
        on("[data-resize-preset]", (el) => {
          d.resizeWidth.value = el.dataset.resizePreset;
          d.resizeHeight.value = el.dataset.resizePreset;
          this.previewLiveResize();
        }) ||
        on("[data-shortcut-preset]", (el) => {
          this.recordingShortcutAction = null;
          model.applyShortcutPreset(el.dataset.shortcutPreset);
        }) ||
        on("[data-remap-action]", (el) => {
          this.recordingShortcutAction = el.dataset.remapAction;
          view.renderShortcutsTable(this.recordingShortcutAction);
        });
    });

    // Depois de usar um botão ou slider com o mouse, devolve o foco para os atalhos do teclado.
    // Quem navega pelo teclado mantém o foco normalmente.
    document.addEventListener("pointerup", (e) => {
      if (e.target.closest("dialog, .menu-item")) return;
      if (e.target.closest("button, label, input[type=range], input[type=color]")) {
        setTimeout(() => {
          const el = document.activeElement;
          if (el?.matches("button, input[type=range], input[type=checkbox]")) el.blur();
        });
      }
    });
    document.querySelectorAll(".workspace select, .options-bar select").forEach((select) => {
      select.addEventListener("change", () => select.blur());
    });

    d.sliceSlider.addEventListener("input", () => model.setActiveSlice(Number(d.sliceSlider.value)));
    d.brushSize.addEventListener("input", () => model.setBrushSize(Number(d.brushSize.value)));
    d.primaryColor.addEventListener("input", () => model.setColor(d.primaryColor.value));
    d.ctrlSpacing.addEventListener("input", () => {
      model.setCamera3D({ spacing3D: Number(d.ctrlSpacing.value) });
      if (view.autoFit3DActive) view.autoFit3D();
    });
    d.ctrlPitch.addEventListener("input", () => model.setCamera3D({ pitch3D: Number(d.ctrlPitch.value) }));
    d.ctrlShading.addEventListener("change", () => {
      model.shading3D = d.ctrlShading.checked;
      model.emit("previewChanged");
    });
    d.ctrlCubeMode.addEventListener("change", () => {
      model.setCubeMode3D(d.ctrlCubeMode.checked);
      view.autoFit3D(false);
    });
    d.ctrlSliceGuide.addEventListener("change", () => model.setShowSliceGuide3D(d.ctrlSliceGuide.checked));
    d.ctrlSlicePulse.addEventListener("change", () => model.setPulseSlice3D(d.ctrlSlicePulse.checked));
    d.onionAlpha.addEventListener("input", () => model.setOnionAlpha(Number(d.onionAlpha.value) / 100));
    d.bgThemeSelect.addEventListener("change", () => model.setBgTheme(d.bgThemeSelect.value));

    d.projectName.addEventListener("change", () => {
      model.renameDocument(d.projectName.value);
      d.projectName.value = model.doc.name;
    });
    d.projectName.addEventListener("focus", () => d.projectName.select());
    d.projectName.addEventListener("keydown", (e) => {
      if (e.key === "Escape") d.projectName.value = model.doc.name;
      if (e.key === "Enter" || e.key === "Escape") d.projectName.blur();
    });

    d.paletteSelect.addEventListener("change", () => {
      const key = d.paletteSelect.value;
      d.paletteSelect.value = "";
      this.changePalette(key);
    });
    d.paletteGrid.addEventListener("contextmenu", (e) => {
      const swatch = e.target.closest("[data-palette-color]");
      if (!swatch) return;
      e.preventDefault();
      const previous = [...model.palette];
      model.removePaletteColor(swatch.dataset.paletteColor);
      view.toast("Cor removida da paleta.", {
        action: { label: "Desfazer", run: () => model.setPalette(previous) }
      });
    });

    // Salva o que estiver pendente antes de sair ou trocar de aba
    window.addEventListener("pagehide", () => {
      if (this.autosaveTimer) this.runAutosave();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.autosaveTimer) this.runAutosave();
    });
  }

  goToLayer(z) {
    this.model.setAxis("top");
    this.model.setActiveSlice(z);
  }

  changePalette(key) {
    const { model } = this;
    const colors = key === "used" ? model.getUsedColors() : SpriteStackModel.PALETTES[key]?.colors;
    if (!colors) return;
    if (!colors.length) {
      this.view.toast("O modelo ainda não tem cores.");
      return;
    }
    const previous = [...model.palette];
    model.setPalette(colors);
    this.view.toast("Paleta trocada.", { action: { label: "Desfazer", run: () => model.setPalette(previous) } });
  }

  /** Confirma uma ação destrutiva já executada, oferecendo desfazer em um clique. */
  toastUndo(message) {
    this.view.toast(message, { action: { label: "Desfazer", run: () => this.stepHistory("undo") } });
  }

  stepHistory(direction) {
    if (this.drawMode2D) return;
    const { model, view } = this;
    const before = `${model.width}x${model.height}x${model.depth}`;
    if (!model[direction]()) return;
    // Só reenquadra se o tamanho mudou; caso contrário preserva o zoom e a posição do usuário
    if (before !== `${model.width}x${model.height}x${model.depth}`) view.autoFitCameras(false);
  }

  /* ==================== ARQUIVOS & MODAIS DE PROJETO ==================== */

  static baseName(fileName) {
    return fileName.replace(/(\.stack)?\.[^.]+$/i, "");
  }

  loadImageFile(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Não foi possível ler esta imagem. Use PNG, WebP ou GIF."));
      };
      img.src = url;
    });
  }

  async withFile(task) {
    try {
      await task();
    } catch (err) {
      this.view.toast(err.message, { error: true, duration: 8000 });
    }
  }

  importSheetFile(file) {
    return this.withFile(async () => {
      const img = await this.loadImageFile(file);
      // Detecta a grade pelo conteúdo (tira única ou várias linhas). Cada linha continua a anterior:
      // 1 2 3 4 5 / 6 7 8 9 10 → camadas Z 1..10
      const grid = SpriteStackModel.detectSheetGrid(img);
      this.model.startDocument(SpriteStackController.baseName(file.name));
      this.model.sliceFromImage(img, grid.w, grid.h, { reverseZ: false, pushHist: true, saveAsSource: true });
      this.view.autoFitCameras(true);
      // Abre o painel de Refatiar ao lado do 3D para ajustar em 1 clique caso o tamanho seja outro
      this.openResizeModal(true);
    });
  }

  importSpriteFile(file) {
    return this.withFile(async () => {
      this.openSprite2DModalWithImage(await this.loadImageFile(file), SpriteStackController.baseName(file.name));
    });
  }

  openProjectFile(file) {
    return this.withFile(async () => {
      let data = null;
      try {
        data = JSON.parse(await file.text());
      } catch (_) {
        throw new Error("Este arquivo não é um projeto do StackStudio.");
      }
      this.model.loadProject(data);
      this.view.autoFitCameras(true);
      this.toastUndo(`"${this.model.doc.name}" aberto.`);
    });
  }

  download(href, fileName) {
    const link = document.createElement("a");
    link.download = fileName;
    link.href = href;
    link.click();
  }

  downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    this.download(url, fileName);
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  downloadCanvas(canvas, fileName) {
    canvas.toBlob((blob) => {
      if (blob) this.downloadBlob(blob, fileName);
      else this.view.toast("Não foi possível gerar a imagem. Tente uma escala menor.", { error: true });
    }, "image/png");
  }

  /** Nome de arquivo seguro a partir do nome do projeto. */
  get fileSlug() {
    const slug = this.model.doc.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
    return this.model.doc.name === SpriteStackModel.UNTITLED || !slug ? "stack" : slug;
  }

  saveProjectFile() {
    const json = JSON.stringify(this.model.toProject());
    this.downloadBlob(new Blob([json], { type: "application/json" }), `${this.fileSlug}.stack.json`);
    this.view.toast("Projeto salvo na pasta de downloads.");
  }

  downloadHorizontalStrip() {
    const { width, height, depth } = this.model;
    this.downloadCanvas(this.model.exportHorizontalStripCanvas(), `${this.fileSlug}_${width}x${height}_${depth}camadas.png`);
  }

  openNewModal() {
    const d = this.view.dom;
    if (!this.thumbsReady) {
      this.thumbsReady = true;
      const sample = new SpriteStackModel();
      sample.loadPresetCar();
      SpriteStackView.renderModelThumb(d.thumbCar, sample);
      sample.loadPresetHouse();
      SpriteStackView.renderModelThumb(d.thumbHouse, sample);
    }
    d.modalNew.showModal();
  }

  bindProjectDialogs() {
    const d = this.view.dom;

    document.getElementById("form-new-project").addEventListener("submit", () => {
      this.model.createBlank(Number(d.newWidth.value), Number(d.newHeight.value), Number(d.newDepth.value));
      this.view.autoFitCameras(true);
      this.toastUndo("Projeto em branco criado.");
    });

    const bindFileInput = (input, handler) => {
      input.addEventListener("change", () => {
        const file = input.files[0];
        input.value = "";
        if (file) handler.call(this, file);
      });
    };
    bindFileInput(d.fileImport, this.importSheetFile);
    bindFileInput(d.fileImportSprite2D, this.importSpriteFile);
    bindFileInput(d.fileOpenProject, this.openProjectFile);

    // Prévia ao vivo no modal de Redimensionar / Refatiar. A digitação espera uma pausa, para que
    // "1" a caminho de "16" não refatie a imagem em centenas de camadas.
    [d.resizeWidth, d.resizeHeight, d.resizeDepth].forEach((input) => {
      input.addEventListener("input", () => this.debouncePreview(() => this.previewLiveResize()));
    });
    [d.resizeMode, d.resizeReverseZ, d.resizeAnchorXY, d.resizeAnchorZ].forEach((input) => {
      input.addEventListener("change", () => this.previewLiveResize());
    });

    document.getElementById("form-resize-project").addEventListener("submit", () => {
      this.previewLiveResize();
      this.resizeCommitted = true;
      if (!this.model.matchesHistory()) this.model.pushHistory();
    });

    // Se fechar sem clicar em Aplicar (Cancelar, X ou Esc), restaura estado anterior
    d.modalResize.addEventListener("close", () => {
      clearTimeout(this.previewTimer);
      if (!this.resizeCommitted && this.resizeOriginSnapshot) {
        this.model.applySnapshot(this.resizeOriginSnapshot);
        this.view.autoFitCameras(false);
      }
      this.resizeOriginSnapshot = null;
      this.resizeFallbackSheet = null;
      this.resizeCommitted = false;
      this.setLiveMode(false);
    });

    d.s2dThickness.addEventListener("input", () => this.debouncePreview(() => this.previewLiveSprite2D()));
    [d.s2dProfile, d.s2dRepeat, d.s2dStep, d.s2dTrim].forEach((input) => {
      input.addEventListener("change", () => this.previewLiveSprite2D());
    });

    document.getElementById("form-sprite2d").addEventListener("submit", () => {
      this.previewLiveSprite2D();
      this.s2dCommitted = true;
      this.model.startDocument(this.s2dName);
      this.model.pushHistory();
      this.view.invalidate("ui");
    });

    d.modalSprite2D.addEventListener("close", () => {
      clearTimeout(this.previewTimer);
      if (!this.s2dCommitted && this.s2dOriginSnapshot) {
        this.model.applySnapshot(this.s2dOriginSnapshot);
        this.view.autoFitCameras(false);
      }
      this.s2dOriginSnapshot = null;
      this.s2dImage = null;
      this.s2dCommitted = false;
      this.setLiveMode(false);
    });
  }

  debouncePreview(run) {
    clearTimeout(this.previewTimer);
    this.previewTimer = setTimeout(run, 180);
  }

  /**
   * Nos modais com prévia ao vivo, só o visualizador 3D continua interativo: dá para girar o modelo
   * enquanto ajusta, sem risco de editar o projeto no meio da prévia.
   */
  setLiveMode(active) {
    document.body.classList.toggle("live-dialog", active);
    document
      .querySelectorAll(".topbar, .toolbar-panel, .editor-stage, .palette-section, .strip-panel, .statusbar")
      .forEach((el) => (el.inert = active));
  }

  openLiveDialog(dialog) {
    this.setLiveMode(true);
    dialog.show();
  }

  bindDialogDismiss() {
    const d = this.view.dom;
    document.querySelectorAll("dialog").forEach((dialog) => {
      dialog.addEventListener("pointerdown", (e) => {
        if (e.target !== dialog || !dialog.matches(":modal")) return;
        const r = dialog.getBoundingClientRect();
        const isInside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!isInside) dialog.close();
      });
    });
    d.modalShortcuts.addEventListener("close", () => (this.recordingShortcutAction = null));
  }

  openSprite2DModalWithImage(img, name = this.model.doc.name) {
    if (!img) return;
    const d = this.view.dom;
    const alreadyOpen = d.modalSprite2D.open;
    if (!alreadyOpen) {
      this.s2dOriginSnapshot = this.model.createSnapshot();
      this.s2dCommitted = false;
    }
    this.s2dImage = img;
    this.s2dName = name;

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
    if (!stepOpt) d.s2dStep.add(new Option(`${detectedStep}px (detectado)`, String(detectedStep)));
    d.s2dStep.value = String(detectedStep);
    d.s2dProfile.value = "rounded";
    d.s2dThickness.value = suggestedThick;
    d.s2dRepeat.value = "1";
    d.s2dTrim.checked = true;

    this.model.setCamera3D({ angle3D: 0.45, pitch3D: 0.58 });
    this.previewLiveSprite2D();
    if (!alreadyOpen) this.openLiveDialog(d.modalSprite2D);
  }

  previewLiveSprite2D() {
    if (!this.s2dImage || !this.s2dOriginSnapshot) return;
    const d = this.view.dom;
    const profile = d.s2dProfile.value || "rounded";
    const isFlat = profile === "flat";
    d.s2dThickness.disabled = isFlat;

    const res = this.model.convertSprite2DToStack(this.s2dImage, {
      profile,
      thickness: isFlat ? 1 : Math.max(1, Math.min(64, Number(d.s2dThickness.value) || 8)),
      layerRepeat: Math.max(1, Math.min(3, Number(d.s2dRepeat.value) || 1)),
      pixelStep: Math.max(1, Number(d.s2dStep.value) || 1),
      trimAlpha: d.s2dTrim.checked,
      pushHist: false,
      saveAsSource: true
    });

    if (res) {
      d.s2dInfo.textContent = `${res.srcW}×${res.srcH}px → ${res.width}×${res.height}, ${res.depth} camadas`;
    }
    this.view.autoFitCameras(false);
  }

  openResizeModal(forceReslice = false) {
    const m = this.model;
    const d = this.view.dom;
    if (d.modalResize.open) return;

    // O PNG original só serve de fonte enquanto o volume não foi editado; depois disso, refatiar a
    // partir dele descartaria os desenhos feitos após a importação.
    const hasCleanSource = Boolean(m.sourceImage) && !m.sourceEdited;
    this.resizeOriginSnapshot = m.createSnapshot();
    this.resizeFallbackSheet = hasCleanSource ? null : m.exportHorizontalStripCanvas();
    this.resizeCommitted = false;

    d.resizeCurrentDims.textContent = `${m.width} × ${m.height} × ${m.depth}`;
    d.resizeWidth.value = m.width;
    d.resizeHeight.value = m.height;
    d.resizeDepth.value = m.depth;
    d.resizeReverseZ.checked = false;
    d.resizeMode.value = forceReslice || hasCleanSource ? "reslice" : "canvas";
    this.updateResizeModalControls();
    this.openLiveDialog(d.modalResize);
  }

  updateResizeModalControls() {
    const d = this.view.dom;
    const mode = d.resizeMode.value;
    const isReslice = mode === "reslice";

    d.resizeResliceGroup.hidden = !isReslice;
    d.resizeAnchorGroup.hidden = mode !== "canvas";
    d.resizeDepth.disabled = isReslice;

    const source = this.getResizeSheetSource();
    if (!isReslice || !source) {
      d.resizeSheetInfo.textContent = "";
      return;
    }

    const w = Number(d.resizeWidth.value) || 16;
    const h = Number(d.resizeHeight.value) || 16;
    const layout = SpriteStackModel.getSheetLayout(source, w, h);
    d.resizeDepth.value = layout.total;
    const origin = this.resizeFallbackSheet ? "Camadas atuais" : "Imagem importada";
    const skipped = layout.gridCells - layout.total;
    d.resizeSheetInfo.textContent =
      `${origin} (${source.width}×${source.height}px): ${layout.cols} col × ${layout.rows} lin = ${layout.total} camadas` +
      (skipped > 0 ? `, ${skipped} vazia(s) no fim ignorada(s)` : "");
  }

  getResizeSheetSource() {
    return this.resizeFallbackSheet || this.resizeOriginSnapshot?.sourceImage || null;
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
    clearTimeout(this.previewTimer);
    const d = this.view.dom;
    const mode = d.resizeMode.value;

    // Ao sair de Refatiar, volta a mostrar a quantidade real de camadas do projeto
    if (mode !== "reslice" && d.resizeDepth.disabled) d.resizeDepth.value = this.resizeOriginSnapshot.depth;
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
          saveAsSource: !this.resizeFallbackSheet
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

  /* ==================== EXPORTAÇÃO ==================== */

  bindExportDialog() {
    const d = this.view.dom;
    const form = document.getElementById("form-export");
    form.addEventListener("input", (e) => {
      if (e.target === d.exportColumns) this.debouncePreview(() => this.updateExport());
      else this.updateExport();
    });
    form.addEventListener("submit", () => {
      const result = this.updateExport();
      if (!result?.canvas) return;
      const kind = this.exportKind;
      const { width, height, depth } = this.model;
      const suffix = {
        strip: `${width}x${height}_${depth}camadas`,
        rotation: `${result.frameW}x${result.frameH}_${result.count}direcoes`,
        current: "vista"
      }[kind];
      this.downloadCanvas(result.canvas, `${this.fileSlug}_${suffix}.png`);
      this.view.toast("PNG exportado para a pasta de downloads.");
    });
  }

  get exportKind() {
    return document.querySelector("input[name=export-kind]:checked").value;
  }

  openExportModal() {
    this.view.dom.modalExport.showModal();
    this.updateExport();
  }

  updateExport() {
    const d = this.view.dom;
    const kind = this.exportKind;
    d.exportColumnsField.hidden = kind !== "strip";
    d.exportFramesField.hidden = kind !== "rotation";

    const result = this.view.buildExport({
      kind,
      scale: Number(d.exportScale.value),
      columns: Number(d.exportColumns.value) || SpriteStackModel.MAX_EXPORT_COLS,
      frames: Number(d.exportFrames.value)
    });

    const { frameW, frameH, cols, rows, count } = result;
    const total = `${cols * frameW}×${rows * frameH}px`;
    d.exportSubmit.disabled = Boolean(result.tooLarge);
    d.exportInfo.classList.toggle("warning", Boolean(result.tooLarge));
    if (result.tooLarge) {
      d.exportInfo.textContent = `${total} passa do limite de ${SpriteStackView.MAX_EXPORT_SIDE}px. Reduza a escala.`;
    } else if (kind === "current") {
      d.exportInfo.textContent = `${total}, fundo transparente`;
    } else {
      d.exportInfo.textContent = `${total}: ${count} quadros de ${frameW}×${frameH}px em ${cols} col × ${rows} lin`;
    }
    this.view.drawExportPreview(result.canvas);
    return result;
  }

  /* ==================== AÇÕES ==================== */

  applyRotate(direction, scope) {
    const res = this.model.rotateSlices(direction, { scope });
    if (res?.resized) this.view.autoFitCameras(false);
  }

  runAction(action) {
    const m = this.model;
    const d = this.view.dom;
    const scope = d.rotateScope.value;

    const openExample = (load) => {
      load.call(m);
      d.modalNew.close();
      this.view.autoFitCameras(true);
      this.toastUndo(`Exemplo "${m.doc.name}" aberto.`);
    };
    const pickFile = (input) => {
      d.modalNew.close();
      input.click();
    };

    const actions = {
      openNewModal: () => this.openNewModal(),
      openProject: () => d.fileOpenProject.click(),
      openProjectAndClose: () => pickFile(d.fileOpenProject),
      saveProject: () => this.saveProjectFile(),
      openResizeModal: () => this.openResizeModal(false),
      openExportModal: () => this.openExportModal(),
      openShortcuts: () => {
        this.view.renderShortcutsTable();
        d.modalShortcuts.showModal();
      },
      loadCar: () => openExample(m.loadPresetCar),
      loadCarAndClose: () => openExample(m.loadPresetCar),
      loadHouse: () => openExample(m.loadPresetHouse),
      loadHouseAndClose: () => openExample(m.loadPresetHouse),
      autoDetectGrid: () => this.autoDetectResizeGrid(),
      importPng: () => d.fileImport.click(),
      importPngAndClose: () => pickFile(d.fileImport),
      importSprite2D: () => d.fileImportSprite2D.click(),
      importSprite2DAndClose: () => pickFile(d.fileImportSprite2D),
      pickAnotherSprite2D: () => d.fileImportSprite2D.click(),
      openSprite2DAction: () => {
        if (m.sourceSprite2D) this.openSprite2DModalWithImage(m.sourceSprite2D);
        else d.fileImportSprite2D.click();
      },
      cycleBgTheme: () => m.cycleBgTheme(),
      exportPng: () => {
        this.downloadHorizontalStrip();
        this.view.toast("Tira PNG exportada para a pasta de downloads.");
      },

      undo: () => this.stepHistory("undo"),
      redo: () => this.stepHistory("redo"),
      copySlice: () => this.view.toast(m.copySlice() ? "Fatia copiada." : "A fatia está vazia."),
      cutSlice: () => {
        if (!m.copySlice()) return this.view.toast("A fatia está vazia.");
        m.clearCurrentSlice();
        this.view.toast("Fatia recortada.");
      },
      pasteSlice: () => {
        if (!m.pasteSlice()) this.view.toast("Copie uma fatia antes de colar.");
      },
      clearSlice: () => {
        if (m.clearCurrentSlice()) this.toastUndo("Fatia limpa.");
      },
      clearAll: () => {
        if (m.clearAll()) this.toastUndo("Volume limpo.");
      },

      addLayer: () => this.addLayer(false),
      duplicateLayer: () => this.addLayer(true),
      deleteLayer: () => {
        const number = m.layerIndex + 1;
        if (m.deleteLayerZ()) this.toastUndo(`Camada ${number} excluída.`);
        else this.view.toast("O projeto precisa de pelo menos uma camada.");
      },
      moveLayerDown: () => m.moveLayerZ(-1),
      moveLayerUp: () => m.moveLayerZ(1),
      rotateCCW: () => this.applyRotate("ccw", scope),
      rotateCW: () => this.applyRotate("cw", scope),
      rotateCurrentCCW: () => this.applyRotate("ccw", "current"),
      rotateCurrentCW: () => this.applyRotate("cw", "current"),
      rotateAllCCW: () => this.applyRotate("ccw", "all"),
      rotateAllCW: () => this.applyRotate("cw", "all"),
      flipH: () => m.flipSlices("h", { scope }),
      flipV: () => m.flipSlices("v", { scope }),
      flipCurrentH: () => m.flipSlices("h"),
      flipCurrentV: () => m.flipSlices("v"),

      prevSlice: () => m.setActiveSlice(m.activeSlice - 1),
      nextSlice: () => m.setActiveSlice(m.activeSlice + 1),
      toggleStripMode: () => {
        m.toggleFlag("stripMode");
        this.view.autoFit2D();
      },
      toggleShapeFill: () => m.toggleFlag("shapeFilled"),
      toggleMirrorX: () => m.toggleFlag("mirrorX"),
      toggleMirrorY: () => m.toggleFlag("mirrorY"),
      toggleOnion: () => m.toggleFlag("onionSkin"),
      toggleGrid: () => m.toggleFlag("showGrid"),
      toggleAutoRotate: () => m.toggleFlag("autoRotate3D"),
      toggleShading: () => m.toggleFlag("shading3D"),
      toggleCubeMode: () => {
        m.toggleFlag("cubeMode3D");
        this.view.autoFit3D(false);
      },
      toggleSliceGuide: () => m.toggleFlag("showSliceGuide3D"),
      toggleSlicePulse: () => m.toggleFlag("pulseSlice3D"),

      zoomIn2D: () => this.view.zoom2DAt(1.25),
      zoomOut2D: () => this.view.zoom2DAt(1 / 1.25),
      rotate3DLeft: () => this.rotate3DStep(-1),
      rotate3DRight: () => this.rotate3DStep(1),
      reset3DCamera: () => this.view.autoFit3D(true),
      reset2DCamera: () => this.view.autoFit2D(),
      fitAll: () => this.view.autoFitCameras(false),
      resetLayout: () => this.resetLayout(),
      addPaletteColor: () => {
        if (!m.addPaletteColor()) this.view.toast("Esta cor já está na paleta.");
      }
    };
    actions[action]?.();
  }

  addLayer(duplicate) {
    if (!this.model.addLayerZ(duplicate)) {
      this.view.toast("O projeto chegou ao limite de camadas para este tamanho.", { error: true });
    }
  }

  /** Gira a câmera 3D para o próximo múltiplo de 45° na direção indicada. */
  rotate3DStep(direction) {
    const step = Math.PI / 4;
    const from = this.rotationTarget ?? this.model.angle3D;
    const index = direction > 0 ? Math.floor(from / step + 1e-6) + 1 : Math.ceil(from / step - 1e-6) - 1;
    if (this.model.autoRotate3D) this.model.toggleFlag("autoRotate3D");
    if (this.view.reducedMotion) this.model.setCamera3D({ angle3D: index * step });
    else this.rotationTarget = index * step;
  }

  /* ==================== EDITOR 2D (DESENHO, ZOOM, PAN) ==================== */

  bindEditor2D() {
    const canvas = this.view.dom.editorCanvas;
    const { model, view } = this;

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    // Impede a rolagem automática do navegador ao usar o botão do meio
    canvas.addEventListener("mousedown", (e) => e.button === 1 && e.preventDefault());

    canvas.addEventListener("pointerdown", (e) => {
      if (this.drawMode2D) return;
      const isPan = this.isSpacePressed || e.button === 1;
      const cell = isPan ? null : view.screenToCell2D(e.clientX, e.clientY);
      if (!isPan && (!cell || (e.button !== 0 && e.button !== 2))) return;

      canvas.setPointerCapture(e.pointerId);
      if (isPan) {
        this.drawMode2D = "pan";
        this.panStart = { x: e.clientX, y: e.clientY, px: model.pan2DX, py: model.pan2DY };
        document.body.classList.add("is-panning");
        return;
      }

      if (cell.slice !== model.activeSlice) model.setActiveSlice(cell.slice);

      if (this.isAltPressed || model.tool === "eyedropper") {
        this.drawMode2D = "pick";
        this.pickColor2D(cell);
        return;
      }
      this.beginDrawing(cell, e);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (this.drawMode2D === "pan") {
        model.pan2DX = this.panStart.px + (e.clientX - this.panStart.x);
        model.pan2DY = this.panStart.py + (e.clientY - this.panStart.y);
        view.autoFit2DActive = false;
        view.invalidate("2d");
        return;
      }

      const cell = view.screenToCell2D(e.clientX, e.clientY);
      this.setHoverCell(cell);

      if (this.drawMode2D === "pick" && cell) this.pickColor2D(cell);
      else if (this.drawMode2D === "shape") this.updateShape(e);
      else if (this.drawMode2D === "paint") this.continueStroke(cell, e);
    });

    canvas.addEventListener("pointerup", () => this.finishDrawing());
    canvas.addEventListener("pointercancel", () => this.finishDrawing());
    canvas.addEventListener("pointerleave", () => this.setHoverCell(null));

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY || e.deltaX;
      if (e.shiftKey) {
        if (!this.drawMode2D) model.setActiveSlice(model.activeSlice + (delta < 0 ? 1 : -1));
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const factor = SpriteStackController.wheelZoom(delta);
      view.zoom2DAt(factor, e.clientX - rect.left - rect.width / 2, e.clientY - rect.top - rect.height / 2);
    }, { passive: false });
  }

  /** Zoom proporcional ao giro: um passo na roda do mouse, contínuo no trackpad. */
  static wheelZoom(delta) {
    return Math.exp(-Math.max(-100, Math.min(100, delta)) * 0.0014);
  }

  setHoverCell(cell) {
    const prev = this.view.hoverCell;
    if (prev?.u === cell?.u && prev?.v === cell?.v && prev?.slice === cell?.slice) return;
    this.view.hoverCell = cell;
    this.view.updateStatusCoords(cell);
    this.view.invalidate("2d", "3d");
  }

  pickColor2D(cell) {
    const picked = SpriteStackModel.uint32ToHex(this.model.getPixel2D(cell.u, cell.v, cell.slice));
    if (picked && picked !== this.model.color) this.model.setColor(picked);
  }

  /** Começa um traço, forma ou preenchimento. O botão direito apaga com qualquer ferramenta. */
  beginDrawing(cell, e) {
    const { model } = this;
    const { tool } = model;
    const erase = e.button === 2 || tool === "eraser";
    this.drawColor = erase ? 0 : SpriteStackModel.hexToUint32(model.color);

    if (tool === "bucket") {
      const changed = e.shiftKey
        ? model.replaceColor(model.getPixel2D(cell.u, cell.v, cell.slice), this.drawColor)
        : model.floodFill2D(cell.u, cell.v, cell.slice, this.drawColor);
      if (changed) model.pushHistory();
      if (changed && e.shiftKey) this.toastUndo(`Cor trocada em ${changed} voxel${changed > 1 ? "s" : ""}.`);
      return;
    }

    if (tool === "line" || tool === "rect" || tool === "ellipse") {
      this.drawMode2D = "shape";
      this.view.shapePreview = { tool, erase, slice: cell.slice, u0: cell.u, v0: cell.v, u1: cell.u, v1: cell.v };
      this.view.invalidate("2d");
      return;
    }

    this.drawMode2D = "paint";
    const last = this.lastPainted;
    const canConnect = e.shiftKey && last && last.axis === model.axis && last.slice === cell.slice;
    this.strokeChanged = canConnect
      ? model.paintLine2D(last.u, last.v, cell.u, cell.v, cell.slice, this.drawColor)
      : model.paintBrush2D(cell.u, cell.v, cell.slice, this.drawColor);
    this.lastCell2D = cell;
  }

  continueStroke(cell, e) {
    const { model, view } = this;
    // No modo lado a lado, entrar em outra fatia continua o traço nela
    if (cell && cell.slice !== this.lastCell2D.slice) {
      model.setActiveSlice(cell.slice);
      this.lastCell2D = cell;
    }
    // Fora da área, segue calculando para o traço sair e voltar pela borda certa
    const next = view.screenToCell2D(e.clientX, e.clientY, this.lastCell2D.slice);
    const { u, v, slice } = this.lastCell2D;
    if (model.paintLine2D(u, v, next.u, next.v, slice, this.drawColor)) this.strokeChanged = true;
    this.lastCell2D = next;
  }

  updateShape(e) {
    const shape = this.view.shapePreview;
    const { u, v } = this.view.screenToCell2D(e.clientX, e.clientY, shape.slice);
    [shape.u1, shape.v1] = e.shiftKey
      ? SpriteStackModel.constrainShape(shape.tool, shape.u0, shape.v0, u, v)
      : [u, v];
    this.view.invalidate("2d");
  }

  finishDrawing() {
    const { model, view } = this;
    const mode = this.drawMode2D;
    if (!mode) return;
    this.drawMode2D = null;

    if (mode === "shape") {
      const { tool, u0, v0, u1, v1, slice } = view.shapePreview;
      view.shapePreview = null;
      if (model.paintShape2D(tool, u0, v0, u1, v1, slice, this.drawColor)) model.pushHistory();
    } else if (mode === "paint") {
      this.lastPainted = { ...this.lastCell2D, axis: model.axis };
      if (this.strokeChanged) model.pushHistory();
    }

    this.strokeChanged = false;
    this.lastCell2D = null;
    document.body.classList.remove("is-panning");
    view.invalidate("2d");
  }

  /** Esc no meio de um traço ou forma descarta o que ainda não foi concluído. */
  cancelDrawing() {
    if (this.drawMode2D === "paint" && this.strokeChanged) this.model.revertToHistory();
    this.view.shapePreview = null;
    this.drawMode2D = null;
    this.strokeChanged = false;
    this.lastCell2D = null;
    document.body.classList.remove("is-panning");
    this.view.invalidate("2d");
  }

  /* ==================== VISUALIZADOR 3D (GIRAR, MOVER, CLICAR) ==================== */

  bindPreview3D() {
    const { previewCanvas: canvas } = this.view.dom;
    const { model, view } = this;
    const CLICK_TOLERANCE = 4;

    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener("mousedown", (e) => e.button === 1 && e.preventDefault());

    const setHovered = (on) => {
      view.isPreviewHovered = on;
      view.updateHint();
    };
    canvas.addEventListener("pointerenter", () => setHovered(true));
    canvas.addEventListener("pointerleave", () => setHovered(false));

    canvas.addEventListener("pointerdown", (e) => {
      if (this.drag3D) return;
      canvas.setPointerCapture(e.pointerId);
      const isPan = this.isSpacePressed || e.button === 1;
      this.drag3D = { x: e.clientX, y: e.clientY, isPan, button: e.button, moved: 0 };
      this.rotationTarget = null;
      document.body.classList.add("is-panning");
    });

    canvas.addEventListener("pointermove", (e) => {
      const drag = this.drag3D;
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      if (drag.moved < CLICK_TOLERANCE) return;
      drag.x = e.clientX;
      drag.y = e.clientY;

      if (drag.isPan) {
        view.autoFit3DActive = false;
        model.setCamera3D({ pan3DX: model.pan3DX + dx, pan3DY: model.pan3DY + dy });
        return;
      }
      if (model.autoRotate3D) model.toggleFlag("autoRotate3D");
      model.setCamera3D({
        angle3D: model.angle3D + dx * 0.012,
        pitch3D: Math.max(0.25, Math.min(1, model.pitch3D + dy * 0.004))
      });
    });

    canvas.addEventListener("pointerup", (e) => {
      const drag = this.drag3D;
      this.endDrag3D();
      if (drag && drag.moved < CLICK_TOLERANCE && drag.button === 0 && !drag.isPan) this.clickVoxel3D(e);
    });
    canvas.addEventListener("pointercancel", () => this.endDrag3D());

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = SpriteStackController.wheelZoom(e.deltaY);
      view.autoFit3DActive = false;
      model.setCamera3D({ zoom3D: Math.max(1, Math.min(48, model.zoom3D * factor)) });
    }, { passive: false });
  }

  endDrag3D() {
    this.drag3D = null;
    document.body.classList.remove("is-panning");
  }

  /** Clique no modelo: abre no editor a fatia daquele voxel, ou pega a cor com Alt / Conta-Gotas. */
  clickVoxel3D(e) {
    const { model } = this;
    if (document.querySelector("dialog[open]")) return;
    const hit = this.view.pickVoxel3D(e.clientX, e.clientY);
    if (!hit) return;
    if (this.isAltPressed || model.tool === "eyedropper") model.setColor(SpriteStackModel.uint32ToHex(hit.color));
    else model.setActiveSlice(model.sliceOfVoxel(hit.x, hit.y, hit.z));
  }

  /* ==================== TIRA DE CAMADAS (ARRASTAR & ROLAR) ==================== */

  bindLayerStrip() {
    const strip = this.view.dom.layerStrip;
    let from = null;

    const dropIndex = (e) => {
      const items = [...strip.children];
      const index = items.findIndex((li) => {
        const r = li.getBoundingClientRect();
        return e.clientX < r.left + r.width / 2;
      });
      return index < 0 ? items.length : index;
    };

    strip.addEventListener("dragstart", (e) => {
      const li = e.target.closest?.("[data-layer-item]");
      if (!li) return;
      from = Number(li.dataset.layerItem);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", `Camada ${from + 1}`);
      li.classList.add("dragging");
    });
    strip.addEventListener("dragover", (e) => {
      if (from === null) return;
      e.preventDefault();
      this.view.showDropMarker(dropIndex(e));
    });
    strip.addEventListener("drop", (e) => {
      if (from === null) return;
      e.preventDefault();
      const target = dropIndex(e);
      const source = from;
      from = null;
      this.view.showDropMarker(null);
      this.model.moveLayerTo(source, target > source ? target - 1 : target);
    });
    strip.addEventListener("dragend", () => {
      from = null;
      this.view.showDropMarker(null);
      strip.querySelector(".dragging")?.classList.remove("dragging");
    });

    strip.addEventListener("wheel", (e) => {
      if (e.deltaX || strip.scrollWidth <= strip.clientWidth) return;
      e.preventDefault();
      strip.scrollLeft += e.deltaY;
    }, { passive: false });
  }

  /* ==================== SOLTAR ARQUIVOS NA JANELA ==================== */

  bindFileDrop() {
    const overlay = this.view.dom.dropOverlay;
    const hasFiles = (e) => e.dataTransfer?.types.includes("Files");
    const canDrop = () => !document.querySelector("dialog[open]") || this.view.dom.modalNew.open;
    const zoneOf = (e) => e.target.closest?.("[data-drop]");
    const hide = () => {
      this.fileDragDepth = 0;
      overlay.hidden = true;
    };

    window.addEventListener("dragenter", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (!canDrop()) return;
      this.fileDragDepth++;
      this.view.dom.modalNew.close();
      overlay.hidden = false;
    });
    window.addEventListener("dragleave", (e) => {
      if (hasFiles(e) && --this.fileDragDepth <= 0) hide();
    });
    window.addEventListener("dragover", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      const zone = zoneOf(e);
      overlay.querySelectorAll("[data-drop]").forEach((el) => el.classList.toggle("over", el === zone));
    });
    window.addEventListener("drop", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      const wasOpen = !overlay.hidden;
      const zone = zoneOf(e);
      hide();
      const file = e.dataTransfer.files[0];
      if (!wasOpen || !file) return;

      if (/\.json$/i.test(file.name)) this.openProjectFile(file);
      else if (!file.type.startsWith("image/")) {
        this.view.toast("Solte uma imagem ou um projeto .stack.json.", { error: true });
      } else if (zone?.dataset.drop === "sprite") this.importSpriteFile(file);
      else if (zone) this.importSheetFile(file);
    });
  }

  /* ==================== REDIMENSIONAMENTO DOS PAINÉIS ==================== */

  applyLayout() {
    const root = document.documentElement.style;
    Object.entries(SpriteStackController.PANELS).forEach(([type, { prop, unit = "px" }]) => {
      const value = Number(this.model.layout[type]);
      if (value) root.setProperty(prop, `${value}${unit}`);
      else root.removeProperty(prop);
    });
  }

  setPanelSize(type, value) {
    const { min, max } = SpriteStackController.PANELS[type];
    const ws = this.view.dom.workspace.getBoundingClientRect();
    const available = { right: ws.width - 380, bottom: ws.height - 220 }[type] ?? max;
    this.model.layout[type] = Math.round(Math.max(min, Math.min(max, available, value)));
    this.applyLayout();
  }

  getPanelSize(type) {
    const { prop } = SpriteStackController.PANELS[type];
    return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(prop));
  }

  bindResizers() {
    document.querySelectorAll("hr.resizer").forEach((resizer) => {
      const type = resizer.dataset.resize;

      resizer.addEventListener("dblclick", () => {
        delete this.model.layout[type];
        this.applyLayout();
        this.model.savePrefs();
      });

      resizer.addEventListener("keydown", (e) => {
        const isHorizontal = type === "left" || type === "right";
        const keys = isHorizontal ? ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
        const dir = keys.indexOf(e.key);
        if (dir < 0) return;
        e.preventDefault();
        e.stopPropagation();
        // Os painéis da direita e de baixo crescem no sentido contrário ao do divisor
        const sign = (dir ? 1 : -1) * (type === "right" || type === "bottom" ? -1 : 1);
        this.setPanelSize(type, this.getPanelSize(type) + sign * (type === "inspector" ? 3 : 16));
        this.model.savePrefs();
      });

      resizer.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        resizer.setPointerCapture(e.pointerId);
        resizer.classList.add("dragging");
        const ws = this.view.dom.workspace.getBoundingClientRect();
        const insp = this.view.dom.inspector.getBoundingClientRect();

        const onMove = (ev) => {
          const size = {
            left: () => ev.clientX - ws.left,
            right: () => ws.right - ev.clientX,
            bottom: () => ws.bottom - ev.clientY,
            inspector: () => ((ev.clientY - insp.top) / insp.height) * 100
          }[type]();
          this.setPanelSize(type, size);
        };
        const onUp = () => {
          resizer.classList.remove("dragging");
          resizer.removeEventListener("pointermove", onMove);
          resizer.removeEventListener("pointerup", onUp);
          resizer.removeEventListener("pointercancel", onUp);
          this.model.savePrefs();
        };

        resizer.addEventListener("pointermove", onMove);
        resizer.addEventListener("pointerup", onUp);
        resizer.addEventListener("pointercancel", onUp);
      });
    });
  }

  resetLayout() {
    this.model.layout = {};
    this.applyLayout();
    this.model.savePrefs();
  }

  /* ==================== TECLADO & ATALHOS CUSTOMIZÁVEIS ==================== */

  static FIXED_SHORTCUTS = {
    "ctrl+n": "openNewModal",
    "ctrl+o": "openProject",
    "ctrl+s": "saveProject",
    "ctrl+e": "exportPng",
    "ctrl+shift+e": "openExportModal",
    "ctrl+r": "openResizeModal",
    "ctrl+c": "copySlice",
    "ctrl+x": "cutSlice",
    "ctrl+v": "pasteSlice",
    "delete": "clearSlice",
    "?": "openShortcuts"
  };

  static ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  formatKeyCombo(e) {
    const key = e.key.toLowerCase();
    if (["control", "shift", "alt", "altgraph", "meta", "dead"].includes(key)) return null;
    const parts = [];
    const isLetter = /^[a-z]$/.test(key);
    if (e.ctrlKey || e.metaKey) parts.push("ctrl");
    // Em símbolos (ex.: "?") o Shift já faz parte do caractere
    if (e.shiftKey && (key.length > 1 || isLetter || e.ctrlKey || e.metaKey)) parts.push("shift");
    if (e.altKey) parts.push("alt");
    parts.push(key);
    return parts.join("+");
  }

  bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      if (this.recordingShortcutAction) {
        this.recordShortcut(e);
        return;
      }

      const openDialog = document.querySelector("dialog[open]");
      if (openDialog) {
        // Diálogos com prévia ao vivo não são modais, então o Esc precisa ser tratado aqui
        if (e.key === "Escape" && !openDialog.matches(":modal")) openDialog.close();
        return;
      }

      const active = document.activeElement;
      if (active?.matches("input:not([type=range]):not([type=checkbox]):not([type=color]), textarea, select")) return;
      const isKeyboardFocus = Boolean(active?.matches("button:focus-visible, input:focus-visible, a:focus-visible"));

      if (e.key === "Escape" && this.drawMode2D) {
        this.cancelDrawing();
        return;
      }

      if (e.code === "Space") {
        if (isKeyboardFocus) return;
        e.preventDefault();
        this.isSpacePressed = true;
        document.body.classList.add("space-panning");
        return;
      }

      if (e.key === "Alt") {
        e.preventDefault();
        if (!this.isAltPressed) this.setAltPressed(true);
        return;
      }

      const arrow = SpriteStackController.ARROWS[e.key];
      if (arrow && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (active?.matches("input") || this.menuOpen || this.drawMode2D) return;
        e.preventDefault();
        this.model.shiftSlice(...arrow);
        return;
      }

      const combo = this.formatKeyCombo(e);
      if (!combo) return;

      const custom = Object.keys(this.model.shortcuts).find((action) => this.model.shortcuts[action] === combo);
      const fixed = SpriteStackController.FIXED_SHORTCUTS[combo];
      const redoFallback = combo === "ctrl+y" || combo === "ctrl+shift+z";
      if (!custom && !fixed && !redoFallback) return;

      // Mudar o projeto no meio de um traço deixaria o histórico inconsistente
      e.preventDefault();
      if (this.drawMode2D) return;
      if (custom) this.executeShortcutAction(custom);
      else this.runAction(fixed || "redo");
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "Space") {
        this.isSpacePressed = false;
        document.body.classList.remove("space-panning");
      }
      if (e.key === "Alt") this.setAltPressed(false);
    });

    window.addEventListener("blur", () => {
      this.isSpacePressed = false;
      document.body.classList.remove("space-panning");
      this.setAltPressed(false);
    });
  }

  setAltPressed(pressed) {
    this.isAltPressed = pressed;
    document.body.classList.toggle("alt-eyedropper", pressed);
    this.view.invalidate("ui");
  }

  recordShortcut(e) {
    e.preventDefault();
    e.stopPropagation();
    const action = this.recordingShortcutAction;
    if (e.key === "Escape") {
      this.recordingShortcutAction = null;
      this.view.renderShortcutsTable();
      return;
    }
    const combo = e.key === "Backspace" ? "" : this.formatKeyCombo(e);
    if (combo === null) return;
    if (SpriteStackController.FIXED_SHORTCUTS[combo] || SpriteStackController.ARROWS[e.key] || e.code === "Space") {
      this.view.toast("Esta tecla é fixa do programa. Escolha outra.", { error: true });
      return;
    }
    this.recordingShortcutAction = null;
    if (!combo) {
      this.model.shortcuts[action] = "";
      this.model.saveShortcuts();
      this.model.emit("shortcutsChanged");
      return;
    }
    const replaced = this.model.setShortcut(action, combo);
    if (replaced) this.view.toast(`"${SpriteStackModel.SHORTCUT_LABELS[replaced]}" ficou sem atalho.`);
  }

  executeShortcutAction(action) {
    const { model } = this;
    if (SpriteStackView.TOOL_NAMES[action]) {
      model.setTool(action);
      return;
    }
    const axes = { axisTop: "top", axisFront: "front", axisBack: "back", axisLeft: "left", axisRight: "right" };
    if (axes[action]) {
      model.setAxis(axes[action]);
      if (this.view.autoFit2DActive) this.view.autoFit2D();
      return;
    }
    if (action === "brushDown") model.setBrushSize(model.brushSize - 1);
    else if (action === "brushUp") model.setBrushSize(model.brushSize + 1);
    else {
      const aliases = {
        stripMode: "toggleStripMode",
        onionSkin: "toggleOnion",
        mirrorX: "toggleMirrorX",
        mirrorY: "toggleMirrorY",
        autoRotate: "toggleAutoRotate",
        fitView: "fitAll"
      };
      this.runAction(aliases[action] || action);
    }
  }

  /* ==================== LOOP DE ANIMAÇÃO 3D ==================== */

  startAnimationLoop() {
    let lastPulse = 0;
    let lastTick = performance.now();
    const tick = (now) => {
      const { model, view } = this;
      const elapsed = Math.min(100, now - lastTick);
      lastTick = now;

      if (this.rotationTarget !== null) {
        const remaining = this.rotationTarget - model.angle3D;
        const isDone = Math.abs(remaining) < 0.004;
        model.angle3D = isDone ? this.rotationTarget : model.angle3D + remaining * (1 - Math.exp(-elapsed / 70));
        if (isDone) this.rotationTarget = null;
        view.invalidate("3d");
      } else if (model.autoRotate3D && !this.drag3D) {
        // Velocidade por tempo, igual em telas de 60 Hz e 144 Hz
        model.angle3D += elapsed * 0.0009;
        view.invalidate("3d");
      } else if (model.pulseSlice3D && !view.reducedMotion && now - lastPulse >= 33) {
        lastPulse = now;
        view.invalidate("3d");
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

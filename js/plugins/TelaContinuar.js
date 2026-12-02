/*:
 * @target MZ
 * @plugindesc Abaixa a janela de saves, deixa o contêiner maior transparente e estiliza os slots com cornerRadius 14 e destaque roxo.
 * @author Deyvison
 *
 * @param offsetTopo
 * @text Deslocamento do Topo (px)
 * @type number
 * @min 0
 * @max 300
 * @default 56
 * @desc Quantidade de pixels para abaixar a caixa de saves abaixo da área do botão Voltar.
 *
 * @param transparentContainer
 * @text Fundo do Contêiner Transparente?
 * @type boolean
 * @on Sim (Apenas os cards visíveis)
 * @off Não (Manter fundo da janela)
 * @default true
 * @desc Se Sim, oculta completamente o fundo e a borda do contêiner maior, exibindo apenas os cards arredondados.
 *
 * @param cornerRadius
 * @text Arredondamento dos Slots (px)
 * @type number
 * @min 0
 * @max 50
 * @default 14
 * @desc Raio dos cantos arredondados de cada slot individual de save (padrão: 14).
 *
 * @param rowSpacing
 * @text Espaçamento Vertical entre Slots (px)
 * @type number
 * @min 0
 * @max 40
 * @default 8
 * @desc Distância vertical entre um slot de save e outro.
 *
 * @param hideHelpWindow
 * @text Ocultar Janela de Ajuda?
 * @type boolean
 * @on Sim (Ocultar)
 * @off Não (Manter abaixo do botão Voltar)
 * @default true
 * @desc Se Sim, oculta a caixa "Qual arquivo carregar?" no topo e usa o espaço livre.
 *
 * @param applyToSave
 * @text Aplicar também na tela de Salvar?
 * @type boolean
 * @on Sim (Continuar e Salvar)
 * @off Não (Apenas Continuar)
 * @default true
 * @desc Se Sim, aplica o mesmo layout e estilo tanto em Continuar (Scene_Load) quanto em Salvar (Scene_Save).
 *
 * @help CustomLoadOffset.js
 *
 * Este plugin modifica o layout e o visual da Scene_Load (e opcionalmente Scene_Save):
 * 1. Posiciona o botão Voltar no canto superior direito (y = 4, marginRight = 32).
 * 2. Abaixa a janela da lista de saves pelo valor de OFFSET_TOPO (padrão 56px).
 * 3. Deixa o contêiner maior transparente (opacity = 0, backOpacity = 0),
 *    exibindo apenas os cards arredondados (cornerRadius = 14) com destaque roxo.
 */

(() => {
    "use strict";

    const pluginName = "CustomLoadOffset";
    const parameters = PluginManager.parameters(pluginName);

    const OFFSET_TOPO           = parameters["offsetTopo"] !== undefined ? Number(parameters["offsetTopo"]) : 56;
    const TRANSPARENT_CONTAINER = String(parameters["transparentContainer"] || "true") === "true";
    const SLOT_CORNER_RADIUS    = parameters["cornerRadius"] !== undefined ? Number(parameters["cornerRadius"]) : 14;
    const SLOT_ROW_SPACING      = parameters["rowSpacing"] !== undefined ? Number(parameters["rowSpacing"]) : 8;
    const HIDE_HELP_WINDOW      = String(parameters["hideHelpWindow"] || "true") === "true";
    const APPLY_TO_SAVE         = String(parameters["applyToSave"] || "true") === "true";

    function shouldApplyScene(scene) {
        return APPLY_TO_SAVE || (scene instanceof Scene_Load);
    }

    function shouldApplyWindow() {
        const scene = SceneManager._scene;
        return scene && shouldApplyScene(scene);
    }

    // =========================================================================
    // 1. Janela de Ajuda e Posicionamento da Lista de Saves
    // =========================================================================
    const _Scene_File_createHelpWindow = Scene_File.prototype.createHelpWindow;
    Scene_File.prototype.createHelpWindow = function() {
        _Scene_File_createHelpWindow.call(this);
        if (shouldApplyScene(this) && HIDE_HELP_WINDOW && this._helpWindow) {
            this._helpWindow.hide();
        }
    };

    const _Scene_File_helpWindowRect = Scene_File.prototype.helpWindowRect;
    Scene_File.prototype.helpWindowRect = function() {
        const rect = _Scene_File_helpWindowRect.call(this);
        if (shouldApplyScene(this) && !HIDE_HELP_WINDOW) {
            rect.y += OFFSET_TOPO;
        }
        return rect;
    };

    const _Scene_File_listWindowRect = Scene_File.prototype.listWindowRect;
    Scene_File.prototype.listWindowRect = function() {
        if (!shouldApplyScene(this)) {
            return _Scene_File_listWindowRect.call(this);
        }

        const wx = 0;
        const ww = Graphics.boxWidth;

        if (HIDE_HELP_WINDOW) {
            const wy = this.mainAreaTop() + OFFSET_TOPO;
            const wh = this.mainAreaHeight() - OFFSET_TOPO;
            return new Rectangle(wx, wy, ww, wh);
        } else {
            const wy = this.mainAreaTop() + this._helpWindow.height + OFFSET_TOPO;
            const wh = this.mainAreaHeight() - this._helpWindow.height - OFFSET_TOPO;
            return new Rectangle(wx, wy, ww, wh);
        }
    };

    // =========================================================================
    // 2. Botão Voltar no Canto Superior Direito
    // =========================================================================
    const _Scene_File_createButtons = Scene_File.prototype.createButtons;
    Scene_File.prototype.createButtons = function() {
        _Scene_File_createButtons.call(this);
        if (shouldApplyScene(this)) {
            this.positionFileCancelButtonTop();
        }
    };

    Scene_File.prototype.positionFileCancelButtonTop = function() {
        if (!this._cancelButton) return;

        const marginRight = 32;
        const btnWidth = this._cancelButton.width || 96;

        this._cancelButton.x = Graphics.boxWidth - btnWidth - marginRight;
        this._cancelButton.y = 4;

        if (this._windowLayer) {
            this._windowLayer.removeChild(this._cancelButton);
            this._windowLayer.addChild(this._cancelButton);
        }
    };

    // =========================================================================
    // 3. Deixa o Contêiner Maior Transparente
    // =========================================================================
    const _Window_SavefileList_initialize = Window_SavefileList.prototype.initialize;
    Window_SavefileList.prototype.initialize = function(rect) {
        _Window_SavefileList_initialize.call(this, rect);
        if (shouldApplyWindow() && TRANSPARENT_CONTAINER) {
            this.opacity = 0;
            this.backOpacity = 0;
            this.frameVisible = false;
        }
    };

    // =========================================================================
    // 4. Helper para Desenho de Retângulo Arredondado dos Slots
    // =========================================================================
    function drawRoundedSlotOnBitmap(bitmap, x, y, width, height, radius, bgColor, strokeColor, lineWidth) {
        const ctx = bitmap.context;
        const r = Math.min(radius, width / 2, height / 2);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + width, y, x + width, y + height, r);
        ctx.arcTo(x + width, y + height, x, y + height, r);
        ctx.arcTo(x, y + height, x, y, r);
        ctx.arcTo(x, y, x + width, y, r);
        ctx.closePath();

        ctx.fillStyle = bgColor;
        ctx.fill();

        if (strokeColor && lineWidth > 0) {
            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = strokeColor;
            ctx.stroke();
        }

        ctx.restore();
        bitmap._baseTexture.update();
    }

    // =========================================================================
    // 5. Estilização dos Slots (cornerRadius 14 + Roxo + Borda Branca)
    // =========================================================================
    const _Window_SavefileList_rowSpacing = Window_SavefileList.prototype.rowSpacing;
    Window_SavefileList.prototype.rowSpacing = function() {
        if (shouldApplyWindow()) {
            return SLOT_ROW_SPACING;
        }
        return _Window_SavefileList_rowSpacing.call(this);
    };

    const _Window_SavefileList_drawItemBackground = Window_SavefileList.prototype.drawItemBackground;
    Window_SavefileList.prototype.drawItemBackground = function(index) {
        if (!shouldApplyWindow()) {
            _Window_SavefileList_drawItemBackground.call(this, index);
            return;
        }

        const rect = this.itemRect(index);
        const isSelected = index === this.index();
        const savefileId = this.indexToSavefileId(index);
        const isEnabled = this.isEnabled(savefileId);

        let bgColor = "rgba(18, 22, 33, 0.85)";
        let borderColor = "rgba(255, 255, 255, 0.35)";
        let lineWidth = 2;

        if (!isEnabled && !isSelected) {
            bgColor = "rgba(18, 22, 33, 0.55)";
            borderColor = "rgba(255, 255, 255, 0.18)";
        } else if (isSelected) {
            bgColor = "rgba(105, 45, 160, 0.95)";
            borderColor = "rgba(255, 255, 255, 1)";
            lineWidth = 3;
        }

        drawRoundedSlotOnBitmap(
            this.contentsBack,
            rect.x + 2,
            rect.y + 2,
            rect.width - 4,
            rect.height - 4,
            SLOT_CORNER_RADIUS,
            bgColor,
            borderColor,
            lineWidth
        );
    };

    const _Window_SavefileList_select = Window_SavefileList.prototype.select;
    Window_SavefileList.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_SavefileList_select.call(this, index);
        if (shouldApplyWindow() && prevIndex !== index && this.contentsBack) {
            this.redrawItem(prevIndex);
            this.redrawItem(index);
        }
    };

    // Máscara PIXI para manter o cursor de seleção arredondado sem pontas quadradas
    Window_SavefileList.prototype.syncRoundedCursorMask = function() {
        if (!shouldApplyWindow() || !this._cursorSprite) return;

        const w = this._cursorRect.width;
        const h = this._cursorRect.height;
        if (w <= 0 || h <= 0) return;

        if (!this._roundedCursorMask) {
            this._roundedCursorMask = new PIXI.Graphics();
            this._cursorSprite.addChild(this._roundedCursorMask);
            this._cursorSprite.mask = this._roundedCursorMask;
        }

        if (this._lastRoundedMaskW !== w || this._lastRoundedMaskH !== h) {
            this._lastRoundedMaskW = w;
            this._lastRoundedMaskH = h;
            this._roundedCursorMask.clear();
            this._roundedCursorMask.beginFill(0xffffff);
            this._roundedCursorMask.drawRoundedRect(0, 0, w, h, SLOT_CORNER_RADIUS);
            this._roundedCursorMask.endFill();
        }
    };

    const _Window_SavefileList_refreshCursor = Window_SavefileList.prototype._refreshCursor;
    Window_SavefileList.prototype._refreshCursor = function() {
        _Window_SavefileList_refreshCursor.call(this);
        this.syncRoundedCursorMask();
    };

    const _Window_SavefileList_updateCursor = Window_SavefileList.prototype._updateCursor;
    Window_SavefileList.prototype._updateCursor = function() {
        _Window_SavefileList_updateCursor.call(this);
        this.syncRoundedCursorMask();
    };
})();
/*:
 * @target MZ
 * @plugindesc Estiliza a tela de Opções (Scene_Options) com contêiner transparente, cards com cornerRadius 14, destaque roxo e botão Voltar no topo.
 * @author Deyvison
 *
 * @param offsetTopo
 * @text Deslocamento do Topo (px)
 * @type number
 * @min 0
 * @max 300
 * @default 56
 * @desc Quantidade de pixels para abaixar a lista de opções abaixo do botão Voltar.
 *
 * @param windowWidth
 * @text Largura da Lista de Opções (px)
 * @type number
 * @min 300
 * @max 1920
 * @default 820
 * @desc Largura centralizada dos cards de opções na tela (0 = largura total da tela).
 *
 * @param itemHeight
 * @text Altura de Cada Card (px)
 * @type number
 * @min 36
 * @max 160
 * @default 64
 * @desc Altura em pixels de cada linha/card de opção.
 *
 * @param cornerRadius
 * @text Arredondamento dos Cards (px)
 * @type number
 * @min 0
 * @max 50
 * @default 14
 * @desc Raio dos cantos arredondados de cada card de opção (padrão: 14).
 *
 * @param rowSpacing
 * @text Espaçamento Vertical entre Cards (px)
 * @type number
 * @min 0
 * @max 40
 * @default 8
 * @desc Distância vertical em pixels entre um card de opção e outro.
 *
 * @param transparentContainer
 * @text Fundo do Contêiner Transparente?
 * @type boolean
 * @on Sim (Apenas os cards visíveis)
 * @off Não (Manter fundo da janela)
 * @default true
 * @desc Se Sim, oculta o fundo e a moldura da janela maior, exibindo apenas os cards arredondados.
 *
 * @help CustomOptionsUI.js
 *
 * Este plugin modifica o layout e o visual da Scene_Options (Window_Options):
 * 1. Posiciona o botão Voltar no canto superior direito (y = 4, marginRight = 32).
 * 2. Centraliza e abaixa a janela de opções pelo valor de OFFSET_TOPO (padrão 56px).
 * 3. Deixa o contêiner maior transparente (opacity = 0, backOpacity = 0).
 * 4. Desenha cada opção como um card arredondado (cornerRadius = 14) com
 *    destaque roxo (rgba(105, 45, 160, 0.95)) e borda branca quando selecionado.
 */

(() => {
    "use strict";

    const pluginName = "CustomOptionsUI";
    const parameters = PluginManager.parameters(pluginName);

    const OFFSET_TOPO           = parameters["offsetTopo"] !== undefined ? Number(parameters["offsetTopo"]) : 56;
    const OPTIONS_WIDTH         = parameters["windowWidth"] !== undefined ? Number(parameters["windowWidth"]) : 820;
    const ITEM_BOX_HEIGHT       = parameters["itemHeight"] !== undefined ? Number(parameters["itemHeight"]) : 64;
    const SLOT_CORNER_RADIUS    = parameters["cornerRadius"] !== undefined ? Number(parameters["cornerRadius"]) : 14;
    const SLOT_ROW_SPACING      = parameters["rowSpacing"] !== undefined ? Number(parameters["rowSpacing"]) : 8;
    const TRANSPARENT_CONTAINER = String(parameters["transparentContainer"] || "true") === "true";

    function isOptionsScene() {
        return SceneManager._scene instanceof Scene_Options;
    }

    // =========================================================================
    // 1. Posicionamento da Janela de Opções (Centralizada e Abaixo do Botão Voltar)
    // =========================================================================
    const _Scene_Options_optionsWindowRect = Scene_Options.prototype.optionsWindowRect;
    Scene_Options.prototype.optionsWindowRect = function() {
        const defaultRect = _Scene_Options_optionsWindowRect.call(this);
        const ww = OPTIONS_WIDTH > 0 ? Math.min(OPTIONS_WIDTH, Graphics.boxWidth - 48) : Graphics.boxWidth;
        const wx = Math.floor((Graphics.boxWidth - ww) / 2);

        const maxCommands = this.maxCommands();
        const neededHeight = maxCommands * (ITEM_BOX_HEIGHT + SLOT_ROW_SPACING) + 24;
        const maxAvailableHeight = this.mainAreaHeight() - OFFSET_TOPO - 16;
        const wh = Math.min(Math.max(defaultRect.height, neededHeight), maxAvailableHeight);

        const wy = this.mainAreaTop() + OFFSET_TOPO + Math.max(0, Math.floor((maxAvailableHeight - wh) / 2));
        return new Rectangle(wx, wy, ww, wh);
    };

    // =========================================================================
    // 2. Botão Voltar no Canto Superior Direito
    // =========================================================================
    const _Scene_Options_createButtons = Scene_Options.prototype.createButtons;
    Scene_Options.prototype.createButtons = function() {
        _Scene_Options_createButtons.call(this);
        this.positionOptionsCancelButtonTop();
    };

    Scene_Options.prototype.positionOptionsCancelButtonTop = function() {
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
    const _Window_Options_initialize = Window_Options.prototype.initialize;
    Window_Options.prototype.initialize = function(rect) {
        _Window_Options_initialize.call(this, rect);
        if (isOptionsScene() && TRANSPARENT_CONTAINER) {
            this.opacity = 0;
            this.backOpacity = 0;
            this.frameVisible = false;
        }
    };

    // =========================================================================
    // 4. Helper para Desenho de Retângulo Arredondado
    // =========================================================================
    function drawRoundedOptionOnBitmap(bitmap, x, y, width, height, radius, bgColor, strokeColor, lineWidth) {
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
    // 5. Altura, Espaçamento e Estilização dos Cards (cornerRadius 14 + Roxo)
    // =========================================================================
    const _Window_Options_itemHeight = Window_Options.prototype.itemHeight;
    Window_Options.prototype.itemHeight = function() {
        if (isOptionsScene()) {
            return ITEM_BOX_HEIGHT;
        }
        return _Window_Options_itemHeight.call(this);
    };

    const _Window_Options_rowSpacing = Window_Options.prototype.rowSpacing;
    Window_Options.prototype.rowSpacing = function() {
        if (isOptionsScene()) {
            return SLOT_ROW_SPACING;
        }
        return _Window_Options_rowSpacing.call(this);
    };

    const _Window_Options_drawItemBackground = Window_Options.prototype.drawItemBackground;
    Window_Options.prototype.drawItemBackground = function(index) {
        if (!isOptionsScene()) {
            _Window_Options_drawItemBackground.call(this, index);
            return;
        }

        const rect = this.itemRect(index);
        const isSelected = index === this.index();
        const isEnabled = this.isCommandEnabled(index);

        let bgColor = "rgba(18, 22, 33, 0.85)";
        let borderColor = "rgba(255, 255, 255, 0.35)";
        let lineWidth = 2;

        if (!isEnabled && !isSelected) {
            bgColor = "rgba(18, 22, 33, 0.55)";
            borderColor = "rgba(255, 255, 255, 0.18)";
        } else if (isSelected) {
            bgColor = "rgba(105, 45, 160, 0.95)";      // Roxo em destaque
            borderColor = "rgba(255, 255, 255, 1)";    // Borda branca
            lineWidth = 3;
        }

        drawRoundedOptionOnBitmap(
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

    // Adiciona um pequeno respiro interno nas laterais do texto de cada opção
    const _Window_Options_drawItem = Window_Options.prototype.drawItem;
    Window_Options.prototype.drawItem = function(index) {
        if (!isOptionsScene()) {
            _Window_Options_drawItem.call(this, index);
            return;
        }

        const title = this.commandName(index);
        const status = this.statusText(index);
        const rect = this.itemLineRect(index);
        const statusWidth = this.statusWidth();
        const titleWidth = rect.width - statusWidth;
        const innerPadding = 14;

        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));
        this.drawText(title, rect.x + innerPadding, rect.y, titleWidth - innerPadding, "left");
        this.drawText(status, rect.x + titleWidth, rect.y, statusWidth - innerPadding, "right");
    };

    // Redesenha o card anterior e o atual ao navegar com teclado ou mouse
    const _Window_Options_select = Window_Options.prototype.select;
    Window_Options.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_Options_select.call(this, index);
        if (isOptionsScene() && prevIndex !== index && this.contentsBack) {
            this.redrawItem(prevIndex);
            this.redrawItem(index);
        }
    };

    // Máscara PIXI para manter o cursor de seleção arredondado sem pontas quadradas
    Window_Options.prototype.syncRoundedCursorMask = function() {
        if (!isOptionsScene() || !this._cursorSprite) return;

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

    const _Window_Options_refreshCursor = Window_Options.prototype._refreshCursor;
    Window_Options.prototype._refreshCursor = function() {
        _Window_Options_refreshCursor.call(this);
        this.syncRoundedCursorMask();
    };

    const _Window_Options_updateCursor = Window_Options.prototype._updateCursor;
    Window_Options.prototype._updateCursor = function() {
        _Window_Options_updateCursor.call(this);
        this.syncRoundedCursorMask();
    };
})();
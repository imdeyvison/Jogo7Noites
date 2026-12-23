/*:
 * @target MZ
 * @plugindesc Personaliza EXCLUSIVAMENTE a tela de Fim de Jogo (Para o Início / Cancelar) com o mesmo padrão estético do UIdoMenu (cornerRadius 14, contêiner transparente e destaque roxo).
 * @author Deyvison
 *
 * @param --- BOTÕES E BORDAS ARREDONDADAS ---
 * @default
 *
 * @param windowWidth
 * @text Largura da Janela/Botões (px)
 * @desc Largura em pixels da janela de Fim de Jogo e dos botões (padrão: 420).
 * @type number
 * @min 240
 * @max 900
 * @default 420
 *
 * @param commandFontSize
 * @text Tamanho da Fonte dos Botões
 * @desc Tamanho da fonte dos botões "Para o Início" e "Cancelar" (Padrão UIdoMenu: 34).
 * @type number
 * @min 14
 * @max 72
 * @default 34
 *
* @param commandItemHeight
 * @text Altura de Cada Botão
 * @desc Altura em pixels de cada botão (padrão ampliado: 130).
 * @type number
 * @min 36
 * @max 200
 * @default 110
 *
 * @param commandSpacing
 * @text Espaçamento Entre Botões
 * @desc Espaço vertical em pixels entre um botão e outro (Padrão UIdoMenu: 12).
 * @type number
 * @min 0
 * @max 60
 * @default 12
 *
 * @param commandCornerRadius
 * @text Arredondamento das Bordas (px)
 * @desc Raio em pixels para arredondar os cantos dos botões (Padrão UIdoMenu: 14).
 * @type number
 * @min 0
 * @max 60
 * @default 14
 *
 * @param transparentContainer
 * @text Contêiner Transparente?
 * @desc Se Sim, oculta o fundo e a moldura externa da janela, exibindo apenas os cards arredondados.
 * @type boolean
 * @on Sim (Apenas os cards)
 * @off Não (Manter fundo da janela)
 * @default true
 *
 * @help
 * ============================================================================
 * UI Exclusiva da Tela de Fim de Jogo (Scene_GameEnd) - 1080p / 1600x1000
 * ============================================================================
 * Todas as regras deste plugin atuam exclusivamente na Scene_GameEnd e na
 * Window_GameEnd, garantindo zero impacto em outras telas do jogo.
 */

(() => {
    "use strict";

    const pluginName = document.currentScript.src.match(/([^\/]+)\.js$/)[1];
    const parameters = PluginManager.parameters(pluginName);

    const windowWidth          = Number(parameters["windowWidth"] || 420);
    const commandFontSize      = Number(parameters["commandFontSize"] || 34);
    const commandItemHeight    = Number(parameters["commandItemHeight"] || 130);
    const commandSpacing       = Number(parameters["commandSpacing"] || 12);
    const commandCornerRadius  = Number(parameters["commandCornerRadius"] !== undefined ? parameters["commandCornerRadius"] : 14);
    const transparentContainer = String(parameters["transparentContainer"] || "true") === "true";
    
    // Trava de segurança: ativo SOMENTE na Scene_GameEnd
    const isInGameEnd = () => SceneManager._scene instanceof Scene_GameEnd;

    // ========================================================================
    // Helpers de Desenho Arredondado (idênticos ao UIdoMenu)
    // ========================================================================

    const traceRoundedRect = (ctx, x, y, rw, rh, radius) => {
        const rad = Math.max(0, Math.min(radius, Math.floor(rw / 2), Math.floor(rh / 2)));
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
        ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
        ctx.arcTo(x, y + rh, x, y, rad);
        ctx.arcTo(x, y, x + rw, y, rad);
        ctx.closePath();
    };

    const drawRoundedItemBg = (win, index) => {
        const rect = win.itemRect(index);
        const isSelected = win.active && index === win.index();

        const x = rect.x + 2;
        const y = rect.y + 2;
        const w = Math.max(1, rect.width - 4);
        const h = Math.max(1, rect.height - 4);

        const ctx = win.contentsBack.context;
        ctx.save();

        if (isSelected) {
            ctx.fillStyle = "rgba(105, 45, 160, 0.95)";
        } else {
            const c1 = ColorManager.itemBackColor1();
            const c2 = ColorManager.itemBackColor2();
            const grad = ctx.createLinearGradient(x, y, x, y + h);
            grad.addColorStop(0, c1);
            grad.addColorStop(1, c2);
            ctx.fillStyle = grad;
        }

        traceRoundedRect(ctx, x, y, w, h, commandCornerRadius);
        ctx.fill();

        ctx.lineWidth = isSelected ? 3 : 1.5;
        ctx.strokeStyle = isSelected ? "rgba(255, 255, 255, 1)" : "rgba(255, 255, 255, 0.25)";
        ctx.stroke();

        ctx.restore();
        win.contentsBack._baseTexture.update();
    };

    const syncRoundedCursorMask = (win) => {
        if (!win || !win._cursorSprite) return;

        const w = win._cursorRect.width;
        const h = win._cursorRect.height;
        if (w <= 0 || h <= 0) return;

        if (!win._roundedCursorMask) {
            win._roundedCursorMask = new PIXI.Graphics();
            win._cursorSprite.addChild(win._roundedCursorMask);
            win._cursorSprite.mask = win._roundedCursorMask;
        }

        if (win._lastRoundedMaskW !== w || win._lastRoundedMaskH !== h) {
            win._lastRoundedMaskW = w;
            win._lastRoundedMaskH = h;
            win._roundedCursorMask.clear();
            win._roundedCursorMask.beginFill(0xffffff);
            win._roundedCursorMask.drawRoundedRect(0, 0, w, h, commandCornerRadius);
            win._roundedCursorMask.endFill();
        }
    };

    // ========================================================================
    // 1. Centralização e Contêiner Transparente na Scene_GameEnd
    // ========================================================================

    Scene_GameEnd.prototype.commandWindowRect = function() {
        const ww = windowWidth;
        const numItems = 2;
        const padding = $gameSystem.windowPadding ? $gameSystem.windowPadding() : 12;
        const wh = (commandItemHeight * numItems) + (commandSpacing * (numItems - 1)) + (padding * 2) + 8;
        const wx = Math.floor((Graphics.boxWidth - ww) / 2);
        const wy = Math.floor((Graphics.boxHeight - wh) / 2);
        return new Rectangle(wx, wy, ww, wh);
    };

    const _Scene_GameEnd_createCommandWindow = Scene_GameEnd.prototype.createCommandWindow;
    Scene_GameEnd.prototype.createCommandWindow = function() {
        _Scene_GameEnd_createCommandWindow.call(this);

        if (transparentContainer && this._commandWindow) {
            this._commandWindow.opacity = 0;
            this._commandWindow.backOpacity = 0;
            this._commandWindow.frameVisible = false;
        }
    };

    // ========================================================================
    // 2. Estilização dos Botões (Window_GameEnd)
    // ========================================================================

    const _Window_GameEnd_itemHeight = Window_GameEnd.prototype.itemHeight;
    Window_GameEnd.prototype.itemHeight = function() {
        return isInGameEnd() ? commandItemHeight : _Window_GameEnd_itemHeight.call(this);
    };

    const _Window_GameEnd_rowSpacing = Window_GameEnd.prototype.rowSpacing;
    Window_GameEnd.prototype.rowSpacing = function() {
        return isInGameEnd() ? commandSpacing : _Window_GameEnd_rowSpacing.call(this);
    };

    const _Window_GameEnd_resetFontSettings = Window_GameEnd.prototype.resetFontSettings;
    Window_GameEnd.prototype.resetFontSettings = function() {
        _Window_GameEnd_resetFontSettings.call(this);
        if (isInGameEnd()) {
            this.contents.fontSize = commandFontSize;
        }
    };

    const _Window_GameEnd_drawItem = Window_GameEnd.prototype.drawItem;
    Window_GameEnd.prototype.drawItem = function(index) {
        if (!isInGameEnd()) {
            _Window_GameEnd_drawItem.call(this, index);
            return;
        }

        const rect = this.itemLineRect(index);
        const align = this.itemTextAlign();
        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));

        const textY = rect.y + Math.floor((rect.height - this.lineHeight()) / 2);
        this.drawText(this.commandName(index), rect.x, textY, rect.width, align);
    };

    const _Window_GameEnd_drawItemBackground = Window_GameEnd.prototype.drawItemBackground;
    Window_GameEnd.prototype.drawItemBackground = function(index) {
        if (isInGameEnd()) {
            drawRoundedItemBg(this, index);
            return;
        }
        _Window_GameEnd_drawItemBackground.call(this, index);
    };

    const _Window_GameEnd_select = Window_GameEnd.prototype.select;
    Window_GameEnd.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_GameEnd_select.call(this, index);
        if (isInGameEnd() && prevIndex !== index && this.contentsBack && this._list) {
            if (prevIndex >= 0 && prevIndex < this._list.length) this.redrawItem(prevIndex);
            if (index >= 0 && index < this._list.length) this.redrawItem(index);
        }
    };

    const _Window_GameEnd_activate = Window_GameEnd.prototype.activate;
    Window_GameEnd.prototype.activate = function() {
        _Window_GameEnd_activate.call(this);
        if (isInGameEnd() && this.index() >= 0 && this.contentsBack) {
            this.redrawItem(this.index());
        }
    };

    const _Window_GameEnd_deactivate = Window_GameEnd.prototype.deactivate;
    Window_GameEnd.prototype.deactivate = function() {
        const prevIndex = this.index();
        _Window_GameEnd_deactivate.call(this);
        if (isInGameEnd() && prevIndex >= 0 && this.contentsBack) {
            this.redrawItem(prevIndex);
        }
    };

    const _Window_GameEnd_refreshCursor = Window_GameEnd.prototype._refreshCursor;
    Window_GameEnd.prototype._refreshCursor = function() {
        _Window_GameEnd_refreshCursor.call(this);
        if (isInGameEnd()) {
            syncRoundedCursorMask(this);
        }
    };

    const _Window_GameEnd_updateCursor = Window_GameEnd.prototype._updateCursor;
    Window_GameEnd.prototype._updateCursor = function() {
        _Window_GameEnd_updateCursor.call(this);
        if (isInGameEnd()) {
            syncRoundedCursorMask(this);
        }
    };
})();
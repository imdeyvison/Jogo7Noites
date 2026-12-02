/*:
 * @target MZ
 * @plugindesc Estiliza as caixas de conversa (Mensagem, Nome do Personagem e Escolhas) com cornerRadius 14, fundo mais escuro/menos transparente e destaque roxo.
 * @author Deyvison
 *
 * @param cornerRadius
 * @text Arredondamento dos Boxes (px)
 * @type number
 * @min 0
 * @max 60
 * @default 14
 * @desc Raio dos cantos arredondados da caixa de diálogo, caixa de nome e escolhas (padrão: 14).
 *
 * @param darkenOpacity
 * @text Escurecimento do Fundo (0.0 a 0.9)
 * @type number
 * @decimals 2
 * @min 0.00
 * @max 0.90
 * @default 0.40
 * @desc Quanto escurecer os boxes mantendo a tonalidade original (0.00 = padrão MZ, 0.40 = mais escuro/menos transparente).
 *
 * @param windowMargin
 * @text Margem Externa da Caixa de Diálogo (px)
 * @type number
 * @min 0
 * @max 60
 * @default 6
 * @desc Recuo visual em pixels das bordas da janela de conversa para destacar os cantos arredondados.
 *
 * @param choiceItemHeight
 * @text Altura de Cada Opção de Escolha (px)
 * @type number
 * @min 32
 * @max 120
 * @default 54
 * @desc Altura em pixels de cada opção na lista de escolhas (Mostrar Escolhas).
 *
 * @param choiceSpacing
 * @text Espaçamento Entre Opções de Escolha (px)
 * @type number
 * @min 0
 * @max 30
 * @default 8
 * @desc Espaço vertical em pixels entre cada opção de escolha.
 *
 * @param transparentChoiceContainer
 * @text Contêiner das Escolhas Transparente?
 * @type boolean
 * @on Sim (Apenas os cards de escolha visíveis)
 * @off Não (Manter fundo da janela de escolhas)
 * @default true
 * @desc Se Sim, exibe apenas os cards arredondados para cada escolha do jogador.
 *
 * @help CustomMessageUI.js
 *
 * Este plugin aplica a mesma identidade visual dos menus às conversas do jogo:
 * 1. Janela de Mensagem (Window_Message) e Nome (Window_NameBox): cantos arredondados
 *    (cornerRadius = 14) preservando a tonalidade nativa original, porém mais escuros
 *    e menos transparentes (controlado por darkenOpacity).
 * 2. Lista de Escolhas (Window_ChoiceList): cards individuais com cornerRadius = 14,
 *    fundo mais denso nos inativos e destaque roxo (rgba(105, 45, 160, 0.95))
 *    com borda branca no selecionado.
 */

(() => {
    "use strict";

    const pluginName = "CustomMessageUI";
    const parameters = PluginManager.parameters(pluginName);

    const CORNER_RADIUS                = parameters["cornerRadius"] !== undefined ? Number(parameters["cornerRadius"]) : 14;
    const DARKEN_OPACITY               = parameters["darkenOpacity"] !== undefined ? Number(parameters["darkenOpacity"]) : 0.20;
    const WINDOW_MARGIN                = parameters["windowMargin"] !== undefined ? Number(parameters["windowMargin"]) : 6;
    const CHOICE_ITEM_HEIGHT           = parameters["choiceItemHeight"] !== undefined ? Number(parameters["choiceItemHeight"]) : 54;
    const CHOICE_SPACING               = parameters["choiceSpacing"] !== undefined ? Number(parameters["choiceSpacing"]) : 8;
    const TRANSPARENT_CHOICE_CONTAINER = String(parameters["transparentChoiceContainer"] || "true") === "true";

    // =========================================================================
    // Helpers de Desenho Arredondado e Máscara PIXI
    // =========================================================================
    function traceRoundedRect(ctx, x, y, rw, rh, radius) {
        const rad = Math.max(0, Math.min(radius, Math.floor(rw / 2), Math.floor(rh / 2)));
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
        ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
        ctx.arcTo(x, y + rh, x, y, rad);
        ctx.arcTo(x, y, x + rw, y, rad);
        ctx.closePath();
    }

    // Arredonda a janela preservando a tonalidade nativa e escurecendo o fundo para reduzir transparência
    function syncRoundedWindowShell(win, margin = 2) {
        if (!win) return;

        win.frameVisible = false;
        // Garante opacidade máxima no sprite de fundo nativo antes de aplicar o escurecimento
        win.backOpacity = 255;

        const w = win.width;
        const h = win.height;
        if (w <= 0 || h <= 0) return;

        if (!win._customWindowMask) {
            win._customWindowMask = new PIXI.Graphics();
            win.addChild(win._customWindowMask);
            win.mask = win._customWindowMask;
        }

        // Camada de escurecimento posicionada logo acima do _backSprite nativo (atrás do texto/face)
        if (!win._customDarkenOverlay) {
            win._customDarkenOverlay = new PIXI.Graphics();
            const backIndex = win._backSprite ? win.children.indexOf(win._backSprite) : 0;
            win.addChildAt(win._customDarkenOverlay, Math.max(0, backIndex + 1));
        }

        if (!win._customWindowBorder) {
            win._customWindowBorder = new PIXI.Graphics();
            win.addChild(win._customWindowBorder);
        }

        if (win._lastShellW !== w || win._lastShellH !== h || win._lastShellM !== margin) {
            win._lastShellW = w;
            win._lastShellH = h;
            win._lastShellM = margin;

            const rx = margin;
            const ry = margin;
            const rw = Math.max(1, w - margin * 2);
            const rh = Math.max(1, h - margin * 2);

            const mask = win._customWindowMask;
            mask.clear();
            mask.beginFill(0xffffff);
            mask.drawRoundedRect(rx, ry, rw, rh, CORNER_RADIUS);
            mask.endFill();

            const overlay = win._customDarkenOverlay;
            overlay.clear();
            if (DARKEN_OPACITY > 0) {
                overlay.beginFill(0x080a12, DARKEN_OPACITY);
                overlay.drawRoundedRect(rx, ry, rw, rh, CORNER_RADIUS);
                overlay.endFill();
            }

            const border = win._customWindowBorder;
            border.clear();
            border.lineStyle(2, 0xffffff, 0.35);
            border.drawRoundedRect(rx + 1, ry + 1, Math.max(1, rw - 2), Math.max(1, rh - 2), CORNER_RADIUS);
        }
    }

    function drawRoundedChoiceCard(win, index) {
        if (!win || !win.contentsBack) return;
        if (!win._list || index < 0 || index >= win._list.length) return;

        const rect = win.itemRect(index);
        if (!rect || rect.width <= 0 || rect.height <= 0) return;

        const isSelected = index === win.index();

        const x = rect.x + 2;
        const y = rect.y + 2;
        const w = Math.max(1, rect.width - 4);
        const h = Math.max(1, rect.height - 4);

        const ctx = win.contentsBack.context;
        ctx.save();

        traceRoundedRect(ctx, x, y, w, h, CORNER_RADIUS);

        if (isSelected) {
            ctx.fillStyle = "rgba(105, 45, 160, 0.96)";
            ctx.fill();
        } else {
            // 1. Mantém o gradiente da tonalidade original do tema
            const c1 = ColorManager.itemBackColor1();
            const c2 = ColorManager.itemBackColor2();
            const grad = ctx.createLinearGradient(x, y, x, y + h);
            grad.addColorStop(0, c1);
            grad.addColorStop(1, c2);
            ctx.fillStyle = grad;
            ctx.fill();

            // 2. Escurece levemente por cima para deixar o card menos transparente
            if (DARKEN_OPACITY > 0) {
                ctx.fillStyle = `rgba(8, 10, 18, ${DARKEN_OPACITY})`;
                ctx.fill();
            }
        }

        ctx.lineWidth = isSelected ? 3 : 1.5;
        ctx.strokeStyle = isSelected ? "rgba(255, 255, 255, 1)" : "rgba(255, 255, 255, 0.30)";
        ctx.stroke();

        ctx.restore();
        win.contentsBack._baseTexture.update();
    }

    function syncRoundedCursorMask(win) {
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
            win._roundedCursorMask.drawRoundedRect(0, 0, w, h, CORNER_RADIUS);
            win._roundedCursorMask.endFill();
        }
    }

    // =========================================================================
    // 1. CAIXA DE CONVERSA PRINCIPAL (Window_Message)
    // =========================================================================
    const _Window_Message_updatePlacement = Window_Message.prototype.updatePlacement;
    Window_Message.prototype.updatePlacement = function() {
        _Window_Message_updatePlacement.call(this);
        syncRoundedWindowShell(this, WINDOW_MARGIN);
    };

    const _Window_Message_update = Window_Message.prototype.update;
    Window_Message.prototype.update = function() {
        _Window_Message_update.call(this);
        const isWindowBg = this._background === 0;
        if (this._customWindowBorder) {
            this._customWindowBorder.visible = isWindowBg && this.openness > 0;
        }
        if (this._customDarkenOverlay) {
            this._customDarkenOverlay.visible = isWindowBg && this.openness > 0;
        }
        if (this._customWindowMask) {
            this.mask = isWindowBg ? this._customWindowMask : null;
        }
        if (isWindowBg) {
            syncRoundedWindowShell(this, WINDOW_MARGIN);
        }
    };

    // =========================================================================
    // 2. CAIXA DE NOME DO PERSONAGEM (Window_NameBox)
    // =========================================================================
    const _Window_NameBox_updatePlacement = Window_NameBox.prototype.updatePlacement;
    Window_NameBox.prototype.updatePlacement = function() {
        _Window_NameBox_updatePlacement.call(this);
        if (this._messageWindow && this._messageWindow.y > 0) {
            this.y += Math.max(0, WINDOW_MARGIN - 2);
        }
        syncRoundedWindowShell(this, 2);
    };

    const _Window_NameBox_update = Window_NameBox.prototype.update;
    Window_NameBox.prototype.update = function() {
        _Window_NameBox_update.call(this);
        const isWindowBg = this._messageWindow ? this._messageWindow._background === 0 : true;
        if (this._customWindowBorder) {
            this._customWindowBorder.visible = isWindowBg && this.openness > 0 && this.width > 0;
        }
        if (this._customDarkenOverlay) {
            this._customDarkenOverlay.visible = isWindowBg && this.openness > 0 && this.width > 0;
        }
        if (this._customWindowMask) {
            this.mask = isWindowBg ? this._customWindowMask : null;
        }
        if (isWindowBg) {
            syncRoundedWindowShell(this, 2);
        }
    };

    // =========================================================================
    // 3. CAIXA DE ESCOLHAS DO JOGADOR (Window_ChoiceList)
    // =========================================================================
    const _Window_ChoiceList_initialize = Window_ChoiceList.prototype.initialize;
    Window_ChoiceList.prototype.initialize = function() {
        _Window_ChoiceList_initialize.call(this);
        if (TRANSPARENT_CHOICE_CONTAINER) {
            this.opacity = 0;
            this.backOpacity = 0;
            this.frameVisible = false;
        }
    };

    const _Window_ChoiceList_updatePlacement = Window_ChoiceList.prototype.updatePlacement;
    Window_ChoiceList.prototype.updatePlacement = function() {
        _Window_ChoiceList_updatePlacement.call(this);
        if (TRANSPARENT_CHOICE_CONTAINER) {
            this.opacity = 0;
            this.backOpacity = 0;
            this.frameVisible = false;
        } else {
            syncRoundedWindowShell(this, 2);
        }
    };

    Window_ChoiceList.prototype.itemHeight = function() {
        return CHOICE_ITEM_HEIGHT;
    };

    Window_ChoiceList.prototype.rowSpacing = function() {
        return CHOICE_SPACING;
    };

    const _Window_ChoiceList_windowWidth = Window_ChoiceList.prototype.windowWidth;
    Window_ChoiceList.prototype.windowWidth = function() {
        return _Window_ChoiceList_windowWidth.call(this) + 28;
    };

    Window_ChoiceList.prototype.drawItemBackground = function(index) {
        drawRoundedChoiceCard(this, index);
    };

    const _Window_ChoiceList_select = Window_ChoiceList.prototype.select;
    Window_ChoiceList.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_ChoiceList_select.call(this, index);
        if (prevIndex !== index && this.contentsBack && this._list) {
            if (prevIndex >= 0 && prevIndex < this._list.length) {
                this.redrawItem(prevIndex);
            }
            if (index >= 0 && index < this._list.length) {
                this.redrawItem(index);
            }
        }
    };

    const _Window_ChoiceList_refreshCursor = Window_ChoiceList.prototype._refreshCursor;
    Window_ChoiceList.prototype._refreshCursor = function() {
        _Window_ChoiceList_refreshCursor.call(this);
        syncRoundedCursorMask(this);
    };

    const _Window_ChoiceList_updateCursor = Window_ChoiceList.prototype._updateCursor;
    Window_ChoiceList.prototype._updateCursor = function() {
        _Window_ChoiceList_updateCursor.call(this);
        syncRoundedCursorMask(this);
    };

    // =========================================================================
    // 4. CAIXA DE ENTRADA NUMÉRICA (Window_NumberInput) E ITEM DE EVENTO
    // =========================================================================
    const _Window_NumberInput_updatePlacement = Window_NumberInput.prototype.updatePlacement;
    Window_NumberInput.prototype.updatePlacement = function() {
        _Window_NumberInput_updatePlacement.call(this);
        syncRoundedWindowShell(this, 2);
    };

    const _Window_EventItem_updatePlacement = Window_EventItem.prototype.updatePlacement;
    Window_EventItem.prototype.updatePlacement = function() {
        _Window_EventItem_updatePlacement.call(this);
        syncRoundedWindowShell(this, 2);
    };
})();
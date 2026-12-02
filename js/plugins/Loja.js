/*:
 * @target MZ
 * @plugindesc Abre a loja diretamente na compra, remove Vender, alinha o Gold, posiciona o botão Voltar e estiliza todas as janelas com cornerRadius 14 e destaque roxo.
 * @author Deyvison
 *
 * @help LojaDireta.js
 *
 * Este plugin modifica o comportamento e o layout exclusivamente da Scene_Shop:
 * 1. Oculta a janela superior de comandos (Comprar / Vender / Sair).
 * 2. Alinha a janela de Dinheiro (Gold) acima da janela de Ajuda, com a mesma largura do Status.
 * 3. Abaixa levemente as janelas de Compra e Status para não sobrepor o botão Voltar no topo.
 * 4. Posiciona o botão Voltar na área superior direita da tela (apenas na loja).
 * 5. Deixa o contêiner da lista de compra transparente (apenas os cards visíveis).
 * 6. Define cada box de item da lista de compra com 130px de altura, cantos arredondados
 *    (cornerRadius = 14), destaque roxo (rgba(105, 45, 160, 0.95)) e borda branca.
 * 7. Arredonda as janelas de Status (Posse), Dinheiro (Gold), Ajuda (Help) e Quantidade
 *    com cornerRadius = 14 preservando a tonalidade original dos boxes do jogo.
 *
 * @param iconSize
 * @text Tamanho do Ícone do Item (px)
 * @type number
 * @min 16
 * @max 120
 * @default 64
 * @desc Largura e altura em pixels do ícone (PNG) do item dentro do card da loja (padrão MZ = 32).
 *
 * @param iconTextGap
 * @text Espaçamento Ícone -> Nome (px)
 * @type number
 * @min 0
 * @max 100
 * @default 18
 * @desc Distância horizontal em pixels entre o ícone do item e o texto do nome.
 *
 * @param paddingLeft
 * @text Recuo Esquerdo do Ícone (px)
 * @type number
 * @min 0
 * @max 100
 * @default 16
 * @desc Distância horizontal entre a borda esquerda do box arredondado e o ícone.
 *
 * @param transparentBuyContainer
 * @text Fundo do Contêiner de Itens Transparente?
 * @type boolean
 * @on Sim (Apenas os cards visíveis)
 * @off Não (Manter fundo da janela)
 * @default true
 * @desc Se Sim, oculta o fundo e a moldura da lista de itens, exibindo apenas os cards arredondados.
 */

(() => {
    "use strict";

    const pluginName = "LojaDireta";
    const parameters = PluginManager.parameters(pluginName);

    // Constantes de layout e estilização
    const OFFSET_TOPO = 56;
    const ITEM_BOX_HEIGHT = 130;
    const ITEM_CORNER_RADIUS = 14;

    const ITEM_ICON_SIZE = Number(parameters["iconSize"] || 64);
    const ITEM_ICON_TEXT_GAP = parameters["iconTextGap"] !== undefined ? Number(parameters["iconTextGap"]) : 18;
    const ITEM_PADDING_LEFT = parameters["paddingLeft"] !== undefined ? Number(parameters["paddingLeft"]) : 16;
    const TRANSPARENT_BUY_CONTAINER = String(parameters["transparentBuyContainer"] || "true") === "true";

    // Helper para arredondar as janelas preservando a tonalidade nativa original do box
    function applyRoundedWindowStyle(win, margin = 2) {
        if (!win) return;

        // Mantém o fundo nativo do projeto (sem pintar de preto) e oculta apenas a borda quadrada
        win.frameVisible = false;

        if (!win._customWindowMask) {
            win._customWindowMask = new PIXI.Graphics();
            win.addChild(win._customWindowMask);
            win.mask = win._customWindowMask;
        }

        if (!win._customWindowBorder) {
            win._customWindowBorder = new PIXI.Graphics();
            win.addChild(win._customWindowBorder);
        }

        const redrawMaskAndBorder = () => {
            const w = win.width;
            const h = win.height;
            if (w <= 0 || h <= 0) return;

            const rx = margin;
            const ry = margin;
            const rw = Math.max(1, w - margin * 2);
            const rh = Math.max(1, h - margin * 2);

            const mask = win._customWindowMask;
            mask.clear();
            mask.beginFill(0xffffff);
            mask.drawRoundedRect(rx, ry, rw, rh, ITEM_CORNER_RADIUS);
            mask.endFill();

            const border = win._customWindowBorder;
            border.clear();
            border.lineStyle(2, 0xffffff, 0.35);
            border.drawRoundedRect(rx + 1, ry + 1, Math.max(1, rw - 2), Math.max(1, rh - 2), ITEM_CORNER_RADIUS);
        };

        redrawMaskAndBorder();

        if (!win._hasRoundedResizeHook) {
            win._hasRoundedResizeHook = true;
            const _onResize = win._onResize;
            win._onResize = function() {
                if (_onResize) _onResize.call(this);
                redrawMaskAndBorder();
            };
        }
    }

    // 1. Oculta comandos, estiliza janelas auxiliares, posiciona Voltar e inicia na compra
    const _Scene_Shop_create = Scene_Shop.prototype.create;
    Scene_Shop.prototype.create = function() {
        _Scene_Shop_create.call(this);

        this._commandWindow.hide();
        this._commandWindow.deactivate();
        this._dummyWindow.hide();

        // Arredonda Status (Posse), Dinheiro (Gold), Ajuda (Help) e Quantidade mantendo a cor original
        applyRoundedWindowStyle(this._statusWindow, 2);
        applyRoundedWindowStyle(this._goldWindow, 2);
        applyRoundedWindowStyle(this._helpWindow, 2);
        applyRoundedWindowStyle(this._numberWindow, 2);

        this.positionShopCancelButtonTop();
        this.commandBuy();
    };

    // 2. Cria o botão Voltar exclusivamente na Scene_Shop
    Scene_Shop.prototype.createCancelButton = function() {
        this._cancelButton = new Sprite_Button("cancel");
        this.addWindow(this._cancelButton);
    };

    // 3. Posiciona o botão Voltar na área superior direita da tela
    Scene_Shop.prototype.positionShopCancelButtonTop = function() {
        if (!this._cancelButton) return;

        const marginRight = 32;
        const btnWidth = this._cancelButton.width || 96;

        this._cancelButton.x = Graphics.boxWidth - btnWidth - marginRight;
        this._cancelButton.y = 4;

        // Garante que o botão fique na camada superior
        if (this._windowLayer) {
            this._windowLayer.removeChild(this._cancelButton);
            this._windowLayer.addChild(this._cancelButton);
        }
    };

    // 4. Janela de Ajuda (Help) ocupa toda a largura no rodapé (conforme layout do projeto)
    Scene_Shop.prototype.helpWindowRect = function() {
        const wx = 0;
        const wy = this.helpAreaTop();
        const ww = Graphics.boxWidth;
        const wh = this.helpAreaHeight();
        return new Rectangle(wx, wy, ww, wh);
    };

    // 5. Janela de Dinheiro (Gold) no canto inferior direito (logo acima da HelpWindow) com a largura do Status
    Scene_Shop.prototype.goldWindowRect = function() {
        const ww = this.statusWidth();
        const wh = this.calcWindowHeight(1, true);
        const wx = Graphics.boxWidth - ww;
        const wy = this.mainAreaTop() + this.mainAreaHeight() - wh;
        return new Rectangle(wx, wy, ww, wh);
    };

    // 6. Janela dummy (fundo) abaixada pelo OFFSET_TOPO
    Scene_Shop.prototype.dummyWindowRect = function() {
        const wx = 0;
        const wy = this.mainAreaTop() + OFFSET_TOPO;
        const ww = Graphics.boxWidth;
        const wh = this.mainAreaHeight() - OFFSET_TOPO;
        return new Rectangle(wx, wy, ww, wh);
    };

    // 7. Janela de Compra abaixada pelo OFFSET_TOPO até encostar na janela de Ajuda
    Scene_Shop.prototype.buyWindowRect = function() {
        const wx = 0;
        const wy = this.mainAreaTop() + OFFSET_TOPO;
        const ww = Graphics.boxWidth - this.statusWidth();
        const wh = this.mainAreaHeight() - OFFSET_TOPO;
        return new Rectangle(wx, wy, ww, wh);
    };

    // 8. Janela de Status ("Posse") abaixada pelo OFFSET_TOPO até colar na janela de Moedas
    Scene_Shop.prototype.statusWindowRect = function() {
        const goldHeight = this.calcWindowHeight(1, true);
        const ww = this.statusWidth();
        const wh = this.mainAreaHeight() - OFFSET_TOPO - goldHeight;
        const wx = Graphics.boxWidth - ww;
        const wy = this.mainAreaTop() + OFFSET_TOPO;
        return new Rectangle(wx, wy, ww, wh);
    };

    // 9. Janela de Quantidade alinhada com a janela de Compra
    Scene_Shop.prototype.numberWindowRect = function() {
        const wx = 0;
        const wy = this.mainAreaTop() + OFFSET_TOPO;
        const ww = Graphics.boxWidth - this.statusWidth();
        const wh = this.mainAreaHeight() - OFFSET_TOPO;
        return new Rectangle(wx, wy, ww, wh);
    };

    // 10. Sai da loja direto ao apertar ESC/Cancelar ou clicar no botão Voltar
    Scene_Shop.prototype.onBuyCancel = function() {
        this.popScene();
    };

    // 11. Segurança extra: remove "Vender" caso a janela de comandos seja chamada
    Window_ShopCommand.prototype.makeCommandList = function() {
        this.addCommand(TextManager.buy, "buy");
        this.addCommand(TextManager.cancel, "cancel");
    };

    Window_ShopCommand.prototype.maxCols = function() {
        return 2;
    };

    // =========================================================================
    // 12. Contêiner Transparente + Estilização dos Cards (Altura 130px + cornerRadius 14 + Roxo)
    // =========================================================================

    const _Window_ShopBuy_initialize = Window_ShopBuy.prototype.initialize;
    Window_ShopBuy.prototype.initialize = function(rect) {
        _Window_ShopBuy_initialize.call(this, rect);
        if (TRANSPARENT_BUY_CONTAINER) {
            this.opacity = 0;
            this.backOpacity = 0;
            this.frameVisible = false;
        }
    };

    Window_ShopBuy.prototype.itemHeight = function() {
        return ITEM_BOX_HEIGHT;
    };

    Window_ShopBuy.prototype.rowSpacing = function() {
        return 8;
    };

    // Helper para desenhar retângulo arredondado com preenchimento (gradiente ou sólido) e borda
    function drawRoundedRectOnBitmap(bitmap, x, y, width, height, radius, color1, color2, strokeColor, lineWidth) {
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

        if (color2 && color1 !== color2) {
            const grad = ctx.createLinearGradient(x, y, x, y + height);
            grad.addColorStop(0, color1);
            grad.addColorStop(1, color2);
            ctx.fillStyle = grad;
        } else {
            ctx.fillStyle = color1;
        }
        ctx.fill();

        if (strokeColor && lineWidth > 0) {
            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = strokeColor;
            ctx.stroke();
        }

        ctx.restore();
        bitmap._baseTexture.update();
    }

    // Desenha o fundo arredondado do card usando a tonalidade nativa nos inativos e roxo no selecionado
    Window_ShopBuy.prototype.drawItemBackground = function(index) {
        const rect = this.itemRect(index);
        const isSelected = index === this.index();

        let c1 = ColorManager.itemBackColor1();
        let c2 = ColorManager.itemBackColor2();
        let strokeColor = "rgba(255, 255, 255, 0.25)";
        let lineWidth = 1.5;

        if (isSelected) {
            c1 = "rgba(105, 45, 160, 0.95)";
            c2 = "rgba(105, 45, 160, 0.95)";
            strokeColor = "rgba(255, 255, 255, 1)";
            lineWidth = 3;
        }

        drawRoundedRectOnBitmap(
            this.contentsBack,
            rect.x + 2,
            rect.y + 2,
            rect.width - 4,
            rect.height - 4,
            ITEM_CORNER_RADIUS,
            c1,
            c2,
            strokeColor,
            lineWidth
        );
    };

    // Redesenha os cards ao mover o mouse ou o cursor para atualizar o destaque roxo e borda branca
    const _Window_ShopBuy_select = Window_ShopBuy.prototype.select;
    Window_ShopBuy.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_ShopBuy_select.call(this, index);
        if (prevIndex !== index && this.contentsBack) {
            this.redrawItem(prevIndex);
            this.redrawItem(index);
        }
    };

    // Desenha o ícone (PNG) redimensionado para ITEM_ICON_SIZE e com espaçamento customizado até o nome
    Window_ShopBuy.prototype.drawScaledItemIcon = function(iconIndex, x, y, size) {
        const bitmap = ImageManager.loadSystem("IconSet");
        const pw = ImageManager.iconWidth;
        const ph = ImageManager.iconHeight;
        const sx = (iconIndex % 16) * pw;
        const sy = Math.floor(iconIndex / 16) * ph;

        // Desativa suavização borrada caso seja pixel art, mantendo nitidez
        const ctx = this.contents.context;
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        this.contents.blt(bitmap, sx, sy, pw, ph, x, y, size, size);
        ctx.imageSmoothingEnabled = prevSmooth;
    };

    // Desenha o conteúdo do card: ícone ampliado + espaçamento horizontal + nome + preço
    Window_ShopBuy.prototype.drawItem = function(index) {
        const item = this.itemAt(index);
        if (!item) return;

        const price = this.price(item);
        const rect = this.itemLineRect(index);
        const priceWidth = this.priceWidth();

        this.changePaintOpacity(this.isEnabled(item));

        // 1. Posição e desenho do ícone (PNG) centralizado verticalmente nos 130px
        const iconX = rect.x + ITEM_PADDING_LEFT;
        const iconY = rect.y + Math.floor((rect.height - ITEM_ICON_SIZE) / 2);
        this.drawScaledItemIcon(item.iconIndex, iconX, iconY, ITEM_ICON_SIZE);

        // 2. Posição e desenho do nome do item após o ícone + espaçamento horizontal
        const textX = iconX + ITEM_ICON_SIZE + ITEM_ICON_TEXT_GAP;
        const textY = rect.y + Math.floor((rect.height - this.lineHeight()) / 2);
        const maxNameWidth = Math.max(40, rect.width - (textX - rect.x) - priceWidth - 12);

        this.resetTextColor();
        this.drawText(item.name, textX, textY, maxNameWidth, "left");

        // 3. Desenho do preço à direita
        this.drawText(price, rect.x + rect.width - priceWidth - 12, textY, priceWidth, "right");

        this.changePaintOpacity(true);
    };

    // Helper para manter a máscara arredondada do cursor sincronizada em todos os frames (hover/mouse/teclado)
    Window_ShopBuy.prototype.syncRoundedCursorMask = function() {
        if (!this._cursorSprite) return;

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
            this._roundedCursorMask.drawRoundedRect(0, 0, w, h, ITEM_CORNER_RADIUS);
            this._roundedCursorMask.endFill();
        }
    };

    const _Window_ShopBuy_refreshCursor = Window_ShopBuy.prototype._refreshCursor;
    Window_ShopBuy.prototype._refreshCursor = function() {
        _Window_ShopBuy_refreshCursor.call(this);
        this.syncRoundedCursorMask();
    };

    const _Window_ShopBuy_updateCursor = Window_ShopBuy.prototype._updateCursor;
    Window_ShopBuy.prototype._updateCursor = function() {
        _Window_ShopBuy_updateCursor.call(this);
        this.syncRoundedCursorMask();
    };
})();
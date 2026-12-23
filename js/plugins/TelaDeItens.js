/*:
 * @target MZ
 * @plugindesc Estiliza a tela de Itens (Scene_Item) com cornerRadius 14, cards de 130px, destaque roxo, confirmação "Usar? Sim / Não" com fundo borrado e notificação visual.
 * @author Deyvison
 *
 * @param cornerRadius
 * @text Arredondamento dos Boxes (px)
 * @type number
 * @min 0
 * @max 60
 * @default 14
 * @desc Raio dos cantos arredondados das janelas e cards de itens (padrão: 14).
 *
 * @param itemBoxHeight
 * @text Altura do Card de Item (px)
 * @type number
 * @min 48
 * @max 200
 * @default 130
 * @desc Altura de cada card de item na tela de Itens (padrão do LojaDireta.js: 130).
 *
 * @param iconSize
 * @text Tamanho do Ícone do Item (px)
 * @type number
 * @min 16
 * @max 120
 * @default 64
 * @desc Largura e altura em pixels do ícone (PNG) do item dentro do card (padrão MZ = 32).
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
 * @param transparentItemContainer
 * @text Fundo do Contêiner de Itens Transparente?
 * @type boolean
 * @on Sim (Apenas os cards visíveis)
 * @off Não (Manter fundo da janela)
 * @default true
 * @desc Se Sim, oculta o fundo e a moldura da lista de itens, exibindo apenas os cards arredondados.
 *
 * @param toastDuration
 * @text Duração da Notificação (frames)
 * @type number
 * @min 30
 * @max 300
 * @default 110
 * @desc Tempo em frames que a notificação do efeito permanece visível (60 frames ≈ 1 segundo).
 *
 * @param modalBlurStrength
 * @text Intensidade do Desfoque (Blur)
 * @type number
 * @min 0
 * @max 20
 * @default 6
 * @desc Força do desfoque (BlurFilter) no fundo enquanto a janela "Usar? Sim / Não" estiver aberta.
 *
 * @param modalOverlayOpacity
 * @text Escurecimento da Sobreposição (0 a 255)
 * @type number
 * @min 0
 * @max 255
 * @default 145
 * @desc Opacidade do fundo escuro atrás da janela "Usar? Sim / Não" (0 = transparente, 145 = padrão, 255 = preto total).
 *
 * @help CustomItemUI.js
 *
 * Aplica exatamente a mesma identidade visual do LojaDireta.js aos itens
 * que o jogador comprou na loja e utiliza consigo (Scene_Item):
 * 1. Janelas de Ajuda (Help) arredondadas com cornerRadius = 14 preservando
 *    a tonalidade nativa original.
 * 2. Abas de Categoria em cards arredondados com destaque roxo quando selecionadas.
 * 3. Lista de Itens com contêiner transparente, cards de 130px de altura,
 *    cornerRadius = 14, ícones ampliados nítidos (pixel art) e destaque roxo.
 * 4. Confirmação direta "Usar [Item]? Sim / Não" com sobreposição escura e fundo
 *    borrado exclusivamente durante a escolha, ocultando a seleção de personagem.
 * 5. Notificação visual temporária (toast) mostrando o efeito aplicado (HP, MP, estados).
 * 6. Botão Voltar posicionado no canto superior direito da Scene_Item.
 */

(() => {
    "use strict";

    const pluginName = "CustomItemUI";
    const parameters = PluginManager.parameters(pluginName);

    const OFFSET_TOPO                = 56;
    const ITEM_CORNER_RADIUS         = parameters["cornerRadius"] !== undefined ? Number(parameters["cornerRadius"]) : 14;
    const ITEM_BOX_HEIGHT            = parameters["itemBoxHeight"] !== undefined ? Number(parameters["itemBoxHeight"]) : 130;
    const ITEM_ICON_SIZE             = Number(parameters["iconSize"] || 64);
    const ITEM_ICON_TEXT_GAP         = parameters["iconTextGap"] !== undefined ? Number(parameters["iconTextGap"]) : 18;
    const ITEM_PADDING_LEFT          = parameters["paddingLeft"] !== undefined ? Number(parameters["paddingLeft"]) : 16;
    const TRANSPARENT_ITEM_CONTAINER = String(parameters["transparentItemContainer"] || "true") === "true";
    const TOAST_DURATION             = Number(parameters["toastDuration"] || 110);
    const MODAL_BLUR_STRENGTH        = parameters["modalBlurStrength"] !== undefined ? Number(parameters["modalBlurStrength"]) : 6;
    const MODAL_OVERLAY_OPACITY      = parameters["modalOverlayOpacity"] !== undefined ? Number(parameters["modalOverlayOpacity"]) : 145;
    // Constantes sincronizadas com o UIdoMenu
    const CONFIRM_BTN_WIDTH = 210;   // Ajuste aqui a largura horizontal de cada botão
    const CONFIRM_BTN_HEIGHT = 110;
    const CONFIRM_BTN_SPACING = 24;  // Espaço entre "Sim" e "Não"
    const CONFIRM_FONT_SIZE = 34;

    // =========================================================================
    // Helpers Visuais (idênticos ao LojaDireta.js)
    // =========================================================================

    function applyRoundedWindowStyle(win, margin = 2) {
        if (!win) return;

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
            win._roundedCursorMask.drawRoundedRect(0, 0, w, h, ITEM_CORNER_RADIUS);
            win._roundedCursorMask.endFill();
        }
    }

    function drawScaledItemIcon(win, iconIndex, x, y, size) {
        const bitmap = ImageManager.loadSystem("IconSet");
        const pw = ImageManager.iconWidth;
        const ph = ImageManager.iconHeight;
        const sx = (iconIndex % 16) * pw;
        const sy = Math.floor(iconIndex / 16) * ph;

        const ctx = win.contents.context;
        const prevSmooth = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        win.contents.blt(bitmap, sx, sy, pw, ph, x, y, size, size);
        ctx.imageSmoothingEnabled = prevSmooth;
    }

 // =========================================================================
    // Notificação Visual Temporária (Toast) — Superior Direita + Padrão Estético
    // =========================================================================

    function Sprite_ItemEffectToast() {
        this.initialize(...arguments);
    }

    Sprite_ItemEffectToast.prototype = Object.create(Sprite.prototype);
    Sprite_ItemEffectToast.prototype.constructor = Sprite_ItemEffectToast;

    Sprite_ItemEffectToast.prototype.initialize = function() {
        Sprite.prototype.initialize.call(this);
        this.bitmap = new Bitmap(620, 96);
        this.anchor.set(1, 0); // Ancorado no canto superior direito
        this.x = Graphics.width - 32;
        this.y = 78; // Logo abaixo da área do botão Voltar
        this._baseY = 78;
        this.opacity = 0;
        this._timer = 0;
        this.visible = false;
    };

    Sprite_ItemEffectToast.prototype.showMessage = function(text, accentColor = "rgba(105, 45, 160, 0.95)") {
        const bmp = this.bitmap;
        bmp.clear();

        bmp.fontFace = $gameSystem.mainFontFace();
        bmp.fontSize = 30;
        const textWidth = bmp.measureTextWidth(text);

        const pad = 4;
        const boxW = Math.max(280, Math.min(bmp.width - pad * 2, textWidth + 64));
        const boxH = 68; // Mesma altura dos botões do UIdoMenu
        const boxX = bmp.width - boxW - pad; // Alinhado à direita do bitmap
        const boxY = Math.floor((bmp.height - boxH) / 2);

        drawRoundedRectOnBitmap(
            bmp,
            boxX,
            boxY,
            boxW,
            boxH,
            ITEM_CORNER_RADIUS, // 14px
            accentColor,        // Roxo sólido (ou vinho em erro)
            accentColor,        // Sem gradiente escuro extra, igual aos botões selecionados
            "rgba(255, 255, 255, 1)", // Borda branca nítida
            3
        );

        bmp.textColor = "#ffffff";
        bmp.outlineColor = "rgba(0, 0, 0, 0.55)";
        bmp.outlineWidth = 3;
        bmp.drawText(text, boxX, boxY, boxW, boxH, "center");

        this._timer = TOAST_DURATION;
        this.y = this._baseY + 10;
        this.opacity = 0;
        this.visible = true;
    };

    Sprite_ItemEffectToast.prototype.update = function() {
        Sprite.prototype.update.call(this);
        if (this._timer <= 0) {
            this.visible = false;
            return;
        }

        this._timer--;

        if (this._timer > TOAST_DURATION - 14) {
            this.opacity = Math.min(255, this.opacity + 22);
            this.y = Math.max(this._baseY, this.y - 1);
        } else if (this._timer < 24) {
            this.opacity = Math.max(0, Math.floor((this._timer / 24) * 255));
            this.y -= 0.35;
        } else {
            this.opacity = 255;
            this.y = this._baseY;
        }
    };

    // =========================================================================
    // Janela de Confirmação "Usar [Item]? Sim / Não"
    // =========================================================================

    function Window_ItemUseConfirm() {
        this.initialize(...arguments);
    }

    Window_ItemUseConfirm.prototype = Object.create(Window_Command.prototype);
    Window_ItemUseConfirm.prototype.constructor = Window_ItemUseConfirm;

    Window_ItemUseConfirm.prototype.initialize = function(rect) {
        this._item = null;
        Window_Command.prototype.initialize.call(this, rect);
        this.backOpacity = 255;
        applyRoundedWindowStyle(this, 2);
        this.hide();
        this.deactivate();
    };

    Window_ItemUseConfirm.prototype.setItem = function(item) {
        this._item = item;
        this.refresh();
        this.select(0);
    };

    Window_ItemUseConfirm.prototype.maxCols = function() {
        return 2;
    };

    Window_ItemUseConfirm.prototype.makeCommandList = function() {
        this.addCommand("Sim", "yes", true);
        this.addCommand("Não", "no", true);
    };

    Window_ItemUseConfirm.prototype.itemRect = function(index) {
        const totalButtonsW = (CONFIRM_BTN_WIDTH * 2) + CONFIRM_BTN_SPACING;
        const startX = Math.floor((this.innerWidth - totalButtonsW) / 2);
        const x = startX + index * (CONFIRM_BTN_WIDTH + CONFIRM_BTN_SPACING);
        const y = this.innerHeight - CONFIRM_BTN_HEIGHT - 16;
        return new Rectangle(x, y, CONFIRM_BTN_WIDTH, CONFIRM_BTN_HEIGHT);
    };

    Window_ItemUseConfirm.prototype.drawAllItems = function() {
        this.contents.clear();
        this.contentsBack.clear();

        const itemName = this._item ? this._item.name : "este item";
        this.resetTextColor();
        this.contents.fontSize = CONFIRM_FONT_SIZE;
        this.drawText(`Usar ${itemName}?`, 16, 28, this.innerWidth - 32, "center");

        Window_Command.prototype.drawAllItems.call(this);
        this.resetFontSettings();
    };

    Window_ItemUseConfirm.prototype.drawItemBackground = function(index) {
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

    Window_ItemUseConfirm.prototype.drawItem = function(index) {
        const rect = this.itemRect(index);
        this.resetTextColor();
        this.contents.fontSize = CONFIRM_FONT_SIZE;
        this.changePaintOpacity(this.isCommandEnabled(index));
        const textY = rect.y + Math.floor((rect.height - this.lineHeight()) / 2);
        this.drawText(this.commandName(index), rect.x, textY, rect.width, "center");
    };

    Window_ItemUseConfirm.prototype.select = function(index) {
        const prevIndex = this.index();
        Window_Command.prototype.select.call(this, index);
        if (prevIndex !== index && this.contentsBack && this._list) {
            if (prevIndex >= 0 && prevIndex < this._list.length) this.redrawItem(prevIndex);
            if (index >= 0 && index < this._list.length) this.redrawItem(index);
        }
    };

    Window_ItemUseConfirm.prototype._refreshCursor = function() {
        Window_Command.prototype._refreshCursor.call(this);
        syncRoundedCursorMask(this);
    };

    Window_ItemUseConfirm.prototype._updateCursor = function() {
        Window_Command.prototype._updateCursor.call(this);
        syncRoundedCursorMask(this);
    };

    // =========================================================================
    // 1. Layout, Botão Voltar, Sobreposição Borrada, Confirmação e Notificação
    // =========================================================================

    const _Scene_Item_create = Scene_Item.prototype.create;
    Scene_Item.prototype.create = function() {
        _Scene_Item_create.call(this);

        applyRoundedWindowStyle(this._helpWindow, 2);
        if (this._actorWindow) {
            this._actorWindow.hide();
            this._actorWindow.deactivate();
        }

        this.createItemUseOverlay();
        this.createItemUseConfirmWindow();
        this.createItemEffectToast();
        this.positionItemCancelButtonTop();
    };

// Cria a camada de captura com desfoque gaussiano + escurecimento leve
Scene_Item.prototype.createItemUseOverlay = function() {
    this._itemUseBlurFilter = new PIXI.filters.BlurFilter();
    this._itemUseBlurFilter.blur = MODAL_BLUR_STRENGTH || 10;
    this._itemUseBlurFilter.quality = 4;
    this._itemUseBlurFilter.autoFit = true;

    this._itemUseBlurSprite = new Sprite();
    this._itemUseBlurSprite.visible = false;
    this._itemUseBlurSprite.filters = [this._itemUseBlurFilter];
    this.addChild(this._itemUseBlurSprite);

    // Película sutil para dar contraste ao pop-up sem esconder o fundo borrado
    this._itemUseDimSprite = new Sprite(new Bitmap(Graphics.width, Graphics.height));
    this._itemUseDimSprite.bitmap.fillAll("#000000");
    this._itemUseDimSprite.opacity = 70; // Ajuste fino: 50 (bem leve) a 100 (médio)
    this._itemUseDimSprite.visible = false;
    this.addChild(this._itemUseDimSprite);
};

Scene_Item.prototype.showItemUseOverlay = function() {
    if (!this._itemUseBlurSprite) return;

    const prevConfirmVisible = this._itemUseConfirmWindow ? this._itemUseConfirmWindow.visible : false;
    const prevToastVisible = this._itemEffectToast ? this._itemEffectToast.visible : false;

    this._itemUseBlurSprite.visible = false;
    if (this._itemUseDimSprite) this._itemUseDimSprite.visible = false;
    if (this._itemUseConfirmWindow) this._itemUseConfirmWindow.visible = false;
    if (this._itemEffectToast) this._itemEffectToast.visible = false;

    if (this._itemUseBlurSprite.bitmap) {
        this._itemUseBlurSprite.bitmap.destroy();
    }
    this._itemUseBlurSprite.bitmap = Bitmap.snap(this);
    this._itemUseBlurSprite.visible = true;
    if (this._itemUseDimSprite) this._itemUseDimSprite.visible = true;

    if (this._itemUseConfirmWindow) this._itemUseConfirmWindow.visible = prevConfirmVisible;
    if (this._itemEffectToast) this._itemEffectToast.visible = prevToastVisible;
};

Scene_Item.prototype.hideItemUseOverlay = function() {
    if (this._itemUseBlurSprite) {
        this._itemUseBlurSprite.visible = false;
        if (this._itemUseBlurSprite.bitmap) {
            this._itemUseBlurSprite.bitmap.destroy();
            this._itemUseBlurSprite.bitmap = null;
        }
    }
    if (this._itemUseDimSprite) {
        this._itemUseDimSprite.visible = false;
    }
};

    Scene_Item.prototype.createItemEffectToast = function() {
        this._itemEffectToast = new Sprite_ItemEffectToast();
        this.addChild(this._itemEffectToast);
    };

    Scene_Item.prototype.createItemUseConfirmWindow = function() {
        const ww = 600;
        const wh = 290; // Aumentado de 270 para 330 (ajuste fino aqui)
        const wx = Math.floor((Graphics.width - ww) / 2);
        const wy = Math.floor((Graphics.height - wh) / 2);
        const rect = new Rectangle(wx, wy, ww, wh);

        this._itemUseConfirmWindow = new Window_ItemUseConfirm(rect);
        this._itemUseConfirmWindow.setHandler("yes", this.onItemUseConfirmYes.bind(this));
        this._itemUseConfirmWindow.setHandler("no", this.onItemUseConfirmCancel.bind(this));
        this._itemUseConfirmWindow.setHandler("cancel", this.onItemUseConfirmCancel.bind(this));

        this.addChild(this._itemUseConfirmWindow);
    };

    const _Scene_Item_determineItem = Scene_Item.prototype.determineItem;
    Scene_Item.prototype.determineItem = function() {
        const item = this.item();
        if (DataManager.isItem(item) && item.itypeId === 1) {
            this._itemWindow.deactivate();
            this._itemUseConfirmWindow.setItem(item);
            this.showItemUseOverlay();
            this._itemUseConfirmWindow.show();
            this._itemUseConfirmWindow.activate();
            return;
        }
        _Scene_Item_determineItem.call(this);
    };

    Scene_Item.prototype.buildItemEffectMessage = function(item, actor, prevHp, prevMp, prevStates) {
        const parts = [];
        const hpDiff = actor.hp - prevHp;
        const mpDiff = actor.mp - prevMp;

        if (hpDiff > 0) parts.push(`+${hpDiff} HP`);
        else if (hpDiff < 0) parts.push(`${hpDiff} HP`);

        if (mpDiff > 0) parts.push(`+${mpDiff} MP`);
        else if (mpDiff < 0) parts.push(`${mpDiff} MP`);

        const newStates = actor.states().map(s => s.id);
        for (const stateId of prevStates) {
            if (!newStates.includes(stateId) && $dataStates[stateId]) {
                parts.push(`Curado: ${$dataStates[stateId].name}`);
            }
        }
        for (const stateId of newStates) {
            if (!prevStates.includes(stateId) && $dataStates[stateId]) {
                parts.push(`+${$dataStates[stateId].name}`);
            }
        }

        if (parts.length > 0) {
            return `${actor.name()}: ${parts.join("  •  ")}`;
        }
        return `${item.name} usado!`;
    };

    Scene_Item.prototype.onItemUseConfirmYes = function() {
        const item = this.item();
        const actor = $gameParty.leader();

        this._itemUseConfirmWindow.hide();
        this._itemUseConfirmWindow.deactivate();
        this.hideItemUseOverlay();

        if (item && actor) {
            $gameParty.setLastItem(item);
            const action = new Game_Action(actor);
            action.setItemObject(item);

            if (action.testApply(actor)) {
                const prevHp = actor.hp;
                const prevMp = actor.mp;
                const prevStates = actor.states().map(s => s.id);

                SoundManager.playUseItem();
                actor.useItem(item);
                action.apply(actor);

                if (this._itemEffectToast) {
                    const msg = this.buildItemEffectMessage(item, actor, prevHp, prevMp, prevStates);
                    this._itemEffectToast.showMessage(msg, "rgba(105, 45, 160, 0.96)");
                }

                this.checkCommonEvent();
                this.checkGameover();
            } else {
                SoundManager.playBuzzer();
                if (this._itemEffectToast) {
                    this._itemEffectToast.showMessage("Não há efeito no momento!", "rgba(130, 45, 60, 0.96)");
                }
            }
        }

        this._itemWindow.refresh();
        this._itemWindow.activate();
    };

    Scene_Item.prototype.onItemUseConfirmCancel = function() {
        this._itemUseConfirmWindow.hide();
        this._itemUseConfirmWindow.deactivate();
        this.hideItemUseOverlay();
        this._itemWindow.activate();
    };

    // Garante que o filtro seja limpo ao sair da Scene_Item
    const _Scene_Item_terminate = Scene_Item.prototype.terminate;
    Scene_Item.prototype.terminate = function() {
        this.hideItemUseOverlay();
        _Scene_Item_terminate.call(this);
    };

    Scene_Item.prototype.createCancelButton = function() {
        this._cancelButton = new Sprite_Button("cancel");
        this.addWindow(this._cancelButton);
    };

    Scene_Item.prototype.positionItemCancelButtonTop = function() {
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

    Scene_Item.prototype.categoryWindowRect = function() {
        const wx = 0;
        const wy = this.mainAreaTop() + OFFSET_TOPO;
        const ww = Graphics.boxWidth;
        const wh = this.calcWindowHeight(1, true);
        return new Rectangle(wx, wy, ww, wh);
    };

    Scene_Item.prototype.itemWindowRect = function() {
        const categoryHeight = this.calcWindowHeight(1, true);
        const wx = 0;
        const wy = this.mainAreaTop() + OFFSET_TOPO + categoryHeight + 8;
        const ww = Graphics.boxWidth;
        const wh = this.mainAreaHeight() - OFFSET_TOPO - categoryHeight - 8;
        return new Rectangle(wx, wy, ww, wh);
    };

    // =========================================================================
    // 2. Categorias (Itens / Armas / Armaduras / Itens-Chave) com Destaque Roxo
    // =========================================================================

    const _Window_ItemCategory_initialize = Window_ItemCategory.prototype.initialize;
    Window_ItemCategory.prototype.initialize = function(rect) {
        _Window_ItemCategory_initialize.call(this, rect);
        if (TRANSPARENT_ITEM_CONTAINER) {
            this.opacity = 0;
            this.backOpacity = 0;
            this.frameVisible = false;
        }
    };

    Window_ItemCategory.prototype.colSpacing = function() {
        return 8;
    };

    Window_ItemCategory.prototype.drawItemBackground = function(index) {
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

    const _Window_ItemCategory_select = Window_ItemCategory.prototype.select;
    Window_ItemCategory.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_ItemCategory_select.call(this, index);
        if (prevIndex !== index && this.contentsBack && this._list) {
            if (prevIndex >= 0 && prevIndex < this._list.length) this.redrawItem(prevIndex);
            if (index >= 0 && index < this._list.length) this.redrawItem(index);
        }
    };

    const _Window_ItemCategory_refreshCursor = Window_ItemCategory.prototype._refreshCursor;
    Window_ItemCategory.prototype._refreshCursor = function() {
        _Window_ItemCategory_refreshCursor.call(this);
        syncRoundedCursorMask(this);
    };

    const _Window_ItemCategory_updateCursor = Window_ItemCategory.prototype._updateCursor;
    Window_ItemCategory.prototype._updateCursor = function() {
        _Window_ItemCategory_updateCursor.call(this);
        syncRoundedCursorMask(this);
    };

    // =========================================================================
    // 3. Cards de Itens Comprados (Window_ItemList) - Altura 130px + cornerRadius 14 + Roxo
    // =========================================================================

    const _Window_ItemList_initialize = Window_ItemList.prototype.initialize;
    Window_ItemList.prototype.initialize = function(rect) {
        _Window_ItemList_initialize.call(this, rect);
        if (TRANSPARENT_ITEM_CONTAINER) {
            this.opacity = 0;
            this.backOpacity = 0;
            this.frameVisible = false;
        }
    };

    Window_ItemList.prototype.itemHeight = function() {
        return ITEM_BOX_HEIGHT;
    };

    Window_ItemList.prototype.rowSpacing = function() {
        return 8;
    };

    Window_ItemList.prototype.colSpacing = function() {
        return 10;
    };

    Window_ItemList.prototype.drawItemBackground = function(index) {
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

    const _Window_ItemList_select = Window_ItemList.prototype.select;
    Window_ItemList.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_ItemList_select.call(this, index);
        if (prevIndex !== index && this.contentsBack && this._data) {
            if (prevIndex >= 0 && prevIndex < this._data.length) this.redrawItem(prevIndex);
            if (index >= 0 && index < this._data.length) this.redrawItem(index);
        }
    };

    Window_ItemList.prototype.drawItem = function(index) {
        const item = this.itemAt(index);
        if (!item) return;

        const numberWidth = this.numberWidth();
        const rect = this.itemLineRect(index);

        this.changePaintOpacity(this.isEnabled(item));

        const iconX = rect.x + ITEM_PADDING_LEFT;
        const iconY = rect.y + Math.floor((rect.height - ITEM_ICON_SIZE) / 2);
        drawScaledItemIcon(this, item.iconIndex, iconX, iconY, ITEM_ICON_SIZE);

        const textX = iconX + ITEM_ICON_SIZE + ITEM_ICON_TEXT_GAP;
        const textY = rect.y + Math.floor((rect.height - this.lineHeight()) / 2);
        const maxNameWidth = Math.max(40, rect.width - (textX - rect.x) - numberWidth - 16);

        this.resetTextColor();
        this.drawText(item.name, textX, textY, maxNameWidth, "left");

        if (this.needsNumber()) {
            this.drawText(":", rect.x + rect.width - numberWidth - 12, textY, numberWidth, "left");
            this.drawText($gameParty.numItems(item), rect.x + rect.width - numberWidth - 12, textY, numberWidth, "right");
        }

        this.changePaintOpacity(true);
    };

    const _Window_ItemList_refreshCursor = Window_ItemList.prototype._refreshCursor;
    Window_ItemList.prototype._refreshCursor = function() {
        _Window_ItemList_refreshCursor.call(this);
        syncRoundedCursorMask(this);
    };

    const _Window_ItemList_updateCursor = Window_ItemList.prototype._updateCursor;
    Window_ItemList.prototype._updateCursor = function() {
        _Window_ItemList_updateCursor.call(this);
        syncRoundedCursorMask(this);
    };

 // =========================================================================
    // 4. Aplicação, Largura Reduzida, HelpWindow Oculta e Confirmação na Batalha
    // =========================================================================

    const _Scene_Battle_createAllWindows = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function() {
        _Scene_Battle_createAllWindows.call(this);
        this.createBattleItemUseOverlay();
        this.createBattleItemUseConfirmWindow();
    };

    const _Scene_Battle_createHelpWindow = Scene_Battle.prototype.createHelpWindow;
    Scene_Battle.prototype.createHelpWindow = function() {
        _Scene_Battle_createHelpWindow.call(this);
        this._helpWindow.hide();
        this._helpWindow.visible = false;
        this._helpWindow.opacity = 0;
        this._helpWindow.backOpacity = 0;
        this._helpWindow.contentsOpacity = 0;
        this._helpWindow.frameVisible = false;
    };

    const _Scene_Battle_commandItem = Scene_Battle.prototype.commandItem;
    Scene_Battle.prototype.commandItem = function() {
        _Scene_Battle_commandItem.call(this);
        if (this._helpWindow) {
            this._helpWindow.hide();
            this._helpWindow.visible = false;
        }
    };

    Scene_Battle.prototype.itemWindowRect = function() {
        const ww = Math.min(1200, Graphics.boxWidth - 80);
        const wx = Math.floor((Graphics.boxWidth - ww) / 2);

        const visibleRows = 2;
        const rowSpacing = 8;
        const paddingTotal = $gameSystem.windowPadding() * 2;
        const desiredHeight = (visibleRows * ITEM_BOX_HEIGHT) + ((visibleRows - 1) * rowSpacing) + paddingTotal;

        const topLimit = 24;
        const maxBottom = Graphics.boxHeight - 16;
        const wh = Math.min(desiredHeight, maxBottom - topLimit);
        const wy = Math.min(topLimit, maxBottom - wh);

        return new Rectangle(wx, wy, ww, wh);
    };

    const _Window_BattleItem_show = Window_BattleItem.prototype.show;
    Window_BattleItem.prototype.show = function() {
        _Window_BattleItem_show.call(this);
        this.refresh();
    };

    // --- Camada de Desfoque (BlurFilter) + Escurecimento na Batalha ---
    Scene_Battle.prototype.createBattleItemUseOverlay = function() {
        this._battleItemBlurFilter = new PIXI.filters.BlurFilter();
        this._battleItemBlurFilter.blur = MODAL_BLUR_STRENGTH || 10;
        this._battleItemBlurFilter.quality = 4;
        this._battleItemBlurFilter.autoFit = true;

        this._battleItemBlurSprite = new Sprite();
        this._battleItemBlurSprite.visible = false;
        this._battleItemBlurSprite.filters = [this._battleItemBlurFilter];
        this.addChild(this._battleItemBlurSprite);

        this._battleItemDimSprite = new Sprite(new Bitmap(Graphics.width, Graphics.height));
        this._battleItemDimSprite.bitmap.fillAll("#000000");
        this._battleItemDimSprite.opacity = 70;
        this._battleItemDimSprite.visible = false;
        this.addChild(this._battleItemDimSprite);
    };

    Scene_Battle.prototype.showBattleItemUseOverlay = function() {
        if (!this._battleItemBlurSprite) return;

        const prevConfirmVisible = this._battleItemConfirmWindow ? this._battleItemConfirmWindow.visible : false;

        this._battleItemBlurSprite.visible = false;
        if (this._battleItemDimSprite) this._battleItemDimSprite.visible = false;
        if (this._battleItemConfirmWindow) this._battleItemConfirmWindow.visible = false;

        if (this._battleItemBlurSprite.bitmap) {
            this._battleItemBlurSprite.bitmap.destroy();
        }
        this._battleItemBlurSprite.bitmap = Bitmap.snap(this);
        this._battleItemBlurSprite.visible = true;
        if (this._battleItemDimSprite) this._battleItemDimSprite.visible = true;

        if (this._battleItemConfirmWindow) this._battleItemConfirmWindow.visible = prevConfirmVisible;
    };

    Scene_Battle.prototype.hideBattleItemUseOverlay = function() {
        if (this._battleItemBlurSprite) {
            this._battleItemBlurSprite.visible = false;
            if (this._battleItemBlurSprite.bitmap) {
                this._battleItemBlurSprite.bitmap.destroy();
                this._battleItemBlurSprite.bitmap = null;
            }
        }
        if (this._battleItemDimSprite) {
            this._battleItemDimSprite.visible = false;
        }
    };

    // --- Janela de Confirmação "Usar [Item]? Sim / Não" na Batalha ---
    Scene_Battle.prototype.createBattleItemUseConfirmWindow = function() {
        const ww = 600;
        const wh = 290;
        const wx = Math.floor((Graphics.width - ww) / 2);
        const wy = Math.floor((Graphics.height - wh) / 2);
        const rect = new Rectangle(wx, wy, ww, wh);

        this._battleItemConfirmWindow = new Window_ItemUseConfirm(rect);
        this._battleItemConfirmWindow.setHandler("yes", this.onBattleItemConfirmYes.bind(this));
        this._battleItemConfirmWindow.setHandler("no", this.onBattleItemConfirmCancel.bind(this));
        this._battleItemConfirmWindow.setHandler("cancel", this.onBattleItemConfirmCancel.bind(this));

        this.addChild(this._battleItemConfirmWindow);
    };

    // Intercepta a escolha do item na batalha para abrir a confirmação
    const _Scene_Battle_onItemOk = Scene_Battle.prototype.onItemOk;
    Scene_Battle.prototype.onItemOk = function() {
        const item = this._itemWindow.item();
        if (item) {
            this._pendingBattleItem = item;
            this._itemWindow.deactivate();
            this._battleItemConfirmWindow.setItem(item);
            this.showBattleItemUseOverlay();
            this._battleItemConfirmWindow.show();
            this._battleItemConfirmWindow.activate();
            return;
        }
        _Scene_Battle_onItemOk.call(this);
    };

    Scene_Battle.prototype.onBattleItemConfirmYes = function() {
        const item = this._pendingBattleItem || this._itemWindow.item();
        const action = BattleManager.inputtingAction();

        this._battleItemConfirmWindow.hide();
        this._battleItemConfirmWindow.deactivate();
        this.hideBattleItemUseOverlay();
        this._pendingBattleItem = null;

        if (item && action) {
            action.setItem(item.id);
            $gameParty.setLastItem(item);

            // Define o personagem principal (líder da party) como alvo direto
            const targetIndex = Math.max(0, $gameParty.members().indexOf($gameParty.leader()));
            action.setTarget(targetIndex);

            // Fecha a janela de itens e avança o turno sem abrir seleção de alvo
            this._itemWindow.hide();
            this._itemWindow.deactivate();
            this.selectNextCommand();
        } else {
            this._itemWindow.activate();
        }
    };

    Scene_Battle.prototype.onBattleItemConfirmCancel = function() {
        this._battleItemConfirmWindow.hide();
        this._battleItemConfirmWindow.deactivate();
        this.hideBattleItemUseOverlay();
        this._pendingBattleItem = null;
        this._itemWindow.activate();
    };

    const _Scene_Battle_terminate = Scene_Battle.prototype.terminate;
    Scene_Battle.prototype.terminate = function() {
        this.hideBattleItemUseOverlay();
        _Scene_Battle_terminate.call(this);
    };
})();
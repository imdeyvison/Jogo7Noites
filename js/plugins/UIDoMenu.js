/*:
 * @target MZ
 * @plugindesc Personaliza EXCLUSIVAMENTE a tela do Menu Principal (3 barrinhas): Foto, Nome, Nv, Barra de Vida, Botões Laterais, Contêiner Transparente e Destaque Roxo.
 * @author Deyvison
 *
 * @param --- FOTO DO PROTAGONISTA ---
 * @default
 *
 * @param faceScale
 * @text Escala da Foto (Face)
 * @desc Multiplicador de tamanho do rosto (1.0 = padrão 144x144, 1.15 = 20% maior).
 * @type number
 * @decimals 2
 * @min 0.50
 * @max 2.50
 * @default 1.15
 *
 * @param faceOffsetX
 * @text Ajuste Horizontal (X) da Foto
 * @desc Deslocamento horizontal do rosto em pixels (+ direita, - esquerda).
 * @type number
 * @min -300
 * @max 300
 * @default 8
 *
 * @param faceOffsetY
 * @text Ajuste Vertical (Y) da Foto
 * @desc Deslocamento vertical do rosto em pixels (+ desce, - sobe).
 * @type number
 * @min -300
 * @max 300
 * @default 0
 *
 * @param --- NOME DO PROTAGONISTA ---
 * @default
 *
 * @param nameFontSize
 * @text Tamanho da Fonte do Nome
 * @desc Tamanho da fonte do nome do personagem no menu (Padrão MZ: 26).
 * @type number
 * @min 12
 * @max 72
 * @default 34
 *
 * @param nameOffsetX
 * @text Ajuste Horizontal (X) do Nome
 * @desc Deslocamento horizontal do nome em pixels (+ direita, - esquerda).
 * @type number
 * @min -400
 * @max 400
 * @default 190
 *
 * @param nameOffsetY
 * @text Ajuste Vertical (Y) do Nome
 * @desc Deslocamento vertical do nome em pixels (+ desce, - sobe).
 * @type number
 * @min -200
 * @max 200
 * @default 16
 *
 * @param --- NÍVEL (NV) ---
 * @default
 *
 * @param levelFontSize
 * @text Tamanho da Fonte do Nível (Nv)
 * @desc Tamanho da fonte do rótulo "Nv" e do número do nível (Padrão MZ: 26).
 * @type number
 * @min 12
 * @max 72
 * @default 30
 *
 * @param levelOffsetX
 * @text Ajuste Horizontal (X) do Nível (Nv)
 * @desc Deslocamento horizontal do Nível em pixels (+ direita, - esquerda).
 * @type number
 * @min -400
 * @max 600
 * @default 190
 *
 * @param levelOffsetY
 * @text Ajuste Vertical (Y) do Nível (Nv)
 * @desc Deslocamento vertical do Nível em pixels (+ desce, - sobe).
 * @type number
 * @min -200
 * @max 200
 * @default 64
 *
 * @param --- BARRINHA DE VIDA E RÓTULO ---
 * @default
 *
 * @param gaugeWidth
 * @text Largura da Barrinha (HP/MP)
 * @desc Largura em pixels da barra de vida (Padrão MZ: 128).
 * @type number
 * @min 80
 * @max 900
 * @default 340
 *
 * @param gaugeHeight
 * @text Altura da Barrinha (HP/MP)
 * @desc Espessura/altura em pixels da barra de vida (Padrão MZ: 24).
 * @type number
 * @min 10
 * @max 100
 * @default 34
 *
 * @param gaugeOffsetX
 * @text Ajuste Horizontal (X) da Barrinha
 * @desc Deslocamento horizontal da barra de vida em pixels (+ direita, - esquerda).
 * @type number
 * @min -400
 * @max 800
 * @default 190
 *
 * @param gaugeOffsetY
 * @text Ajuste Vertical (Y) da Barrinha
 * @desc Deslocamento vertical da barra de vida em pixels (+ desce, - sobe).
 * @type number
 * @min -200
 * @max 200
 * @default 114
 *
 * @param labelFontSize
 * @text Tamanho da Fonte do Rótulo (Vida/HP)
 * @desc Tamanho da fonte da palavra "HP" ou "Vida" (Padrão MZ: 16).
 * @type number
 * @min 10
 * @max 60
 * @default 26
 *
 * @param labelOffsetY
 * @text Ajuste Vertical (Y) do Rótulo (Vida/HP)
 * @desc Ajuste fino vertical da palavra "Vida/HP" dentro da barra (+ desce, - sobe).
 * @type number
 * @min -100
 * @max 100
 * @default 0
 *
 * @param --- NÚMEROS DA BARRINHA DE VIDA ---
 * @default
 *
 * @param valueFontSize
 * @text Tamanho da Fonte dos Números
 * @desc Tamanho da fonte dos números da vida na barra (Padrão MZ: 24).
 * @type number
 * @min 12
 * @max 64
 * @default 30
 *
 * @param valueOffsetX
 * @text Ajuste Horizontal (X) dos Números
 * @desc Deslocamento horizontal dos números da vida (+ direita, - esquerda).
 * @type number
 * @min -300
 * @max 300
 * @default 0
 *
 * @param valueOffsetY
 * @text Ajuste Vertical (Y) dos Números
 * @desc Deslocamento vertical dos números da vida (+ desce, - sobe).
 * @type number
 * @min -200
 * @max 200
 * @default 0
 *
 * @param --- BOTÕES LATERAIS E BORDAS ARREDONDADAS ---
 * @default
 *
 * @param commandFontSize
 * @text Tamanho da Fonte dos Botões
 * @desc Tamanho da fonte dos itens laterais do menu (Padrão MZ: 26).
 * @type number
 * @min 14
 * @max 72
 * @default 34
 *
 * @param commandItemHeight
 * @text Altura de Cada Botão
 * @desc Altura em pixels de cada botão lateral do menu (Padrão MZ: 44).
 * @type number
 * @min 36
 * @max 150
 * @default 68
 *
 * @param commandSpacing
 * @text Espaçamento Entre Botões
 * @desc Espaço vertical em pixels entre um botão e outro (Padrão MZ: 8).
 * @type number
 * @min 0
 * @max 60
 * @default 12
 *
 * @param commandCornerRadius
 * @text Arredondamento das Bordas (px)
 * @desc Raio em pixels para arredondar os cantos dos botões, cards e janelas no Menu Principal.
 * @type number
 * @min 0
 * @max 60
 * @default 14
 *
 * @param transparentContainers
 * @text Contêineres Transparentes (Comandos e Status)?
 * @desc Se ON, oculta o fundo e a moldura externa das listas, exibindo apenas os cards arredondados.
 * @type boolean
 * @on Sim (Apenas os cards)
 * @off Não (Manter fundo das janelas)
 * @default true
 *
 * @help
 * ============================================================================
 * UI Exclusiva do Menu Principal (3 Barrinhas) - 1080p / 1600x1000
 * ============================================================================
 * Todas as regras deste plugin verificam SceneManager._scene instanceof Scene_Menu,
 * garantindo zero impacto na tela de batalha ou outras telas do jogo.
 */

(() => {
    "use strict";

    const pluginName = document.currentScript.src.match(/([^\/]+)\.js$/)[1];
    const parameters = PluginManager.parameters(pluginName);

    // Foto
    const faceScale = Number(parameters["faceScale"] || 1.15);
    const faceOffsetX = Number(parameters["faceOffsetX"] !== undefined ? parameters["faceOffsetX"] : 8);
    const faceOffsetY = Number(parameters["faceOffsetY"] || 0);

    // Nome
    const nameFontSize = Number(parameters["nameFontSize"] || 34);
    const nameOffsetX = Number(parameters["nameOffsetX"] !== undefined ? parameters["nameOffsetX"] : 190);
    const nameOffsetY = Number(parameters["nameOffsetY"] !== undefined ? parameters["nameOffsetY"] : 16);

    // Nível
    const levelFontSize = Number(parameters["levelFontSize"] || 30);
    const levelOffsetX = Number(parameters["levelOffsetX"] !== undefined ? parameters["levelOffsetX"] : 190);
    const levelOffsetY = Number(parameters["levelOffsetY"] !== undefined ? parameters["levelOffsetY"] : 64);

    // Barrinha e Rótulo
    const gaugeWidth = Number(parameters["gaugeWidth"] || 340);
    const gaugeHeight = Number(parameters["gaugeHeight"] || 34);
    const gaugeOffsetX = Number(parameters["gaugeOffsetX"] !== undefined ? parameters["gaugeOffsetX"] : 190);
    const gaugeOffsetY = Number(parameters["gaugeOffsetY"] !== undefined ? parameters["gaugeOffsetY"] : 114);
    const labelFontSize = Number(parameters["labelFontSize"] || 26);
    const labelOffsetY = Number(parameters["labelOffsetY"] || 0);

    // Números da Vida
    const valueFontSize = Number(parameters["valueFontSize"] || 30);
    const valueOffsetX = Number(parameters["valueOffsetX"] || 0);
    const valueOffsetY = Number(parameters["valueOffsetY"] || 0);

    // Botões Laterais, Bordas e Contêineres
    const commandFontSize = Number(parameters["commandFontSize"] || 34);
    const commandItemHeight = Number(parameters["commandItemHeight"] || 130);
    const commandSpacing = Number(parameters["commandSpacing"] || 12);
    const commandCornerRadius = Number(parameters["commandCornerRadius"] !== undefined ? parameters["commandCornerRadius"] : 14);
    const transparentContainers = String(parameters["transparentContainers"] || "true") === "true";

    // Trava de segurança: ativo SOMENTE na Scene_Menu
    const isInMenu = () => SceneManager._scene instanceof Scene_Menu;

    // Funções auxiliares de desenho arredondado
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

    // Desenha o card arredondado: tonalidade nativa quando inativo, roxo + borda branca quando selecionado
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

    // Mascara o cursor nativo do MZ para acompanhar o cornerRadius sem pontas quadradas
    const syncRoundedCursorMask = (win) => {
        if (!win._cursorSprite) return;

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

    // Arredonda janelas auxiliares (como Window_Gold) mantendo a tonalidade nativa original
    const applyRoundedWindowStyle = (win, margin = 2) => {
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
            mask.drawRoundedRect(rx, ry, rw, rh, commandCornerRadius);
            mask.endFill();

            const border = win._customWindowBorder;
            border.clear();
            border.lineStyle(2, 0xffffff, 0.35);
            border.drawRoundedRect(rx + 1, ry + 1, Math.max(1, rw - 2), Math.max(1, rh - 2), commandCornerRadius);
        };

        redrawMaskAndBorder();
    };

    // ========================================================================
    // 0. CONFIGURAÇÃO DOS CONTÊINERES NA SCENE_MENU
    // ========================================================================

    const _Scene_Menu_create = Scene_Menu.prototype.create;
    Scene_Menu.prototype.create = function() {
        _Scene_Menu_create.call(this);

        if (transparentContainers) {
            if (this._commandWindow) {
                this._commandWindow.opacity = 0;
                this._commandWindow.backOpacity = 0;
                this._commandWindow.frameVisible = false;
            }
            if (this._statusWindow) {
                this._statusWindow.opacity = 0;
                this._statusWindow.backOpacity = 0;
                this._statusWindow.frameVisible = false;
            }
        }

        if (this._goldWindow) {
            applyRoundedWindowStyle(this._goldWindow, 2);
        }
    };

    // ========================================================================
    // 1. FOTO DO PROTAGONISTA (Window_MenuStatus.drawItemImage)
    // ========================================================================

    const _Window_MenuStatus_drawItemImage = Window_MenuStatus.prototype.drawItemImage;
    Window_MenuStatus.prototype.drawItemImage = function(index) {
        if (!isInMenu()) {
            _Window_MenuStatus_drawItemImage.call(this, index);
            return;
        }

        const actor = this.actor(index);
        if (!actor) return;

        const bitmap = ImageManager.loadFace(actor.faceName());
        if (!bitmap.isReady()) {
            bitmap.addLoadListener(() => this.redrawItem(index));
            return;
        }

        const rect = this.itemRectWithPadding(index);
        const pw = ImageManager.faceWidth;
        const ph = ImageManager.faceHeight;
        const dw = Math.floor(pw * faceScale);
        const dh = Math.floor(ph * faceScale);

        const dx = rect.x + faceOffsetX;
        const centeredY = rect.y + Math.floor((rect.height - dh) / 2);
        const dy = Math.max(rect.y + 2, centeredY) + faceOffsetY;

        const sx = (actor.faceIndex() % 4) * pw;
        const sy = Math.floor(actor.faceIndex() / 4) * ph;

        this.contentsBack.blt(bitmap, sx, sy, pw, ph, dx, dy, dw, dh);
    };

    // ========================================================================
    // 2. LAYOUT DOS DADOS DO PERSONAGEM (NOME, NV E BARRAS - CLASSE OCULTA)
    // ========================================================================

    const _Window_MenuStatus_drawItemStatus = Window_MenuStatus.prototype.drawItemStatus;
    Window_MenuStatus.prototype.drawItemStatus = function(index) {
        if (!isInMenu()) {
            _Window_MenuStatus_drawItemStatus.call(this, index);
            return;
        }

        const actor = this.actor(index);
        if (!actor) return;

        const rect = this.itemRectWithPadding(index);
        const baseX = rect.x;
        const baseY = rect.y;

        this.placeActorName(actor, baseX + nameOffsetX, baseY + nameOffsetY);
        this.drawActorLevel(actor, baseX + levelOffsetX, baseY + levelOffsetY);
        // Classe ocultada no Menu Principal
        this.placeBasicGauges(actor, baseX + gaugeOffsetX, baseY + gaugeOffsetY);
    };

    const _Window_MenuStatus_drawActorLevel = Window_MenuStatus.prototype.drawActorLevel;
    Window_MenuStatus.prototype.drawActorLevel = function(actor, x, y) {
        if (!isInMenu()) {
            _Window_MenuStatus_drawActorLevel.call(this, actor, x, y);
            return;
        }

        this.contents.fontSize = levelFontSize;
        this.changeTextColor(ColorManager.systemColor());
        const label = TextManager.levelA;
        const labelWidth = this.textWidth(label) + 8;
        this.drawText(label, x, y, labelWidth);

        this.resetTextColor();
        this.contents.fontSize = levelFontSize;
        this.drawText(actor.level, x + labelWidth, y, 80, "left");
        this.resetFontSettings();
    };

    const _Window_MenuStatus_gaugeLineHeight = Window_MenuStatus.prototype.gaugeLineHeight;
    Window_MenuStatus.prototype.gaugeLineHeight = function() {
        const base = _Window_MenuStatus_gaugeLineHeight ? _Window_MenuStatus_gaugeLineHeight.call(this) : 24;
        return isInMenu() ? Math.max(base, gaugeHeight + 10) : base;
    };

    const _Window_MenuStatus_drawItemBackground = Window_MenuStatus.prototype.drawItemBackground;
    Window_MenuStatus.prototype.drawItemBackground = function(index) {
        if (isInMenu()) {
            drawRoundedItemBg(this, index);
            return;
        }
        _Window_MenuStatus_drawItemBackground.call(this, index);
    };

    const _Window_MenuStatus_select = Window_MenuStatus.prototype.select;
    Window_MenuStatus.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_MenuStatus_select.call(this, index);
        if (isInMenu() && prevIndex !== index && this.contentsBack) {
            if (prevIndex >= 0) this.redrawItem(prevIndex);
            if (index >= 0) this.redrawItem(index);
        }
    };

    const _Window_MenuStatus_activate = Window_MenuStatus.prototype.activate;
    Window_MenuStatus.prototype.activate = function() {
        _Window_MenuStatus_activate.call(this);
        if (isInMenu() && this.index() >= 0 && this.contentsBack) {
            this.redrawItem(this.index());
        }
    };

    const _Window_MenuStatus_deactivate = Window_MenuStatus.prototype.deactivate;
    Window_MenuStatus.prototype.deactivate = function() {
        const prevIndex = this.index();
        _Window_MenuStatus_deactivate.call(this);
        if (isInMenu() && prevIndex >= 0 && this.contentsBack) {
            this.redrawItem(prevIndex);
        }
    };

    const _Window_MenuStatus_refreshCursor = Window_MenuStatus.prototype._refreshCursor;
    Window_MenuStatus.prototype._refreshCursor = function() {
        _Window_MenuStatus_refreshCursor.call(this);
        if (isInMenu()) {
            syncRoundedCursorMask(this);
        }
    };

    const _Window_MenuStatus_updateCursor = Window_MenuStatus.prototype._updateCursor;
    Window_MenuStatus.prototype._updateCursor = function() {
        _Window_MenuStatus_updateCursor.call(this);
        if (isInMenu()) {
            syncRoundedCursorMask(this);
        }
    };

    // ========================================================================
    // 3. NOME DO PROTAGONISTA NO MENU (Sprite_Name)
    // ========================================================================

    const _Sprite_Name_bitmapWidth = Sprite_Name.prototype.bitmapWidth;
    Sprite_Name.prototype.bitmapWidth = function() {
        return isInMenu() ? 450 : _Sprite_Name_bitmapWidth.call(this);
    };

    const _Sprite_Name_bitmapHeight = Sprite_Name.prototype.bitmapHeight;
    Sprite_Name.prototype.bitmapHeight = function() {
        return isInMenu() ? Math.max(48, nameFontSize + 16) : _Sprite_Name_bitmapHeight.call(this);
    };

    const _Sprite_Name_fontSize = Sprite_Name.prototype.fontSize;
    Sprite_Name.prototype.fontSize = function() {
        return isInMenu() ? nameFontSize : _Sprite_Name_fontSize.call(this);
    };

    // ========================================================================
    // 4. BARRINHA DE VIDA, RÓTULO ("VIDA"/"HP") E NÚMEROS NO MENU (Sprite_Gauge)
    // ========================================================================

    const _Sprite_Gauge_bitmapWidth = Sprite_Gauge.prototype.bitmapWidth;
    Sprite_Gauge.prototype.bitmapWidth = function() {
        return isInMenu() ? gaugeWidth : _Sprite_Gauge_bitmapWidth.call(this);
    };

    const _Sprite_Gauge_bitmapHeight = Sprite_Gauge.prototype.bitmapHeight;
    Sprite_Gauge.prototype.bitmapHeight = function() {
        if (isInMenu()) {
            return Math.max(gaugeHeight + 24, valueFontSize + 24, labelFontSize + 24);
        }
        return _Sprite_Gauge_bitmapHeight.call(this);
    };

    const _Sprite_Gauge_gaugeHeight = Sprite_Gauge.prototype.gaugeHeight;
    Sprite_Gauge.prototype.gaugeHeight = function() {
        return isInMenu() ? Math.max(10, gaugeHeight - 12) : _Sprite_Gauge_gaugeHeight.call(this);
    };

    const _Sprite_Gauge_labelFontSize = Sprite_Gauge.prototype.labelFontSize;
    Sprite_Gauge.prototype.labelFontSize = function() {
        return isInMenu() ? labelFontSize : _Sprite_Gauge_labelFontSize.call(this);
    };

    const _Sprite_Gauge_valueFontSize = Sprite_Gauge.prototype.valueFontSize;
    Sprite_Gauge.prototype.valueFontSize = function() {
        return isInMenu() ? valueFontSize : _Sprite_Gauge_valueFontSize.call(this);
    };

    const _Sprite_Gauge_labelY = Sprite_Gauge.prototype.labelY;
    Sprite_Gauge.prototype.labelY = function() {
        if (isInMenu()) {
            const offset = this._statusType === "hp" ? labelOffsetY : 0;
            return Math.floor((this.bitmapHeight() - this.labelFontSize()) / 2) - 2 + offset;
        }
        return _Sprite_Gauge_labelY ? _Sprite_Gauge_labelY.call(this) : 0;
    };

    const _Sprite_Gauge_drawValue = Sprite_Gauge.prototype.drawValue;
    Sprite_Gauge.prototype.drawValue = function() {
        if (isInMenu()) {
            const currentValue = this.currentValue();
            const width = this.bitmapWidth() - 2;
            const height = this.bitmapHeight();

            const offsetX = this._statusType === "hp" ? valueOffsetX : 0;
            const offsetY = this._statusType === "hp" ? valueOffsetY : 0;
            const drawY = Math.floor((height - this.valueFontSize()) / 2) - 2 + offsetY;

            this.setupValueFont();
            this.bitmap.drawText(currentValue, offsetX, drawY, width, this.valueFontSize() + 8, "right");
            return;
        }
        _Sprite_Gauge_drawValue.call(this);
    };

    // ========================================================================
    // 5. BOTÕES LATERAIS DO MENU PRINCIPAL (Window_MenuCommand)
    // ========================================================================

    const _Window_MenuCommand_itemHeight = Window_MenuCommand.prototype.itemHeight;
    Window_MenuCommand.prototype.itemHeight = function() {
        return isInMenu() ? commandItemHeight : _Window_MenuCommand_itemHeight.call(this);
    };

    const _Window_MenuCommand_rowSpacing = Window_MenuCommand.prototype.rowSpacing;
    Window_MenuCommand.prototype.rowSpacing = function() {
        return isInMenu() ? commandSpacing : _Window_MenuCommand_rowSpacing.call(this);
    };

    const _Window_MenuCommand_resetFontSettings = Window_MenuCommand.prototype.resetFontSettings;
    Window_MenuCommand.prototype.resetFontSettings = function() {
        _Window_MenuCommand_resetFontSettings.call(this);
        if (isInMenu()) {
            this.contents.fontSize = commandFontSize;
        }
    };

    const _Window_MenuCommand_drawItem = Window_MenuCommand.prototype.drawItem;
    Window_MenuCommand.prototype.drawItem = function(index) {
        if (!isInMenu()) {
            _Window_MenuCommand_drawItem.call(this, index);
            return;
        }

        const rect = this.itemLineRect(index);
        const align = this.itemTextAlign();
        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));

        const textY = rect.y + Math.floor((rect.height - this.lineHeight()) / 2);
        this.drawText(this.commandName(index), rect.x, textY, rect.width, align);
    };

    const _Window_MenuCommand_drawItemBackground = Window_MenuCommand.prototype.drawItemBackground;
    Window_MenuCommand.prototype.drawItemBackground = function(index) {
        if (isInMenu()) {
            drawRoundedItemBg(this, index);
            return;
        }
        _Window_MenuCommand_drawItemBackground.call(this, index);
    };

    const _Window_MenuCommand_select = Window_MenuCommand.prototype.select;
    Window_MenuCommand.prototype.select = function(index) {
        const prevIndex = this.index();
        _Window_MenuCommand_select.call(this, index);
        if (isInMenu() && prevIndex !== index && this.contentsBack) {
            if (prevIndex >= 0) this.redrawItem(prevIndex);
            if (index >= 0) this.redrawItem(index);
        }
    };

    const _Window_MenuCommand_activate = Window_MenuCommand.prototype.activate;
    Window_MenuCommand.prototype.activate = function() {
        _Window_MenuCommand_activate.call(this);
        if (isInMenu() && this.index() >= 0 && this.contentsBack) {
            this.redrawItem(this.index());
        }
    };

    const _Window_MenuCommand_deactivate = Window_MenuCommand.prototype.deactivate;
    Window_MenuCommand.prototype.deactivate = function() {
        const prevIndex = this.index();
        _Window_MenuCommand_deactivate.call(this);
        if (isInMenu() && prevIndex >= 0 && this.contentsBack) {
            this.redrawItem(prevIndex);
        }
    };

    const _Window_MenuCommand_refreshCursor = Window_MenuCommand.prototype._refreshCursor;
    Window_MenuCommand.prototype._refreshCursor = function() {
        _Window_MenuCommand_refreshCursor.call(this);
        if (isInMenu()) {
            syncRoundedCursorMask(this);
        }
    };

    const _Window_MenuCommand_updateCursor = Window_MenuCommand.prototype._updateCursor;
    Window_MenuCommand.prototype._updateCursor = function() {
        _Window_MenuCommand_updateCursor.call(this);
        if (isInMenu()) {
            syncRoundedCursorMask(this);
        }
    };

    // Expõe as dimensões exatas dos botões do Menu Principal para sincronizar o botão Voltar
    Window_MenuCommand.prototype.getMenuButtonMetrics = function() {
        const rect = this.itemRect(0);
        return {
            width: rect.width,
            height: rect.height,
            radius: commandCornerRadius,
            spacing: commandSpacing
        };
    };
})();
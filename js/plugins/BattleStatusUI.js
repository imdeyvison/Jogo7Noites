/*:
 * @target MZ
 * @plugindesc Layout horizontal na batalha (Face na esquerda, Nome e Barras na direita) com sombra de demarcação em área total (1080p / UI 1600x1000).
 * @author Deyvison
 *
 * @param fullAreaShadow
 * @text Sombra em Área Total
 * @desc Faz a sombra de fundo preencher toda a área do personagem (100% da largura/altura disponível na janela).
 * @type boolean
 * @default true
 *
 * @param shadowOpacity
 * @text Opacidade da Sombra de Fundo
 * @desc Transparência da sombra que demarca o personagem (0 = invisível, 128 = padrão, 255 = totalmente opaca).
 * @type number
 * @min 0
 * @max 255
 * @default 160
 *
 * @param faceScale
 * @text Escala da Imagem do Personagem
 * @desc Multiplicador de tamanho do rosto (1.0 = padrão 144x144, 1.15 = 15% maior).
 * @type number
 * @decimals 2
 * @min 0.50
 * @max 2.50
 * @default 1.10
 *
 * @param faceOffsetX
 * @text Ajuste Horizontal (X) da Imagem
 * @desc Deslocamento horizontal do rosto em pixels (+ direita, - esquerda).
 * @type number
 * @min -200
 * @max 200
 * @default 4
 *
 * @param faceOffsetY
 * @text Ajuste Vertical (Y) da Imagem
 * @desc Deslocamento vertical do rosto em pixels (+ desce, - sobe).
 * @type number
 * @min -200
 * @max 200
 * @default 0
 *
 * @param rightColumnGap
 * @text Espaço entre Face e Textos
 * @desc Distância em pixels entre a borda direita da imagem e o início do Nome/Barras.
 * @type number
 * @min 0
 * @max 200
 * @default 16
 *
 * @param nameFontSize
 * @text Tamanho da Fonte do Nome
 * @desc Tamanho da fonte do nome do personagem na batalha (Padrão MZ: 26).
 * @type number
 * @min 12
 * @max 72
 * @default 34
 *
 * @param nameOffsetY
 * @text Ajuste Vertical (Y) do Nome
 * @desc Deslocamento vertical do nome em pixels (+ desce, - sobe).
 * @type number
 * @min -100
 * @max 100
 * @default 10
 *
 * @param gaugeWidth
 * @text Largura da Barrinha (HP/MP)
 * @desc Largura em pixels da barra de vida. Deixe 0 para preencher automaticamente todo o espaço à direita da face.
 * @type number
 * @min 0
 * @max 800
 * @default 0
 *
 * @param gaugeHeight
 * @text Altura da Barrinha (HP/MP)
 * @desc Espessura/altura em pixels da barra de vida (Padrão MZ: 24).
 * @type number
 * @min 10
 * @max 100
 * @default 34
 *
 * @param gaugeOffsetY
 * @text Ajuste Vertical (Y) das Barras
 * @desc Deslocamento vertical das barras abaixo do nome (+ desce, - sobe).
 * @type number
 * @min -100
 * @max 100
 * @default 14
 *
 * @param labelFontSize
 * @text Tamanho da Fonte do Rótulo (Vida/HP)
 * @desc Tamanho da fonte da palavra "HP" ou "Vida" ao lado da barra (Padrão MZ: 16).
 * @type number
 * @min 10
 * @max 60
 * @default 26
 *
 * @param valueFontSize
 * @text Tamanho da Fonte dos Números
 * @desc Tamanho da fonte do número da vida (ex: 150/150) na barra (Padrão MZ: 24).
 * @type number
 * @min 12
 * @max 64
 * @default 30
 *
 * @param valueOffsetX
 * @text Ajuste Horizontal (X) dos Números
 * @desc Deslocamento horizontal dos números da vida (+ empurra para a direita, - puxa para a esquerda).
 * @type number
 * @min -200
 * @max 200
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
 * @help
 * ============================================================================
 * Layout Lado a Lado + Sombra em Área Total na Batalha (1080p / 1600x1000)
 * ============================================================================
 * Faz a sombra de fundo preencher toda a área útil do personagem na batalha,
 * ajustando automaticamente a largura caso haja de 1 a 4 personagens ativos.
 */

(() => {
    const pluginName = document.currentScript.src.match(/([^\/]+)\.js$/)[1];
    const parameters = PluginManager.parameters(pluginName);

    const fullAreaShadow = parameters["fullAreaShadow"] !== "false";
    const shadowOpacity = Number(parameters["shadowOpacity"] !== undefined ? parameters["shadowOpacity"] : 160);
    const faceScale = Number(parameters["faceScale"] || 1.10);
    const faceOffsetX = Number(parameters["faceOffsetX"] || 4);
    const faceOffsetY = Number(parameters["faceOffsetY"] || 0);
    const rightColumnGap = Number(parameters["rightColumnGap"] || 16);
    const nameFontSize = Number(parameters["nameFontSize"] || 34);
    const nameOffsetY = Number(parameters["nameOffsetY"] || 10);
    const customGaugeWidth = Number(parameters["gaugeWidth"] || 0);
    const gaugeHeight = Number(parameters["gaugeHeight"] || 34);
    const gaugeOffsetY = Number(parameters["gaugeOffsetY"] || 14);
    const labelFontSize = Number(parameters["labelFontSize"] || 26);
    const valueFontSize = Number(parameters["valueFontSize"] || 30);
    const valueOffsetX = Number(parameters["valueOffsetX"] || 0);
    const valueOffsetY = Number(parameters["valueOffsetY"] || 0);

    const isInBattle = () => SceneManager._scene instanceof Scene_Battle;

    const getScaledFaceWidth = () => Math.floor(ImageManager.faceWidth * faceScale);
    const getRightColumnOffset = () => getScaledFaceWidth() + faceOffsetX + rightColumnGap;

    // ========================================================================
    // 1. SOMBRA DE DEMARCAÇÃO OCUPANDO TODA A ÁREA DO PERSONAGEM
    // ========================================================================

    // Ajusta o número de colunas ao total de personagens na batalha (1 a 4)
    const _Window_BattleStatus_maxCols = Window_BattleStatus.prototype.maxCols;
    Window_BattleStatus.prototype.maxCols = function() {
        if (fullAreaShadow && typeof $gameParty !== "undefined" && $gameParty) {
            const count = $gameParty.battleMembers().length;
            return Math.max(1, count);
        }
        return _Window_BattleStatus_maxCols.call(this);
    };

    // Faz o retângulo de cada personagem ocupar 100% da altura e largura da coluna
    const _Window_BattleStatus_itemRect = Window_BattleStatus.prototype.itemRect;
    Window_BattleStatus.prototype.itemRect = function(index) {
        if (fullAreaShadow) {
            const maxCols = this.maxCols();
            const itemWidth = Math.floor(this.innerWidth / maxCols);
            const itemHeight = this.innerHeight;
            const col = index % maxCols;
            const x = col * itemWidth - this.scrollBaseX();
            const y = 0 - this.scrollBaseY();
            // O último slot absorve qualquer pixel restante da divisão inteira
            const width = (col === maxCols - 1) ? (this.innerWidth - col * itemWidth) : itemWidth;
            return new Rectangle(x, y, width, itemHeight);
        }
        return _Window_BattleStatus_itemRect.call(this, index);
    };

    // Desenha a sombra escura cobrindo 100% do itemRect (sem bordas recortadas)
    const _Window_BattleStatus_drawItemBackground = Window_BattleStatus.prototype.drawItemBackground;
    Window_BattleStatus.prototype.drawItemBackground = function(index) {
        if (fullAreaShadow) {
            const rect = this.itemRect(index);
            const c1 = ColorManager.itemBackColor1();
            const c2 = ColorManager.itemBackColor2();
            this.contentsBack.paintOpacity = shadowOpacity;
            this.contentsBack.gradientFillRect(rect.x, rect.y, rect.width, rect.height, c1, c2, true);
            this.contentsBack.paintOpacity = 255;
            return;
        }
        _Window_BattleStatus_drawItemBackground.call(this, index);
    };

    // ========================================================================
    // 1.1 REMOVE A MARCAÇÃO AZUL (CURSOR DE SELEÇÃO) SOBRE O PROTAGONISTA
    // ========================================================================

    const _Window_BattleStatus_refreshCursor = Window_BattleStatus.prototype.refreshCursor;
    Window_BattleStatus.prototype.refreshCursor = function() {
        _Window_BattleStatus_refreshCursor.call(this);
        this.setCursorRect(0, 0, 0, 0);
        if (this._cursorSprite) {
            this._cursorSprite.visible = false;
        }
    };

    const _Window_BattleStatus_updateCursor = Window_BattleStatus.prototype._updateCursor;
    Window_BattleStatus.prototype._updateCursor = function() {
        _Window_BattleStatus_updateCursor.call(this);
        if (this._cursorSprite) {
            this._cursorSprite.visible = false;
        }
    };
    
    // ========================================================================
    // 2. IMAGEM DO PERSONAGEM (FACE) ALINHADA À ESQUERDA DO QUADRO
    // ========================================================================

    Window_BattleStatus.prototype.drawItemImage = function(index) {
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
    // 3. POSICIONAMENTO DO NOME E DAS BARRAS NA COLUNA DA DIREITA
    // ========================================================================

    Window_BattleStatus.prototype.placeActorName = function(actor, x, y) {
        const key = "actor%1-name".format(actor.actorId());
        const sprite = this.createInnerSprite(key, Sprite_Name);
        sprite.setup(actor);

        const rightX = x + getRightColumnOffset();
        const topY = y + nameOffsetY;
        sprite.move(rightX, topY);
        sprite.show();
    };

    Window_BattleStatus.prototype.placeBasicGauges = function(actor, x, y) {
        const rightX = x + getRightColumnOffset();
        const startY = y + nameOffsetY + nameFontSize + gaugeOffsetY;

        this.placeGauge(actor, "hp", rightX, startY);
        if ($dataSystem.optDisplayTp) {
            this.placeGauge(actor, "mp", rightX, startY + this.gaugeLineHeight());
            this.placeGauge(actor, "tp", rightX, startY + this.gaugeLineHeight() * 2);
        } else {
            this.placeGauge(actor, "mp", rightX, startY + this.gaugeLineHeight());
        }
    };

    // ========================================================================
    // 4. NOME DO PERSONAGEM (Sprite_Name)
    // ========================================================================

    const _Sprite_Name_bitmapWidth = Sprite_Name.prototype.bitmapWidth;
    Sprite_Name.prototype.bitmapWidth = function() {
        if (isInBattle()) {
            const scene = SceneManager._scene;
            if (scene && scene._statusWindow) {
                const rect = scene._statusWindow.itemRectWithPadding(0);
                return Math.max(160, rect.width - getRightColumnOffset() - 8);
            }
            return 300;
        }
        return _Sprite_Name_bitmapWidth.call(this);
    };

    const _Sprite_Name_bitmapHeight = Sprite_Name.prototype.bitmapHeight;
    Sprite_Name.prototype.bitmapHeight = function() {
        if (isInBattle()) {
            return Math.max(48, nameFontSize + 16);
        }
        return _Sprite_Name_bitmapHeight.call(this);
    };

    const _Sprite_Name_fontSize = Sprite_Name.prototype.fontSize;
    Sprite_Name.prototype.fontSize = function() {
        if (isInBattle()) {
            return nameFontSize;
        }
        return _Sprite_Name_fontSize.call(this);
    };

    // ========================================================================
    // 5. BARRINHA DE VIDA, RÓTULO ("VIDA"/"HP") E NÚMEROS (Sprite_Gauge)
    // ========================================================================

    const _Sprite_Gauge_bitmapWidth = Sprite_Gauge.prototype.bitmapWidth;
    Sprite_Gauge.prototype.bitmapWidth = function() {
        if (isInBattle()) {
            if (customGaugeWidth > 0) {
                return customGaugeWidth;
            }
            const scene = SceneManager._scene;
            if (scene && scene._statusWindow) {
                const rect = scene._statusWindow.itemRectWithPadding(0);
                const availableWidth = rect.width - getRightColumnOffset() - 12;
                return Math.max(140, availableWidth);
            }
            return 260;
        }
        return _Sprite_Gauge_bitmapWidth.call(this);
    };

    const _Sprite_Gauge_bitmapHeight = Sprite_Gauge.prototype.bitmapHeight;
    Sprite_Gauge.prototype.bitmapHeight = function() {
        if (isInBattle()) {
            return Math.max(gaugeHeight + 24, valueFontSize + 24, labelFontSize + 24);
        }
        return _Sprite_Gauge_bitmapHeight.call(this);
    };

    const _Sprite_Gauge_gaugeHeight = Sprite_Gauge.prototype.gaugeHeight;
    Sprite_Gauge.prototype.gaugeHeight = function() {
        if (isInBattle()) {
            return Math.max(10, gaugeHeight - 12);
        }
        return _Sprite_Gauge_gaugeHeight.call(this);
    };

    const _Sprite_Gauge_labelFontSize = Sprite_Gauge.prototype.labelFontSize;
    Sprite_Gauge.prototype.labelFontSize = function() {
        if (isInBattle()) {
            return labelFontSize;
        }
        return _Sprite_Gauge_labelFontSize.call(this);
    };

    const _Sprite_Gauge_valueFontSize = Sprite_Gauge.prototype.valueFontSize;
    Sprite_Gauge.prototype.valueFontSize = function() {
        if (isInBattle()) {
            return valueFontSize;
        }
        return _Sprite_Gauge_valueFontSize.call(this);
    };

    const _Sprite_Gauge_labelY = Sprite_Gauge.prototype.labelY;
    Sprite_Gauge.prototype.labelY = function() {
        if (isInBattle()) {
            return Math.floor((this.bitmapHeight() - this.labelFontSize()) / 2) - 2;
        }
        return _Sprite_Gauge_labelY ? _Sprite_Gauge_labelY.call(this) : 0;
    };

    const _Sprite_Gauge_drawValue = Sprite_Gauge.prototype.drawValue;
    Sprite_Gauge.prototype.drawValue = function() {
        if (isInBattle()) {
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
    // 6. ESPAÇAMENTO VERTICAL ENTRE BARRAS (Window_BattleStatus)
    // ========================================================================

    const _Window_BattleStatus_gaugeLineHeight = Window_BattleStatus.prototype.gaugeLineHeight;
    Window_BattleStatus.prototype.gaugeLineHeight = function() {
        const base = _Window_BattleStatus_gaugeLineHeight ? _Window_BattleStatus_gaugeLineHeight.call(this) : 24;
        return Math.max(base, gaugeHeight + 8);
    };
})();
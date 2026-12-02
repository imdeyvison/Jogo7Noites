/*:
 * @target MZ
 * @plugindesc Coloca os comandos da tela inicial na horizontal com altura de 130px e cornerRadius 14.
 * @author Assistente
 *
 * @param windowWidth
 * @text Largura Total da Janela
 * @desc Largura total que ocupará a barra com os 3 botões.
 * @type number
 * @default 960
 *
 * @param windowHeight
 * @text Altura da Caixa (Box)
 * @desc Altura dos botões/janela na tela inicial.
 * @type number
 * @default 130
 *
 * @param cornerRadius
 * @text Arredondamento (Corner Radius)
 * @desc Raio dos cantos arredondados dos botões.
 * @type number
 * @default 14
 *
 * @param bottomMargin
 * @text Margem Inferior
 * @desc Distância da parte de baixo da tela até os botões.
 * @type number
 * @default 60
 *
 * @param buttonSpacing
 * @text Espaçamento entre Botões
 * @desc Espaço horizontal (em pixels) entre cada botão.
 * @type number
 * @default 24
 *
 * @param fontSize
 * @text Tamanho da Fonte
 * @desc Tamanho do texto dentro dos botões.
 * @type number
 * @default 28
 *
 * @help CustomTitleHorizontal.js
 *
 * Este plugin transforma o menu vertical da tela de título do RPG Maker MZ
 * em botões horizontais lado a lado, com altura configurável (padrão 130)
 * e cantos arredondados (padrão 14).
 */

(() => {
    const pluginName = "CustomTitleHorizontal";
    const parameters = PluginManager.parameters(pluginName);

    const pWindowWidth   = Number(parameters["windowWidth"] || 960);
    const pWindowHeight  = Number(parameters["windowHeight"] || 130);
    const pCornerRadius  = Number(parameters["cornerRadius"] || 14);
    const pBottomMargin  = Number(parameters["bottomMargin"] || 30);
    const pButtonSpacing = Number(parameters["buttonSpacing"] || 24);
    const pFontSize      = Number(parameters["fontSize"] || 36);

    // =========================================================================
    // Helper para desenhar retângulo com cantos arredondados no Bitmap (Canvas)
    // =========================================================================
    Bitmap.prototype.fillRoundRect = function(x, y, width, height, radius, color) {
        const context = this.context;
        context.save();
        context.beginPath();
        context.moveTo(x + radius, y);
        context.lineTo(x + width - radius, y);
        context.quadraticCurveTo(x + width, y, x + width, y + radius);
        context.lineTo(x + width, y + height - radius);
        context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        context.lineTo(x + radius, y + height);
        context.quadraticCurveTo(x, y + height, x, y + height - radius);
        context.lineTo(x, y + radius);
        context.quadraticCurveTo(x, y, x + radius, y);
        context.closePath();
        context.fillStyle = color;
        context.fill();
        context.restore();
        this._baseTexture.update();
    };

    Bitmap.prototype.strokeRoundRect = function(x, y, width, height, radius, color, lineWidth) {
        const context = this.context;
        context.save();
        context.beginPath();
        context.moveTo(x + radius, y);
        context.lineTo(x + width - radius, y);
        context.quadraticCurveTo(x + width, y, x + width, y + radius);
        context.lineTo(x + width, y + height - radius);
        context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        context.lineTo(x + radius, y + height);
        context.quadraticCurveTo(x, y + height, x, y + height - radius);
        context.lineTo(x, y + radius);
        context.quadraticCurveTo(x, y, x + radius, y);
        context.closePath();
        context.strokeStyle = color;
        context.lineWidth = lineWidth;
        context.stroke();
        context.restore();
        this._baseTexture.update();
    };

    // =========================================================================
    // Ajuste do posicionamento e tamanho da janela na Scene_Title
    // =========================================================================
    Scene_Title.prototype.commandWindowRect = function() {
        const ww = Math.min(pWindowWidth, Graphics.boxWidth - 40);
        const wh = pWindowHeight;
        const wx = (Graphics.boxWidth - ww) / 2;
        const wy = Graphics.boxHeight - wh - pBottomMargin;
        return new Rectangle(wx, wy, ww, wh);
    };

    // =========================================================================
    // Modificações na Window_TitleCommand
    // =========================================================================
    const _Window_TitleCommand_initialize = Window_TitleCommand.prototype.initialize;
    Window_TitleCommand.prototype.initialize = function(rect) {
        _Window_TitleCommand_initialize.call(this, rect);
        this.opacity = 0;
        this.backOpacity = 0;
    };

    Window_TitleCommand.prototype.maxCols = function() {
        return (this._list && this._list.length > 0) ? this._list.length : 3;
    };

    const _Window_TitleCommand_makeCommandList = Window_TitleCommand.prototype.makeCommandList;
    Window_TitleCommand.prototype.makeCommandList = function() {
        _Window_TitleCommand_makeCommandList.call(this);
        this.createContents();
    };

    Window_TitleCommand.prototype.updatePadding = function() {
        this.padding = 0;
    };

    Window_TitleCommand.prototype.colSpacing = function() {
        return pButtonSpacing;
    };

    Window_TitleCommand.prototype.rowSpacing = function() {
        return 0;
    };

    Window_TitleCommand.prototype.itemHeight = function() {
        return this.innerHeight;
    };

    Window_TitleCommand.prototype.resetFontSettings = function() {
        Window_Command.prototype.resetFontSettings.call(this);
        this.contents.fontSize = pFontSize;
    };

    Window_TitleCommand.prototype.drawItemBackground = function(index) {
        const rect = this.itemRect(index);
        const isSelected = (this.index() === index);
        const isEnabled = this.isCommandEnabled(index);

        let bgColor = "rgba(18, 22, 33, 0.85)";
        let borderColor = "rgba(255, 255, 255, 0.35)";
        let borderWidth = 2;

        if (!isEnabled) {
            bgColor = "rgba(18, 22, 33, 0.45)";
            borderColor = "rgba(255, 255, 255, 0.15)";
        } else if (isSelected) {
            bgColor = "rgba(105, 45, 160, 0.95)";      // Roxo em destaque
            borderColor = "rgba(255, 255, 255, 1)";    // Borda branca
            borderWidth = 3;
        }

        const bx = rect.x + 2;
        const by = rect.y + 2;
        const bw = rect.width - 4;
        const bh = rect.height - 4;

        this.contentsBack.fillRoundRect(bx, by, bw, bh, pCornerRadius, bgColor);
        this.contentsBack.strokeRoundRect(bx, by, bw, bh, pCornerRadius, borderColor, borderWidth);
    };

    Window_TitleCommand.prototype.drawItem = function(index) {
        const rect = this.itemLineRect(index);
        const align = this.itemTextAlign();
        this.resetTextColor();
        this.changePaintOpacity(this.isCommandEnabled(index));
        this.drawText(this.commandName(index), rect.x, rect.y, rect.width, align);
    };

    Window_TitleCommand.prototype._refreshCursor = function() {
        this._cursorSprite.visible = false;
    };

    const _Window_TitleCommand_select = Window_TitleCommand.prototype.select;
    Window_TitleCommand.prototype.select = function(index) {
        const lastIndex = this.index();
        _Window_TitleCommand_select.call(this, index);
        if (lastIndex !== this.index() && this.contentsBack) {
            this.contentsBack.clear();
            this.drawAllItems();
        }
    };
})();
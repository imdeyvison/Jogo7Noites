/*:
 * @target MZ
 * @plugindesc Deixa o botão "Lutar" na batalha com a mesma proporção de altura dos botões "Resolver Questão" e "Item".
 * @author Deyvison
 *
 * @help
 * ============================================================================
 * Tamanho Personalizado para o Botão "Lutar" na Batalha
 * ============================================================================
 * Coloque este plugin ACIMA do fugir.js no Gerenciador de Plugins.
 */

(() => {
    const isTallPartyCommand = (symbol) => symbol === "fight" || symbol === "escape";

    // 1. Define a altura dobrada para "fight" (Lutar)
    const _partyCommandItemHeight = Window_PartyCommand.prototype.itemHeight;
    Window_PartyCommand.prototype.itemHeight = function(index) {
        const baseHeight = Window_Command.prototype.itemHeight.call(this);
        if (this._list && typeof index === "number" && this._list[index]) {
            if (this.commandSymbol(index) === "fight") {
                return Math.floor(baseHeight * 2.0);
            }
        }
        return _partyCommandItemHeight.call(this, index);
    };

    // 2. Recalcula o retângulo e o deslocamento Y considerando os botões altos acima
    Window_PartyCommand.prototype.itemRect = function(index) {
        const rect = Window_Selectable.prototype.itemRect.call(this, index);
        if (!this._list || typeof index !== "number" || !this._list[index]) {
            return rect;
        }

        const baseHeight = Window_Command.prototype.itemHeight.call(this);
        const extraHeight = Math.floor(baseHeight * 0.9);
        let offsetY = 0;

        for (let i = 0; i < index; i++) {
            if (this._list[i] && isTallPartyCommand(this.commandSymbol(i))) {
                offsetY += extraHeight;
            }
        }

        rect.y += offsetY;
        if (isTallPartyCommand(this.commandSymbol(index))) {
            rect.height = baseHeight + extraHeight;
        }
        return rect;
    };

    // 3. Centraliza verticalmente o texto "Lutar" dentro do botão maior
    const _partyCommandDrawItem = Window_PartyCommand.prototype.drawItem;
    Window_PartyCommand.prototype.drawItem = function(index) {
        if (this._list && this._list[index] && this.commandSymbol(index) === "fight") {
            const rect = this.itemLineRect(index);
            const align = this.itemTextAlign();
            this.resetTextColor();
            this.changePaintOpacity(this.isCommandEnabled(index));

            const lineH = this.lineHeight();
            const startY = rect.y + Math.floor((rect.height - lineH) / 2);

            this.drawText(this.commandName(index), rect.x, startY, rect.width, align);
        } else {
            _partyCommandDrawItem.call(this, index);
        }
    };
})();
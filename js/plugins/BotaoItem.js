/*:
 * @target MZ
 * @plugindesc Deixa o botão "Item" na batalha com o mesmo tamanho do botão "Resolver Questão".
 * @author Deyvison
 *
 * @help
 * ============================================================================
 * Tamanho Personalizado para o Botão "Item" na Batalha
 * ============================================================================
 * Coloque este plugin ABAIXO do plugin de Desafio Matemático no Gerenciador
 * de Plugins do RPG Maker MZ para que os cálculos de deslocamento (offsetY)
 * considerem ambos os botões aumentados.
 */

(() => {
    const isTallCommand = (symbol) => symbol === "item" || symbol === "mathQuestion";

    // 1. Define a altura dobrada para "item" (igual a "mathQuestion")
    const _actorCommandItemHeight = Window_ActorCommand.prototype.itemHeight;
    Window_ActorCommand.prototype.itemHeight = function(index) {
        const baseHeight = Window_Command.prototype.itemHeight.call(this);
        if (this._list && typeof index === "number" && this._list[index]) {
            if (isTallCommand(this.commandSymbol(index))) {
                return Math.floor(baseHeight * 2.0);
            }
        }
        return _actorCommandItemHeight.call(this, index);
    };

    // 2. Recalcula o retângulo e o deslocamento Y considerando todos os botões altos acima dele
    Window_ActorCommand.prototype.itemRect = function(index) {
        const rect = Window_Selectable.prototype.itemRect.call(this, index);
        if (!this._list || typeof index !== "number" || !this._list[index]) {
            return rect;
        }

        const baseHeight = Window_Command.prototype.itemHeight.call(this);
        const extraHeight = Math.floor(baseHeight * 0.9);
        let offsetY = 0;

        for (let i = 0; i < index; i++) {
            if (this._list[i] && isTallCommand(this.commandSymbol(i))) {
                offsetY += extraHeight;
            }
        }

        rect.y += offsetY;
        if (isTallCommand(this.commandSymbol(index))) {
            rect.height = baseHeight + extraHeight;
        }
        return rect;
    };

    // 3. Centraliza verticalmente o texto "Item" dentro do botão maior
    const _actorCommandDrawItem = Window_ActorCommand.prototype.drawItem;
    Window_ActorCommand.prototype.drawItem = function(index) {
        if (this._list && this._list[index] && this.commandSymbol(index) === "item") {
            const rect = this.itemLineRect(index);
            const align = this.itemTextAlign();
            this.resetTextColor();
            this.changePaintOpacity(this.isCommandEnabled(index));

            const lineH = this.lineHeight();
            const startY = rect.y + Math.floor((rect.height - lineH) / 2);

            this.drawText(this.commandName(index), rect.x, startY, rect.width, align);
        } else {
            _actorCommandDrawItem.call(this, index);
        }
    };
})();
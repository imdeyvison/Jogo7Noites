/*:
 * @target MZ
 * @plugindesc Altera cor, largura, altura, posição, fundo opaco, mapeia o botão voltar para ESC e mantém visível na batalha.
 * @author Deyvison
 *
 * @param scaleX
 * @text Escala Horizontal (Largura)
 * @desc Multiplicador de largura do botão (1.0 = padrão, 1.3 = 30% mais largo).
 * @type number
 * @decimals 2
 * @min 0.50
 * @max 5.00
 * @default 1.30
 *
 * @param scaleY
 * @text Escala Vertical (Altura)
 * @desc Multiplicador de altura do botão (1.0 = padrão, 1.8 = 80% mais alto/comprido).
 * @type number
 * @decimals 2
 * @min 0.50
 * @max 5.00
 * @default 1.80
 *
 * @param offsetX
 * @text Deslocamento Horizontal (X)
 * @desc Pixels para mover o botão (+ empurra para a direita, - puxa para a esquerda).
 * @type number
 * @min -500
 * @max 500
 * @default 24
 *
 * @param bgColor
 * @text Cor do Fundo Sólido (Hex)
 * @desc Cor opaca por trás do botão para eliminar a transparência (ex: #3a0d0d ou #000000).
 * @type string
 * @default #3a0d0d
 *
 * @param red
 * @text Vermelho (Red)
 * @desc Tonalidade vermelha (-255 a 255).
 * @type number
 * @min -255
 * @max 255
 * @default 180
 *
 * @param green
 * @text Verde (Green)
 * @desc Tonalidade verde (-255 a 255).
 * @type number
 * @min -255
 * @max 255
 * @default -60
 *
 * @param blue
 * @text Azul (Blue)
 * @desc Tonalidade azul (-255 a 255).
 * @type number
 * @min -255
 * @max 255
 * @default -60
 *
 * @param gray
 * @text Cinza (Gray)
 * @desc Intensidade de escala de cinza (0 a 255).
 * @type number
 * @min 0
 * @max 255
 * @default 0
 *
 * @help
 * ============================================================================
 * Botão Voltar (Cancel) como Tecla ESC + Visibilidade Persistente na Batalha
 * ============================================================================
 */

(() => {
    const pluginName = document.currentScript.src.match(/([^\/]+)\.js$/)[1];
    const parameters = PluginManager.parameters(pluginName);

    const scaleX = Number(parameters["scaleX"] || 1.3);
    const scaleY = Number(parameters["scaleY"] || 1.8);
    const offsetX = Number(parameters["offsetX"] !== undefined ? parameters["offsetX"] : 24);
    const bgColor = String(parameters["bgColor"] || "#3a0d0d");
    const red = Number(parameters["red"] || 0);
    const green = Number(parameters["green"] || 0);
    const blue = Number(parameters["blue"] || 0);
    const gray = Number(parameters["gray"] || 0);

    let virtualEscapeFrames = 0;

    // 1. Mantém o pulso da tecla "escape" ativo pelo tempo exato de 1 frame
    const _Input_update = Input.update;
    Input.update = function() {
        if (virtualEscapeFrames > 0) {
            this._currentState["escape"] = true;
            virtualEscapeFrames--;
        } else if (virtualEscapeFrames === 0) {
            this._currentState["escape"] = false;
            virtualEscapeFrames = -1;
        }
        _Input_update.call(this);
    };

    // 2. Mantém o botão "cancel" visível na Scene_Battle mesmo no menu Lutar/Fugir
    const _Scene_Battle_needsCancelButton = Scene_Battle.prototype.needsCancelButton;
    Scene_Battle.prototype.needsCancelButton = function() {
        // Mantém visível sempre que o jogador estiver escolhendo comandos ou respondendo questões
        if (this._partyCommandWindow?.active || this._actorCommandWindow?.active) {
            return true;
        }
        return _Scene_Battle_needsCancelButton.call(this);
    };

    // 3. Configura cor, escala e opacidade do botão "cancel"
    const _Sprite_Button_initialize = Sprite_Button.prototype.initialize;
    Sprite_Button.prototype.initialize = function(buttonType) {
        _Sprite_Button_initialize.call(this, buttonType);

        if (buttonType === "cancel") {
            this.setColorTone([red, green, blue, gray]);
            this.scale.set(scaleX, scaleY);
            this.opacity = 255;
        }
    };

    // 4. Corrige a área de clique (hitTest) considerando a escala aplicada
    const _Sprite_Button_hitTest = Sprite_Button.prototype.hitTest;
    Sprite_Button.prototype.hitTest = function(x, y) {
        if (this._buttonType === "cancel") {
            const w = (this.width || 96) * this.scale.x;
            const h = (this.height || 48) * this.scale.y;
            const rect = new Rectangle(
                -this.anchor.x * w,
                -this.anchor.y * h,
                w,
                h
            );
            return rect.contains(x, y);
        }
        return _Sprite_Button_hitTest.call(this, x, y);
    };

// Substitua o bloco 5 (Sprite_Button.prototype.onClick) no plugin do Botão Voltar por este:
const _Sprite_Button_onClick = Sprite_Button.prototype.onClick;
Sprite_Button.prototype.onClick = function() {
    if (this._buttonType === "cancel") {
        TouchInput.clear();

        // Se estiver na batalha com a janela de questão aberta, cancela APENAS a questão
        if (SceneManager._scene instanceof Scene_Battle) {
            const scene = SceneManager._scene;
            if (scene._mathQuestionWindow && scene._mathQuestionWindow.active) {
                scene._mathQuestionWindow.processCancel();
                return;
            }
        }

        // Nas demais telas/menus, dispara 1 único pulso da tecla ESC
        virtualEscapeFrames = 1;
        Input._currentState["escape"] = true;
        Input._latestButton = "escape";
        Input._pressedTime = 0;
        return;
    }
    _Sprite_Button_onClick.call(this);
};

    // 6. Garante que o botão fique clicável sempre que estiver visível na tela
    const _Sprite_Button_isClickEnabled = Sprite_Button.prototype.isClickEnabled;
    Sprite_Button.prototype.isClickEnabled = function() {
        if (this._buttonType === "cancel") {
            return this.worldVisible;
        }
        return _Sprite_Button_isClickEnabled.call(this);
    };

    // 7. Força a posição X e sincroniza o fundo sólido ATRÁS do botão a cada frame
    const _Sprite_Button_update = Sprite_Button.prototype.update;
    Sprite_Button.prototype.update = function() {
        _Sprite_Button_update.call(this);

        if (this._buttonType === "cancel") {
            const scaledWidth = (this.width || 96) * this.scale.x;
            this.x = (Graphics.boxWidth - scaledWidth - 4) + offsetX;

            if (this.parent) {
                if (!this._opaqueBg) {
                    const w = this.width || 96;
                    const h = this.height || 48;
                    const bitmap = new Bitmap(w - 6, h - 6);
                    bitmap.fillAll(bgColor);

                    this._opaqueBg = new Sprite(bitmap);
                    this._opaqueBg.scale.set(this.scale.x, this.scale.y);

                    const btnIndex = this.parent.getChildIndex(this);
                    this.parent.addChildAt(this._opaqueBg, btnIndex);
                }

                this._opaqueBg.x = this.x + (3 * this.scale.x);
                this._opaqueBg.y = this.y + (3 * this.scale.y);
                this._opaqueBg.scale.set(this.scale.x, this.scale.y);
                this._opaqueBg.visible = this.visible;
            }
        }
    };

    // 8. Impede o RPG Maker MZ de reduzir a opacidade para 192
    const _Sprite_Button_updateOpacity = Sprite_Button.prototype.updateOpacity;
    Sprite_Button.prototype.updateOpacity = function() {
        if (this._buttonType === "cancel") {
            this.opacity = 255;
        } else {
            _Sprite_Button_updateOpacity.call(this);
        }
    };
})();
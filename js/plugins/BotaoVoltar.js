/*:
 * @target MZ
 * @plugindesc Altera cor, largura, altura, posição horizontal e deixa o fundo do botão voltar (cancel) 100% opaco.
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
 * Cor, Dimensões, Posição e Fundo Opaco do Botão Voltar
 * ============================================================================
 * IMPORTANTE: Sempre que alterar os parâmetros ou atualizar o código,
 * abra o Gerenciador de Plugins no RPG Maker MZ, dê duplo clique neste
 * plugin, ajuste o valor no painel lateral e clique em OK.
 */

(() => {
    const pluginName = document.currentScript.src.match(/([^\/]+)\.js$/)[1];
    const parameters = PluginManager.parameters(pluginName);

    const scaleX = Number(parameters["scaleX"] || 1.4);
    const scaleY = Number(parameters["scaleY"] || 1.8);
    const offsetX = Number(parameters["offsetX"] !== undefined ? parameters["offsetX"] : 24);
    const bgColor = String(parameters["bgColor"] || "#3a0d0d");
    const red = Number(parameters["red"] || 0);
    const green = Number(parameters["green"] || 0);
    const blue = Number(parameters["blue"] || 0);
    const gray = Number(parameters["gray"] || 0);

    // 1. Configura cor, escala e opacidade do botão "cancel"
    const _Sprite_Button_initialize = Sprite_Button.prototype.initialize;
    Sprite_Button.prototype.initialize = function(buttonType) {
        _Sprite_Button_initialize.call(this, buttonType);

        if (buttonType === "cancel") {
            this.setColorTone([red, green, blue, gray]);
            this.scale.set(scaleX, scaleY);
            this.opacity = 255;
        }
    };

    // 2. Força a posição X e sincroniza o fundo sólido ATRÁS do botão a cada frame
    const _Sprite_Button_update = Sprite_Button.prototype.update;
    Sprite_Button.prototype.update = function() {
        _Sprite_Button_update.call(this);

        if (this._buttonType === "cancel") {
            // Calcula a posição base alinhada à direita + seu deslocamento manual (offsetX)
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

    // 3. Impede o RPG Maker MZ de reduzir a opacidade para 192
    const _Sprite_Button_updateOpacity = Sprite_Button.prototype.updateOpacity;
    Sprite_Button.prototype.updateOpacity = function() {
        if (this._buttonType === "cancel") {
            this.opacity = 255;
        } else {
            _Sprite_Button_updateOpacity.call(this);
        }
    };
})();
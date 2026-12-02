/*:
 * @target MZ
 * @plugindesc Botão voltar (cancel) como tecla ESC, com estilo vermelho bonito (gradiente e borda) sincronizado no Menu Principal.
 * @author Deyvison
 *
 * @param scaleX
 * @text Escala Horizontal Geral (Largura)
 * @desc Multiplicador de largura do botão nas demais telas (1.0 = padrão, 1.3 = 30% mais largo).
 * @type number
 * @decimals 2
 * @min 0.50
 * @max 5.00
 * @default 1.30
 *
 * @param scaleY
 * @text Escala Vertical Geral (Altura)
 * @desc Multiplicador de altura do botão nas demais telas (1.0 = padrão, 1.8 = 80% mais alto).
 * @type number
 * @decimals 2
 * @min 0.50
 * @max 5.00
 * @default 1.80
 *
 * @param offsetX
 * @text Deslocamento Horizontal Geral (X)
 * @desc Pixels para mover o botão nas demais telas (+ direita, - esquerda).
 * @type number
 * @min -500
 * @max 500
 * @default 24
 *
 * @param menuAlignColumn
 * @text Igualar aos Botões do Menu Principal
 * @desc Deixa o botão Voltar com o mesmo tamanho, posição na coluna e bordas arredondadas dos botões do Menu Principal.
 * @type boolean
 * @default true
 *
 * @param menuOffsetX
 * @text Ajuste Horizontal (X) Apenas no Menu
 * @desc Ajuste fino horizontal em pixels na coluna do Menu (+ direita, - esquerda).
 * @type number
 * @min -500
 * @max 500
 * @default 0
 *
 * @param menuOffsetY
 * @text Ajuste Vertical (Y) Apenas no Menu
 * @desc Ajuste fino vertical em pixels na coluna do Menu (+ desce, - sobe).
 * @type number
 * @min -800
 * @max 800
 * @default 0
 *
 * @param bgColor
 * @text Cor Principal do Fundo (Topo)
 * @desc Cor vermelha superior do gradiente (ex: #8b1a1a ou #9e1b1b).
 * @type string
 * @default #8b1a1a
 *
 * @param bgColorBottom
 * @text Cor Secundária do Fundo (Base)
 * @desc Cor vermelha inferior mais escura para o efeito degradê (ex: #3a0909).
 * @type string
 * @default #3a0909
 *
 * @param borderColor
 * @text Cor da Borda Arredondada
 * @desc Cor da linha de contorno do botão vermelho (ex: #e05a5a).
 * @type string
 * @default #e05a5a
 *
 * @param red
 * @text Vermelho Geral (Red)
 * @desc Tonalidade vermelha nas demais telas (-255 a 255).
 * @type number
 * @min -255
 * @max 255
 * @default 180
 *
 * @param green
 * @text Verde Geral (Green)
 * @desc Tonalidade verde nas demais telas (-255 a 255).
 * @type number
 * @min -255
 * @max 255
 * @default -60
 *
 * @param blue
 * @text Azul Geral (Blue)
 * @desc Tonalidade azul nas demais telas (-255 a 255).
 * @type number
 * @min -255
 * @max 255
 * @default -60
 *
 * @param gray
 * @text Cinza Geral (Gray)
 * @desc Intensidade de escala de cinza nas demais telas (0 a 255).
 * @type number
 * @min 0
 * @max 255
 * @default 0
 *
 * @help
 * ============================================================================
 * Botão Voltar (Cancel) Estilizado em Vermelho + Sincronizado no Menu
 * ============================================================================
 */

(() => {
    const pluginName = document.currentScript.src.match(/([^\/]+)\.js$/)[1];
    const parameters = PluginManager.parameters(pluginName);

    const scaleX = Number(parameters["scaleX"] || 1.3);
    const scaleY = Number(parameters["scaleY"] || 1.8);
    const offsetX = Number(parameters["offsetX"] !== undefined ? parameters["offsetX"] : 24);
    const menuAlignColumn = parameters["menuAlignColumn"] !== "false";
    const menuOffsetX = Number(parameters["menuOffsetX"] || 0);
    const menuOffsetY = Number(parameters["menuOffsetY"] || 0);
    const bgColor = String(parameters["bgColor"] || "#8b1a1a");
    const bgColorBottom = String(parameters["bgColorBottom"] || "#3a0909");
    const borderColor = String(parameters["borderColor"] || "#e05a5a");
    const red = Number(parameters["red"] || 0);
    const green = Number(parameters["green"] || 0);
    const blue = Number(parameters["blue"] || 0);
    const gray = Number(parameters["gray"] || 0);

    let virtualEscapeFrames = -1;

    const isInMenu = () => SceneManager._scene instanceof Scene_Menu;

    const traceRoundedRect = (ctx, x, y, w, h, r) => {
        const rad = Math.max(0, Math.min(r, Math.floor(w / 2), Math.floor(h / 2)));
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + w - rad, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
        ctx.lineTo(x + w, y + h - rad);
        ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
        ctx.lineTo(x + rad, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
    };

// Desenha o botão 100% vermelho com apenas a seta branca pura no centro (remove a caixa preta do ButtonSet)
const buildMenuCancelBitmap = (w, h, r, topColor, bottomColor, strokeCol, originalBmp, frameRect) => {
    const bmp = new Bitmap(w, h);
    const ctx = bmp.context;

    ctx.save();

    // 1. Preenchimento em degradê vermelho vertical em toda a extensão do botão
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, topColor);
    grad.addColorStop(1, bottomColor);
    traceRoundedRect(ctx, 1, 1, w - 2, h - 2, r);
    ctx.fillStyle = grad;
    ctx.fill();

    // 2. Reflexo/brilho sutil na metade superior
    const shineGrad = ctx.createLinearGradient(0, 1, 0, Math.floor(h * 0.5));
    shineGrad.addColorStop(0, "rgba(255, 255, 255, 0.16)");
    shineGrad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
    traceRoundedRect(ctx, 2, 2, w - 4, Math.floor(h * 0.5), r);
    ctx.fillStyle = shineGrad;
    ctx.fill();

    // 3. Borda externa arredondada
    traceRoundedRect(ctx, 1.5, 1.5, w - 3, h - 3, r);
    ctx.lineWidth = 2;
    ctx.strokeStyle = strokeCol;
    ctx.stroke();

    ctx.restore();
    bmp._baseTexture.update();

    // 4. Extrai APENAS a seta branca do ButtonSet (descartando o fundo preto)
    if (originalBmp && originalBmp.isReady() && frameRect && frameRect.width > 0) {
        const tempBmp = new Bitmap(frameRect.width, frameRect.height);
        tempBmp.blt(originalBmp, frameRect.x, frameRect.y, frameRect.width, frameRect.height, 0, 0);

        const tCtx = tempBmp.context;
        const imgData = tCtx.getImageData(0, 0, frameRect.width, frameRect.height);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
            const rCol = data[i];
            const gCol = data[i + 1];
            const bCol = data[i + 2];
            // Luminância do pixel: tudo que for escuro (caixa preta) fica 100% transparente
            const brightness = (rCol + gCol + bCol) / 3;
            if (brightness < 90) {
                data[i + 3] = 0;
            } else {
                // Suaviza as bordas da seta branca e deixa o preenchimento branco puro
                const alphaFactor = Math.min(1, (brightness - 90) / 110);
                data[i] = 255;
                data[i + 1] = 255;
                data[i + 2] = 255;
                data[i + 3] = Math.round(data[i + 3] * alphaFactor);
            }
        }

        tCtx.putImageData(imgData, 0, 0);
        tempBmp._baseTexture.update();

        const iconW = Math.floor(frameRect.width * Math.min(scaleX, 1.3));
        const iconH = Math.floor(frameRect.height * Math.min(scaleY, 1.3));
        const dx = Math.floor((w - iconW) / 2);
        const dy = Math.floor((h - iconH) / 2);
        bmp.blt(tempBmp, 0, 0, frameRect.width, frameRect.height, dx, dy, iconW, iconH);
    }

    return bmp;
};
    // 1. Pulso único da tecla ESC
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

    // Guarda o bitmap original do ButtonSet antes de qualquer troca no Menu
    const _Sprite_Button_loadButtonImage = Sprite_Button.prototype.loadButtonImage;
    Sprite_Button.prototype.loadButtonImage = function() {
        _Sprite_Button_loadButtonImage.call(this);
        if (this._buttonType === "cancel") {
            this._originalButtonBitmap = this.bitmap;
        }
    };

    // Evita o erro "ButtonSet image is too small" ao usar bitmap customizado no Menu
    const _Sprite_Button_checkBitmap = Sprite_Button.prototype.checkBitmap;
    Sprite_Button.prototype.checkBitmap = function() {
        if (this._buttonType === "cancel" && this._isUsingMenuCustomBitmap) {
            return;
        }
        _Sprite_Button_checkBitmap.call(this);
    };

    // 4. Corrige a área de clique (hitTest)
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

    // 5. Intercepta o clique no botão "cancel" e emula a tecla ESC
    const _Sprite_Button_onClick = Sprite_Button.prototype.onClick;
    Sprite_Button.prototype.onClick = function() {
        if (this._buttonType === "cancel") {
            TouchInput.clear();

            if (SceneManager._scene instanceof Scene_Battle) {
                const scene = SceneManager._scene;
                if (scene._mathQuestionWindow && scene._mathQuestionWindow.active) {
                    scene._mathQuestionWindow.processCancel();
                    return;
                }
            }

            virtualEscapeFrames = 1;
            Input._currentState["escape"] = true;
            Input._latestButton = "escape";
            Input._pressedTime = 0;
            return;
        }
        _Sprite_Button_onClick.call(this);
    };

    // 6. Garante que o botão fique clicável sempre que estiver visível
    const _Sprite_Button_isClickEnabled = Sprite_Button.prototype.isClickEnabled;
    Sprite_Button.prototype.isClickEnabled = function() {
        if (this._buttonType === "cancel") {
            return this.worldVisible;
        }
        return _Sprite_Button_isClickEnabled.call(this);
    };

    // 7. Impede o updateFrame padrão do MZ de cortar o bitmap customizado no Menu
    const _Sprite_Button_updateFrame = Sprite_Button.prototype.updateFrame;
    Sprite_Button.prototype.updateFrame = function() {
        if (this._buttonType === "cancel" && this._isUsingMenuCustomBitmap) {
            return;
        }
        _Sprite_Button_updateFrame.call(this);
        if (this._buttonType === "cancel" && !this._isUsingMenuCustomBitmap) {
            this._lastStandardFrame = this._frame.clone();
        }
    };

    // 8. Atualiza tamanho, posição e efeito visual
    const _Sprite_Button_update = Sprite_Button.prototype.update;
    Sprite_Button.prototype.update = function() {
        _Sprite_Button_update.call(this);

        if (this._buttonType === "cancel") {
            if (this._defaultY === undefined) {
                this._defaultY = this.y;
            }

            const scene = SceneManager._scene;

            if (menuAlignColumn && isInMenu() && scene._commandWindow) {
                if (this._opaqueBg) this._opaqueBg.visible = false;

                const cmdWin = scene._commandWindow;
                const metrics = typeof cmdWin.getMenuButtonMetrics === "function"
                    ? cmdWin.getMenuButtonMetrics()
                    : { width: cmdWin.innerWidth, height: cmdWin.itemHeight(), radius: 14, spacing: cmdWin.rowSpacing() };

                const targetW = metrics.width;
                const targetH = metrics.height;

                if (!this._menuBitmap || this._menuBitmap.width !== targetW || this._menuBitmap.height !== targetH) {
                    const origBmp = this._originalButtonBitmap || ImageManager.loadSystem("ButtonSet");
                    if (!origBmp.isReady()) return;

                    const frame = this._lastStandardFrame || new Rectangle(0, 0, 96, 48);
                    this._menuBitmap = buildMenuCancelBitmap(
                        targetW,
                        targetH,
                        metrics.radius,
                        bgColor,
                        bgColorBottom,
                        borderColor,
                        origBmp,
                        frame
                    );
                }

                this._isUsingMenuCustomBitmap = true;
                this.bitmap = this._menuBitmap;
                this.setFrame(0, 0, targetW, targetH);
                this.scale.set(1, 1);

                // Destaca suavemente o vermelho quando o mouse passa por cima ou pressiona
                if (this.isPressed()) {
                    this.setColorTone([45, 10, 10, 0]);
                } else if (this.isBeingTouched()) {
                    this.setColorTone([28, 8, 8, 0]);
                } else {
                    this.setColorTone([0, 0, 0, 0]);
                }

                this.x = cmdWin.x + cmdWin.padding + menuOffsetX;
                const lastItemRect = cmdWin.itemRect(cmdWin.maxItems() - 1);
                this.y = cmdWin.y + cmdWin.padding + lastItemRect.y + lastItemRect.height + metrics.spacing + menuOffsetY;
            } else {
                if (this._isUsingMenuCustomBitmap) {
                    this._isUsingMenuCustomBitmap = false;
                    if (this._originalButtonBitmap) {
                        this.bitmap = this._originalButtonBitmap;
                    }
                    this.setColorTone([red, green, blue, gray]);
                    this.updateFrame();
                }

                this.scale.set(scaleX, scaleY);
                const baseW = this.width || 96;
                const baseH = this.height || 48;
                const scaledWidth = baseW * this.scale.x;

                this.x = (Graphics.boxWidth - scaledWidth - 4) + offsetX;
                this.y = this._defaultY;

                if (this.parent) {
                    if (!this._opaqueBg) {
                        const bitmap = new Bitmap(baseW - 6, baseH - 6);
                        bitmap.fillAll(bgColorBottom);

                        this._opaqueBg = new Sprite(bitmap);
                        const btnIndex = this.parent.getChildIndex(this);
                        this.parent.addChildAt(this._opaqueBg, btnIndex);
                    }

                    this._opaqueBg.x = this.x + (3 * this.scale.x);
                    this._opaqueBg.y = this.y + (3 * this.scale.y);
                    this._opaqueBg.scale.set(this.scale.x, this.scale.y);
                    this._opaqueBg.visible = this.visible;
                }
            }
        }
    };

    // 9. Mantém opacidade 255
    const _Sprite_Button_updateOpacity = Sprite_Button.prototype.updateOpacity;
    Sprite_Button.prototype.updateOpacity = function() {
        if (this._buttonType === "cancel") {
            this.opacity = 255;
        } else {
            _Sprite_Button_updateOpacity.call(this);
        }
    };
})();
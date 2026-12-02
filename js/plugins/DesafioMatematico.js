/*:
 * @target MZ
 * @plugindesc Sistema de desafios matemáticos - Etapa 2 (box da pergunta com altura automática + grade 2x2)
 * @author Deyvison
 *
 * @param cornerRadius
 * @text Arredondamento dos Boxes (px)
 * @type number
 * @min 0
 * @max 60
 * @default 14
 * @desc Raio dos cantos arredondados da janela, da pergunta e das alternativas (padrão: 14).
 *
 * @param darkenOpacity
 * @text Escurecimento do Fundo (0.0 a 0.9)
 * @type number
 * @decimals 2
 * @min 0.00
 * @max 0.90
 * @default 0.40
 * @desc Quanto escurecer os boxes mantendo a tonalidade original (0.00 = padrão MZ, 0.40 = mais escuro/menos transparente).
 *
 * @param answerSpacing
 * @text Espaçamento Entre Alternativas (px)
 * @type number
 * @min 0
 * @max 30
 * @default 10
 * @desc Espaço horizontal e vertical em pixels entre os cards das alternativas na grade 2x2.
 *
 * @param answerHeight
 * @text Altura de Cada Card de Alternativa (px)
 * @type number
 * @min 48
 * @max 160
 * @default 88
 * @desc Altura em pixels de cada card na grade (A, B, C, D) para acomodar 2 a 3 linhas de texto.
 *
 * @help
 * Adiciona o comando "Resolver Questão" ao menu de batalha, seleciona
 * automaticamente o inimigo ativo e ajusta a altura do box da pergunta
 * dinamicamente conforme o número de linhas do enunciado, mantendo as
 * alternativas A, B, C e D em grade 2x2 sem sobreposição.
 */

(() => {
    "use strict";

    const pluginName = document.currentScript.src.match(/([^\/]+)\.js$/)[1];
    const parameters = PluginManager.parameters(pluginName);

    const CORNER_RADIUS  = parameters["cornerRadius"] !== undefined ? Number(parameters["cornerRadius"]) : 14;
    const DARKEN_OPACITY = parameters["darkenOpacity"] !== undefined ? Number(parameters["darkenOpacity"]) : 0.40;
    const ANSWER_SPACING = parameters["answerSpacing"] !== undefined ? Number(parameters["answerSpacing"]) : 10;
    const ANSWER_HEIGHT  = parameters["answerHeight"] !== undefined ? Number(parameters["answerHeight"]) : 88;

    // ============================================================
    // HELPERS VISUAIS (ARREDONDAMENTO + ESCURECIMENTO + MÁSCARA)
    // ============================================================

    function traceRoundedRect(ctx, x, y, rw, rh, radius) {
        const rad = Math.max(0, Math.min(radius, Math.floor(rw / 2), Math.floor(rh / 2)));
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + rw, y, x + rw, y + rh, rad);
        ctx.arcTo(x + rw, y + rh, x, y + rh, rad);
        ctx.arcTo(x, y + rh, x, y, rad);
        ctx.arcTo(x, y, x + rw, y, rad);
        ctx.closePath();
    }

    function syncRoundedMathShell(win, margin = 2) {
        if (!win) return;

        win.frameVisible = false;
        win.backOpacity = 255;

        const w = win.width;
        const h = win.height;
        if (w <= 0 || h <= 0) return;

        if (!win._mathWindowMask) {
            win._mathWindowMask = new PIXI.Graphics();
            win.addChild(win._mathWindowMask);
            win.mask = win._mathWindowMask;
        }

        if (!win._mathDarkenOverlay) {
            win._mathDarkenOverlay = new PIXI.Graphics();
            const backIndex = win._backSprite ? win.children.indexOf(win._backSprite) : 0;
            win.addChildAt(win._mathDarkenOverlay, Math.max(0, backIndex + 1));
        }

        if (!win._mathWindowBorder) {
            win._mathWindowBorder = new PIXI.Graphics();
            win.addChild(win._mathWindowBorder);
        }

        if (win._lastMathShellW !== w || win._lastMathShellH !== h || win._lastMathShellM !== margin) {
            win._lastMathShellW = w;
            win._lastMathShellH = h;
            win._lastMathShellM = margin;

            const rx = margin;
            const ry = margin;
            const rw = Math.max(1, w - margin * 2);
            const rh = Math.max(1, h - margin * 2);

            win._mathWindowMask.clear();
            win._mathWindowMask.beginFill(0xffffff);
            win._mathWindowMask.drawRoundedRect(rx, ry, rw, rh, CORNER_RADIUS);
            win._mathWindowMask.endFill();

            win._mathDarkenOverlay.clear();
            if (DARKEN_OPACITY > 0) {
                win._mathDarkenOverlay.beginFill(0x080a12, DARKEN_OPACITY);
                win._mathDarkenOverlay.drawRoundedRect(rx, ry, rw, rh, CORNER_RADIUS);
                win._mathDarkenOverlay.endFill();
            }

            win._mathWindowBorder.clear();
            win._mathWindowBorder.lineStyle(2, 0xffffff, 0.35);
            win._mathWindowBorder.drawRoundedRect(rx + 1, ry + 1, Math.max(1, rw - 2), Math.max(1, rh - 2), CORNER_RADIUS);
        }
    }

    function syncRoundedMathCursor(win) {
        if (!win || !win._cursorSprite) return;

        const w = win._cursorRect.width;
        const h = win._cursorRect.height;
        if (w <= 0 || h <= 0) return;

        if (!win._mathRoundedCursorMask) {
            win._mathRoundedCursorMask = new PIXI.Graphics();
            win._cursorSprite.addChild(win._mathRoundedCursorMask);
            win._cursorSprite.mask = win._mathRoundedCursorMask;
        }

        if (win._lastMathMaskW !== w || win._lastMathMaskH !== h) {
            win._lastMathMaskW = w;
            win._lastMathMaskH = h;
            win._mathRoundedCursorMask.clear();
            win._mathRoundedCursorMask.beginFill(0xffffff);
            win._mathRoundedCursorMask.drawRoundedRect(0, 0, w, h, CORNER_RADIUS);
            win._mathRoundedCursorMask.endFill();
        }
    }

    // ============================================================
    // COMANDO "RESOLVER QUESTÃO"
    // ============================================================

    const _makeCommandList = Window_ActorCommand.prototype.makeCommandList;
    Window_ActorCommand.prototype.makeCommandList = function() {
        _makeCommandList.call(this);
        this.addCommand("Resolver Questão", "mathQuestion", true);
    };

    const _actorCommandItemHeight = Window_ActorCommand.prototype.itemHeight;
    Window_ActorCommand.prototype.itemHeight = function(index) {
        const baseHeight = _actorCommandItemHeight.call(this);
        if (this._list && typeof index === "number" && this._list[index]) {
            if (this.commandSymbol(index) === "mathQuestion") {
                return Math.floor(baseHeight * 2.0);
            }
        }
        return baseHeight;
    };

    const _actorCommandItemRect = Window_ActorCommand.prototype.itemRect;
    Window_ActorCommand.prototype.itemRect = function(index) {
        const rect = _actorCommandItemRect.call(this, index);
        if (!this._list || typeof index !== "number" || !this._list[index]) {
            return rect;
        }

        const baseHeight = _actorCommandItemHeight.call(this);
        const extraHeight = Math.floor(baseHeight * 0.9);
        let offsetY = 0;

        for (let i = 0; i < index; i++) {
            if (this._list[i] && this.commandSymbol(i) === "mathQuestion") {
                offsetY += extraHeight;
            }
        }

        rect.y += offsetY;
        if (this.commandSymbol(index) === "mathQuestion") {
            rect.height = baseHeight + extraHeight;
        }
        return rect;
    };

    const _actorCommandDrawItem = Window_ActorCommand.prototype.drawItem;
    Window_ActorCommand.prototype.drawItem = function(index) {
        if (this._list && this._list[index] && this.commandSymbol(index) === "mathQuestion") {
            const rect = this.itemLineRect(index);
            const align = this.itemTextAlign();
            this.resetTextColor();
            this.changePaintOpacity(this.isCommandEnabled(index));

            const lineH = this.lineHeight();
            const espacoEntreLinhas = Math.floor(lineH * 0.95);
            const alturaTotalTexto = lineH + espacoEntreLinhas;
            const startY = rect.y + Math.floor((rect.height - alturaTotalTexto) / 2);

            this.drawText("Resolver", rect.x, startY, rect.width, align);
            this.drawText("Questão", rect.x, startY + espacoEntreLinhas, rect.width, align);
        } else {
            _actorCommandDrawItem.call(this, index);
        }
    };

    // ============================================================
    // JANELA DA QUESTÃO (BOX DINÂMICO + GRADE 2x2 MULTILINHA)
    // ============================================================

    function Window_MathQuestion() {
        this.initialize(...arguments);
    }

    Window_MathQuestion.prototype = Object.create(Window_Command.prototype);
    Window_MathQuestion.prototype.constructor = Window_MathQuestion;

    Window_MathQuestion.prototype.initialize = function(rect) {
        this._question = "";
        this._answers = [];
        this._correctAnswer = 0;
        this._cachedQuestionHeight = 140;

        Window_Command.prototype.initialize.call(this, rect);
        syncRoundedMathShell(this, 2);
    };

    Window_MathQuestion.prototype.update = function() {
        Window_Command.prototype.update.call(this);
        syncRoundedMathShell(this, 2);
    };

    Window_MathQuestion.prototype._refreshCursor = function() {
        Window_Command.prototype._refreshCursor.call(this);
        syncRoundedMathCursor(this);
    };

    Window_MathQuestion.prototype._updateCursor = function() {
        Window_Command.prototype._updateCursor.call(this);
        syncRoundedMathCursor(this);
    };

    // Calcula a altura exata necessária para o enunciado sem invadir as alternativas
    Window_MathQuestion.prototype.recalculateLayoutHeight = function() {
        this.resetFontSettings();
        const availableWidth = Math.max(200, this.innerWidth - 32);
        const lines = this.wrapTextLines(this._question, availableWidth);
        const lineCount = Math.max(2, lines.length);

        // Cada linha usa lineHeight() + margem superior/inferior interna de 28px
        const computedQuestionH = lineCount * this.lineHeight() + 28;
        this._cachedQuestionHeight = Math.max(Math.floor(this.lineHeight() * 3.0), computedQuestionH);

        // Altura total da janela: box da pergunta + gap (14px) + 2 linhas de alternativas + paddings
        const gridTotalHeight = (ANSWER_HEIGHT * 2) + ANSWER_SPACING;
        const desiredWindowHeight = this._cachedQuestionHeight + 14 + gridTotalHeight + (this.padding * 2) + 4;

        // Limita à altura máxima segura da tela para não cobrir totalmente o HUD inferior
        const maxSafeHeight = Math.max(360, Graphics.boxHeight - 230);
        const finalWindowHeight = Math.min(desiredWindowHeight, maxSafeHeight);

        if (this.height !== finalWindowHeight) {
            this.height = finalWindowHeight;
            this.createContents();
            syncRoundedMathShell(this, 2);
        }
    };

    Window_MathQuestion.prototype.setQuestion = function(questionData) {
        this._question = questionData.question;
        this._answers = questionData.answers;
        this._correctAnswer = questionData.correct;

        this.recalculateLayoutHeight();
        this.refresh();
        this.select(1);
    };

    Window_MathQuestion.prototype.makeCommandList = function() {
        this.addCommand(this._question, "question", false);
        this.addCommand("A) " + (this._answers[0] || ""), "answer", true);
        this.addCommand("B) " + (this._answers[1] || ""), "answer", true);
        this.addCommand("C) " + (this._answers[2] || ""), "answer", true);
        this.addCommand("D) " + (this._answers[3] || ""), "answer", true);
    };

    // ============================================================
    // GEOMETRIA EM GRADE 2x2 E NAVEGAÇÃO DIRECIONAL
    // ============================================================

    Window_MathQuestion.prototype.maxCols = function() {
        return 2;
    };

    Window_MathQuestion.prototype.questionBoxHeight = function() {
        return this._cachedQuestionHeight || Math.floor(this.lineHeight() * 4.0);
    };

    Window_MathQuestion.prototype.itemHeight = function(index) {
        if (index === 0) {
            return this.questionBoxHeight();
        }
        return ANSWER_HEIGHT;
    };

    Window_MathQuestion.prototype.itemRect = function(index) {
        const questionH = this.questionBoxHeight();
        const totalW = this.innerWidth;

        if (index === 0) {
            return new Rectangle(0, 0, totalW, questionH);
        }

        const ansIdx = index - 1;
        const col = ansIdx % 2;
        const row = Math.floor(ansIdx / 2);

        const colWidth = Math.floor((totalW - ANSWER_SPACING) / 2);
        const x = col * (colWidth + ANSWER_SPACING);
        const y = questionH + 14 + row * (ANSWER_HEIGHT + ANSWER_SPACING);
        const width = col === 1 ? (totalW - x) : colWidth;

        return new Rectangle(x, y, width, ANSWER_HEIGHT);
    };

    Window_MathQuestion.prototype.hitTest = function(x, y) {
        if (this._list && this.innerRect.contains(x, y)) {
            const cx = x - this.padding;
            const cy = y - this.padding;
            for (let i = 1; i < this.maxItems(); i++) {
                const rect = this.itemRect(i);
                if (cx >= rect.x && cx < rect.x + rect.width && cy >= rect.y && cy < rect.y + rect.height) {
                    return i;
                }
            }
        }
        return -1;
    };

    Window_MathQuestion.prototype.cursorRight = function(wrap) {
        const idx = this.index();
        if (idx === 1 || idx === 3) {
            this.smoothSelect(idx + 1);
        } else if (wrap && (idx === 2 || idx === 4)) {
            this.smoothSelect(idx - 1);
        }
    };

    Window_MathQuestion.prototype.cursorLeft = function(wrap) {
        const idx = this.index();
        if (idx === 2 || idx === 4) {
            this.smoothSelect(idx - 1);
        } else if (wrap && (idx === 1 || idx === 3)) {
            this.smoothSelect(idx + 1);
        }
    };

    Window_MathQuestion.prototype.cursorDown = function(wrap) {
        const idx = this.index();
        if (idx === 1 || idx === 2) {
            this.smoothSelect(idx + 2);
        } else if (wrap && (idx === 3 || idx === 4)) {
            this.smoothSelect(idx - 2);
        }
    };

    Window_MathQuestion.prototype.cursorUp = function(wrap) {
        const idx = this.index();
        if (idx === 3 || idx === 4) {
            this.smoothSelect(idx - 2);
        } else if (wrap && (idx === 1 || idx === 2)) {
            this.smoothSelect(idx + 2);
        }
    };

    Window_MathQuestion.prototype.drawItemBackground = function(index) {
        if (!this.contentsBack || !this._list || index < 0 || index >= this._list.length) return;

        const rect = this.itemRect(index);
        if (!rect || rect.width <= 0 || rect.height <= 0) return;

        const x = rect.x + 2;
        const y = rect.y + 2;
        const w = Math.max(1, rect.width - 4);
        const h = Math.max(1, rect.height - 4);

        const ctx = this.contentsBack.context;
        ctx.save();

        traceRoundedRect(ctx, x, y, w, h, CORNER_RADIUS);

        if (index === 0) {
            const c1 = ColorManager.itemBackColor1();
            const c2 = ColorManager.itemBackColor2();
            const grad = ctx.createLinearGradient(x, y, x, y + h);
            grad.addColorStop(0, c1);
            grad.addColorStop(1, c2);
            ctx.fillStyle = grad;
            ctx.fill();

            ctx.fillStyle = `rgba(8, 10, 18, ${Math.min(0.85, DARKEN_OPACITY + 0.15)})`;
            ctx.fill();

            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.30)";
            ctx.stroke();
        } else {
            const isSelected = this.active && index === this.index();

            if (isSelected) {
                ctx.fillStyle = "rgba(105, 45, 160, 0.96)";
                ctx.fill();
            } else {
                const c1 = ColorManager.itemBackColor1();
                const c2 = ColorManager.itemBackColor2();
                const grad = ctx.createLinearGradient(x, y, x, y + h);
                grad.addColorStop(0, c1);
                grad.addColorStop(1, c2);
                ctx.fillStyle = grad;
                ctx.fill();

                if (DARKEN_OPACITY > 0) {
                    ctx.fillStyle = `rgba(8, 10, 18, ${DARKEN_OPACITY})`;
                    ctx.fill();
                }
            }

            ctx.lineWidth = isSelected ? 3 : 1.5;
            ctx.strokeStyle = isSelected ? "rgba(255, 255, 255, 1)" : "rgba(255, 255, 255, 0.30)";
            ctx.stroke();
        }

        ctx.restore();
        this.contentsBack._baseTexture.update();
    };

    Window_MathQuestion.prototype.select = function(index) {
        const prevIndex = this.index();
        Window_Command.prototype.select.call(this, index);
        if (prevIndex !== index && this.contentsBack && this._list) {
            if (prevIndex >= 0 && prevIndex < this._list.length) this.redrawItem(prevIndex);
            if (index >= 0 && index < this._list.length) this.redrawItem(index);
        }
    };

    // ============================================================
    // QUEBRA DE LINHA AUTOMÁTICA PARA PERGUNTA E ALTERNATIVAS
    // ============================================================

    Window_MathQuestion.prototype.wrapTextLines = function(text, maxWidth) {
        if (!text) return [];
        const rawParagraphs = String(text).split("\n");
        const lines = [];

        for (const paragraph of rawParagraphs) {
            const words = paragraph.split(" ");
            let currentLine = "";

            for (let i = 0; i < words.length; i++) {
                const word = words[i];
                const testLine = currentLine ? currentLine + " " + word : word;
                const testWidth = this.textSizeEx(testLine).width;

                if (testWidth > maxWidth && currentLine !== "") {
                    lines.push(currentLine);
                    currentLine = word;
                } else {
                    currentLine = testLine;
                }
            }
            lines.push(currentLine);
        }

        return lines;
    };

    Window_MathQuestion.prototype.wrapText = function(text, maxWidth) {
        return this.wrapTextLines(text, maxWidth).join("\n");
    };

    Window_MathQuestion.prototype.drawItem = function(index) {
        if (index === 0) {
            const rect = this.itemRect(0);
            this.resetFontSettings();

            const innerX = rect.x + 16;
            const innerW = Math.max(100, rect.width - 32);
            const lines = this.wrapTextLines(this._question, innerW);
            const formattedText = lines.join("\n");

            const totalTextH = lines.length * this.lineHeight();
            const topY = rect.y + Math.max(10, Math.floor((rect.height - totalTextH) / 2));

            this.drawTextEx(formattedText, innerX, topY, innerW);
        } else {
            const rect = this.itemRect(index);
            this.resetFontSettings();
            this.changePaintOpacity(this.isCommandEnabled(index));

            const innerX = rect.x + 16;
            const innerW = Math.max(40, rect.width - 32);
            const lines = this.wrapTextLines(this.commandName(index), innerW);

            const lineStep = lines.length >= 3
                ? Math.floor(this.lineHeight() * 0.78)
                : Math.floor(this.lineHeight() * 0.88);
            const totalTextH = lines.length > 0
                ? (lines.length - 1) * lineStep + this.lineHeight()
                : this.lineHeight();

            const startY = rect.y + Math.max(4, Math.floor((rect.height - totalTextH) / 2));

            for (let i = 0; i < lines.length; i++) {
                this.drawText(lines[i], innerX, startY + i * lineStep, innerW, "left");
            }
        }
    };

    Window_MathQuestion.prototype.isCancelEnabled = function() {
        return Window_Command.prototype.isCancelEnabled.call(this);
    };

    // ============================================================
    // CRIA A JANELA NA BATALHA
    // ============================================================

    const _createAllWindows = Scene_Battle.prototype.createAllWindows;
    Scene_Battle.prototype.createAllWindows = function() {
        _createAllWindows.call(this);
        this.createMathQuestionWindow();
    };

    Scene_Battle.prototype.createMathQuestionWindow = function() {
        const width = 1350;
        const height = 430;
        const x = (Graphics.boxWidth - width) / 2;
        const y = 20;

        const rect = new Rectangle(x, y, width, height);
        this._mathQuestionWindow = new Window_MathQuestion(rect);
        this._mathQuestionWindow.hide();
        this._mathQuestionWindow.deactivate();

        this._mathQuestionWindow.setHandler("answer", this.onMathAnswer.bind(this));
        this._mathQuestionWindow.setHandler("cancel", this.onMathCancel.bind(this));

        this.addWindow(this._mathQuestionWindow);
    };

    // ============================================================
    // LIGA O BOTÃO À JANELA E SELECIONA AUTOMATICAMENTE O INIMIGO
    // ============================================================

    const _createActorCommandWindow = Scene_Battle.prototype.createActorCommandWindow;
    Scene_Battle.prototype.createActorCommandWindow = function() {
        _createActorCommandWindow.call(this);
        this._actorCommandWindow.setHandler("mathQuestion", this.commandMathQuestion.bind(this));
    };

    Scene_Battle.prototype.commandMathQuestion = function() {
        const aliveEnemies = $gameTroop.aliveMembers();
        const enemy = aliveEnemies.length > 0 ? aliveEnemies[0] : null;

        if (!enemy) {
            this._actorCommandWindow.show();
            this._actorCommandWindow.activate();
            return;
        }

        this._mathTarget = enemy;
        const enemyId = enemy.enemyId();
        const questions = BancoQuestoes[enemyId];

        if (!questions || questions.length === 0) {
            console.error("Não existem questões cadastradas para o inimigo ID:", enemyId);
            $gameMessage.add("Este inimigo ainda não possui questões cadastradas!");
            this._actorCommandWindow.show();
            this._actorCommandWindow.activate();
            return;
        }

        const randomIndex = Math.floor(Math.random() * questions.length);
        const question = questions[randomIndex];

        if (this._enemyWindow) {
            this._enemyWindow.hide();
            this._enemyWindow.deactivate();
        }

        this._actorCommandWindow.hide();
        this._actorCommandWindow.deactivate();

        this._mathQuestionWindow.setQuestion(question);
        this._mathQuestionWindow.show();
        this._mathQuestionWindow.activate();
        this._mathQuestionWindow.select(1);
    };

    // ============================================================
    // VERIFICA A RESPOSTA
    // ============================================================

    Scene_Battle.prototype.onMathAnswer = function() {
        const index = this._mathQuestionWindow.index();
        const answerIndex = index - 1;
        const actor = BattleManager.actor();
        const enemy = this._mathTarget;

        if (answerIndex === this._mathQuestionWindow._correctAnswer) {
            $gameMessage.add("Resposta correta!");
            $gameMessage.add("CRÍTICO! Ataque matemático!");

            if (actor && enemy && !enemy.isDead()) {
                const action = new Game_Action(actor);
                action.setSkill(4);
                action.setTarget(enemy.index());
                actor.setAction(0, action);
                actor.setLastTarget(enemy);

                BattleManager._actionForcedBattler = actor;
                BattleManager._inputting = false;
                BattleManager.processForcedAction();
            }
        } else {
            $gameMessage.add("Resposta incorreta!");
            $gameMessage.add("O inimigo aproveitou a oportunidade!");

            if (actor && enemy && !actor.isDead()) {
                const skillId = enemy.attackSkillId();
                const action = new Game_Action(enemy);
                action.setSkill(skillId);
                action.setTarget(actor.index());
                enemy.setAction(0, action);

                BattleManager._actionForcedBattler = enemy;
                BattleManager._inputting = false;
                BattleManager.processForcedAction();
            }
        }

        this._mathQuestionWindow.hide();
        this._mathQuestionWindow.deactivate();
        this._actorCommandWindow.hide();
        this._actorCommandWindow.deactivate();
    };

    Scene_Battle.prototype.onMathCancel = function() {
        this._mathQuestionWindow.hide();
        this._mathQuestionWindow.deactivate();
        this._actorCommandWindow.show();
        this._actorCommandWindow.activate();
    };

    const _needsCancelButton = Scene_Battle.prototype.needsCancelButton;
    Scene_Battle.prototype.needsCancelButton = function() {
        if (this._mathQuestionWindow && this._mathQuestionWindow.active) {
            return true;
        }
        return _needsCancelButton.call(this);
    };

    const _createCancelButton = Scene_Battle.prototype.createCancelButton;
    Scene_Battle.prototype.createCancelButton = function() {
        _createCancelButton.call(this);
        if (this._cancelButton) {
            const _oldClickHandler = this._cancelButton._clickHandler;
            this._cancelButton.setClickHandler(() => {
                if (this._mathQuestionWindow && this._mathQuestionWindow.active) {
                    this._mathQuestionWindow.processCancel();
                } else if (_oldClickHandler) {
                    _oldClickHandler();
                }
            });
        }
    };

    Scene_Battle.prototype.fecharJanelaQuestao = function() {
        if (this._mathQuestionWindow && (this._mathQuestionWindow.visible || this._mathQuestionWindow.active)) {
            this.onMathCancel();
        }
    };

    const _Scene_Battle_startPartyCommandSelection = Scene_Battle.prototype.startPartyCommandSelection;
    Scene_Battle.prototype.startPartyCommandSelection = function() {
        _Scene_Battle_startPartyCommandSelection.call(this);

        if (this._mathQuestionWindow) {
            this._mathQuestionWindow.hide();
            this._mathQuestionWindow.deactivate();
        }
    };

    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function() {
        _Scene_Battle_update.call(this);

        if (this._mathQuestionWindow && this._mathQuestionWindow.visible) {
            if (this._actorCommandWindow && this._actorCommandWindow.visible) {
                this._actorCommandWindow.hide();
            }
            if (this._enemyWindow && this._enemyWindow.visible) {
                this._enemyWindow.hide();
            }
        }
    };
})();
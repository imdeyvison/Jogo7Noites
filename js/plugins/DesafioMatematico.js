/*:
 * @target MZ
 * @plugindesc Sistema de desafios matemáticos - Etapa 2
 * @author Deyvison
 *
 * @help
 * Adiciona o comando "Resolver Questão"
 * ao menu de batalha.
 */

(() => {

    // ============================================================
    // COMANDO "RESOLVER QUESTÃO"
    // ============================================================

    const _makeCommandList =
        Window_ActorCommand.prototype.makeCommandList;

    Window_ActorCommand.prototype.makeCommandList = function() {

        _makeCommandList.call(this);

        this.addCommand(
            "Resolver Questão",
            "mathQuestion",
            true
        );
    };

    // ============================================================
    // BOTÃO "RESOLVER QUESTÃO" EM 2 LINHAS E MAIS ALTO
    // ============================================================

    const _actorCommandItemHeight = Window_ActorCommand.prototype.itemHeight;
    Window_ActorCommand.prototype.itemHeight = function(index) {
        const baseHeight = _actorCommandItemHeight.call(this);
        if (this._list && typeof index === "number" && this._list[index]) {
            if (this.commandSymbol(index) === "mathQuestion") {
                return Math.floor(baseHeight * 2.0); // Altura ideal para 2 linhas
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

            // AJUSTE AQUI A DISTÂNCIA ENTRE AS PALAVRAS:
            // Valores menores (ex: 0.65) aproximam; valores maiores (ex: 0.95) afastam.
            const espacoEntreLinhas = Math.floor(lineH * 0.95);

            // Mantém o conjunto das 2 palavras centralizado verticalmente no botão
            const alturaTotalTexto = lineH + espacoEntreLinhas;
            const startY = rect.y + Math.floor((rect.height - alturaTotalTexto) / 2);

            this.drawText("Resolver", rect.x, startY, rect.width, align);
            this.drawText("Questão", rect.x, startY + espacoEntreLinhas, rect.width, align);
        } else {
            _actorCommandDrawItem.call(this, index);
        }
    };

    // ============================================================
    // JANELA DA QUESTÃO
    // ============================================================

    function Window_MathQuestion() {
        this.initialize(...arguments);
    }

    Window_MathQuestion.prototype =
        Object.create(Window_Command.prototype);

    Window_MathQuestion.prototype.constructor =
        Window_MathQuestion;

    Window_MathQuestion.prototype.initialize = function(rect) {

        this._question = "";
        this._answers = [];
        this._correctAnswer = 0;
    
        Window_Command.prototype.initialize.call(
            this,
            rect
        );
    };

    Window_MathQuestion.prototype.setQuestion =
    function(questionData) {

        this._question =
            questionData.question;

        this._answers =
            questionData.answers;

        this._correctAnswer =
            questionData.correct;

        // Reconstrói os comandos da janela
        this.refresh();

        this.select(1);
    };

    Window_MathQuestion.prototype.makeCommandList =
    function() {

        this.addCommand(
            this._question,
            "question",
            false
        );

        this.addCommand(
            "A) " + this._answers[0],
            "answer",
            true
        );

        this.addCommand(
            "B) " + this._answers[1],
            "answer",
            true
        );

        this.addCommand(
            "C) " + this._answers[2],
            "answer",
            true
        );

        this.addCommand(
            "D) " + this._answers[3],
            "answer",
            true
        );
    };

    // ============================================================
    // MODIFICAÇÕES PARA SUPORTAR MULTILINHAS (APENAS 3 MÉTODOS)
    // ============================================================

    // 1. Define altura do item 0 (pergunta) como 8 linhas
    Window_MathQuestion.prototype.itemHeight = function(index) {
        if (index === 0) {
            return this.lineHeight() * 8;
        }
        return Window_Selectable.prototype.itemHeight.call(this);
    };

    // 2. Reposiciona as opções (A, B, C, D) logo abaixo das 8 linhas da pergunta
    Window_MathQuestion.prototype.itemRect = function(index) {
        const rect = Window_Selectable.prototype.itemRect.call(this, index);
        if (index > 0) {
            rect.y = (this.lineHeight() * 8) + (index - 1) * this.lineHeight();
            rect.height = this.lineHeight();
        }
        return rect;
    };

    // 3. Função que quebra a linha automaticamente e desenha a pergunta
    Window_MathQuestion.prototype.drawItem = function(index) {
        if (index === 0) {
            const rect = this.itemLineRect(index);
            this.resetFontSettings();
            
            // Insere quebras de linha (\n) para não ultrapassar a largura da janela
            const formattedText = this.wrapText(this._question, rect.width);
            
            this.drawTextEx(formattedText, rect.x, rect.y, rect.width);
        } else {
            Window_Command.prototype.drawItem.call(this, index);
        }
    };

    // Método auxiliar para calcular e inserir \n onde o texto ultrapassar a largura
    Window_MathQuestion.prototype.wrapText = function(text, maxWidth) {
        if (!text) return "";
        const words = text.split(" ");
        let currentLine = "";
        let result = "";

        for (let i = 0; i < words.length; i++) {
            const testLine = currentLine ? currentLine + " " + words[i] : words[i];
            const testWidth = this.textSizeEx(testLine).width;

            if (testWidth > maxWidth && currentLine !== "") {
                result += currentLine + "\n";
                currentLine = words[i];
            } else {
                currentLine = testLine;
            }
        }
        result += currentLine;
        return result;
    };

    // Garante que o botão de voltar na tela reconheça que esta janela pode ser cancelada
    Window_MathQuestion.prototype.isCancelEnabled = function() {
        return Window_Command.prototype.isCancelEnabled.call(this);
    };

    // ============================================================
    // CRIA A JANELA NA BATALHA
    // ============================================================

    const _createAllWindows =
        Scene_Battle.prototype.createAllWindows;

    Scene_Battle.prototype.createAllWindows =
        function() {

            _createAllWindows.call(this);

            this.createMathQuestionWindow();
        };

    Scene_Battle.prototype.createMathQuestionWindow =
        function() {

            const width = 1350;
            const height = 550;

            const x =
                (Graphics.boxWidth - width) / 2;

            const y = 20;

            const rect = new Rectangle(
                x,
                y,
                width,
                height
            );

            this._mathQuestionWindow =
                new Window_MathQuestion(rect);

            this._mathQuestionWindow.hide();

            this._mathQuestionWindow.deactivate();

            this._mathQuestionWindow.setHandler(
                "answer",
                this.onMathAnswer.bind(this)
            );

            this._mathQuestionWindow.setHandler(
                "cancel",
                this.onMathCancel.bind(this)
            );

            this.addWindow(
                this._mathQuestionWindow
            );
        };

    // ============================================================
    // LIGA O BOTÃO À JANELA
    // ============================================================

    const _createActorCommandWindow =
        Scene_Battle.prototype.createActorCommandWindow;

    Scene_Battle.prototype.createActorCommandWindow =
        function() {

            _createActorCommandWindow.call(this);

            this._actorCommandWindow.setHandler(
                "mathQuestion",
                this.commandMathQuestion.bind(this)
            );
        };

    // ============================================================
    // ABRE A QUESTÃO
    // ============================================================

    Scene_Battle.prototype.commandMathQuestion =
    function() {

        // Esconde o menu de comandos do protagonista
        this._actorCommandWindow.deactivate();
        this._actorCommandWindow.hide();

        // Indica que estamos selecionando o alvo
        this._mathSelectingTarget = true;

        // Guarda os handlers originais
        this._mathEnemyOkHandler =
            this._enemyWindow._handlers["ok"];

        this._mathEnemyCancelHandler =
            this._enemyWindow._handlers["cancel"];

        // Define os handlers temporários
        this._enemyWindow.setHandler(
            "ok",
            this.onMathEnemyOk.bind(this)
        );

        this._enemyWindow.setHandler(
            "cancel",
            this.onMathEnemyCancel.bind(this)
        );

        // IMPORTANTE:
        // No RPG Maker MZ o método é startEnemySelection()
        this.startEnemySelection();
    };

    // ============================================================
    // INIMIGO SELECIONADO
    // ============================================================

    Scene_Battle.prototype.onMathEnemyOk =
    function() {

        // =====================================================
        // PEGA O INIMIGO SELECIONADO
        // =====================================================

        const enemy =
            this._enemyWindow.enemy();

        // Guarda o inimigo
        this._mathTarget =
            enemy;

        // =====================================================
        // DESCOBRE O ID DO INIMIGO
        // =====================================================

        const enemyId =
            enemy.enemyId();

        console.log(
            "Inimigo selecionado:",
            enemy.name()
        );

        console.log(
            "ID do inimigo:",
            enemyId
        );

        // =====================================================
        // BUSCA O BANCO DE QUESTÕES
        // =====================================================

        const questions =
            BancoQuestoes[enemyId];

        console.log(
            "BANCO COMPLETO DO INIMIGO:",
            questions
        );

        // =====================================================
        // VERIFICA SE EXISTEM QUESTÕES
        // =====================================================

        if (!questions || questions.length === 0) {

            console.error(
                "Não existem questões cadastradas para o inimigo ID:",
                enemyId
            );

            $gameMessage.add(
                "Este inimigo ainda não possui questões cadastradas!"
            );

            return;
        }

        // =====================================================
        // SORTEIA UMA QUESTÃO DO BANCO DO INIMIGO
        // =====================================================

        const randomIndex = Math.floor(
            Math.random() * questions.length
        );

        const question = questions[randomIndex];

        console.log(
            "Banco do inimigo:",
            enemyId
        );

        console.log(
            "Quantidade de questões:",
            questions.length
        );

        console.log(
            "Índice sorteado:",
            randomIndex
        );

        console.log(
            "Questão sorteada:",
            question.question
        );

        // =====================================================
        // FECHA A SELEÇÃO DE INIMIGO
        // =====================================================

        this._enemyWindow.hide();

        this._enemyWindow.deactivate();

        // =====================================================
        // RESTAURA OS HANDLERS
        // =====================================================

        this._enemyWindow.setHandler(
            "ok",
            this._mathEnemyOkHandler
        );

        this._enemyWindow.setHandler(
            "cancel",
            this._mathEnemyCancelHandler
        );

        // =====================================================
        // ENVIA A QUESTÃO PARA A JANELA
        // =====================================================

        this._mathQuestionWindow.setQuestion(
            question
        );

        // =====================================================
        // GARANTE QUE OS BOTÕES DE COMANDO FIQUEM OCULTOS
        // =====================================================

        this._actorCommandWindow.hide();
        this._actorCommandWindow.deactivate();

        // =====================================================
        // ABRE A QUESTÃO
        // =====================================================

        this._mathQuestionWindow.show();

        this._mathQuestionWindow.activate();

        this._mathQuestionWindow.select(1);
    };

    // ============================================================
    // CANCELAR SELEÇÃO DE INIMIGO
    // ============================================================

    Scene_Battle.prototype.onMathEnemyCancel =
    function() {

        // Fecha a seleção
        this._enemyWindow.hide();
        this._enemyWindow.deactivate();

        // Restaura os handlers originais
        this._enemyWindow.setHandler(
            "ok",
            this._mathEnemyOkHandler
        );

        this._enemyWindow.setHandler(
            "cancel",
            this._mathEnemyCancelHandler
        );

        // Sai do modo de seleção
        this._mathSelectingTarget = false;

        // Volta para o menu do protagonista
        this._actorCommandWindow.show();
        this._actorCommandWindow.activate();
    };

    // ============================================================
    // VERIFICA A RESPOSTA
    // ============================================================

    Scene_Battle.prototype.onMathAnswer =
    function() {

        const index =
            this._mathQuestionWindow.index();

        const answerIndex = index - 1;

        const actor =
            BattleManager.actor();

        const enemy =
            this._mathTarget;

        // =====================================================
        // RESPOSTA CORRETA
        // =====================================================

        if (
            answerIndex ===
            this._mathQuestionWindow._correctAnswer
        ) {

            $gameMessage.add(
                "Resposta correta!"
            );

            $gameMessage.add(
                "CRÍTICO! Ataque matemático!"
            );

            if (actor && enemy && !enemy.isDead()) {

                // =================================================
                // CRIA A AÇÃO DO PROTAGONISTA
                // =================================================

                const action =
                    new Game_Action(actor);

                action.setSkill(4);

                action.setTarget(
                    enemy.index()
                );

                // Coloca a ação no protagonista
                actor.setAction(
                    0,
                    action
                );

                actor.setLastTarget(enemy);

                // =================================================
                // AÇÃO FORÇADA DO PROTAGONISTA
                // =================================================

                BattleManager._actionForcedBattler =
                    actor;

                BattleManager._inputting = false;

                BattleManager.processForcedAction();
            }

        // =====================================================
        // RESPOSTA ERRADA
        // =====================================================

        } else {

            $gameMessage.add(
                "Resposta incorreta!"
            );

            $gameMessage.add(
                "O inimigo aproveitou a oportunidade!"
            );

            if (actor && enemy && !actor.isDead()) {

                // =================================================
                // DESCOBRE O ATAQUE DO INIMIGO
                // =================================================

                const skillId =
                    enemy.attackSkillId();

                // =================================================
                // CRIA A AÇÃO DO INIMIGO
                // =================================================

                const action =
                    new Game_Action(enemy);

                action.setSkill(
                    skillId
                );

                action.setTarget(
                    actor.index()
                );

                // =================================================
                // COLOCA A AÇÃO NO INIMIGO
                // =================================================

                enemy.setAction(
                    0,
                    action
                );

                // =================================================
                // AÇÃO FORÇADA DO INIMIGO
                // =================================================

                BattleManager._actionForcedBattler =
                    enemy;

                BattleManager._inputting = false;

                BattleManager.processForcedAction();
            }
        }

        // =====================================================
        // FECHA A JANELA DA QUESTÃO
        // =====================================================

        this._mathQuestionWindow.hide();

        this._mathQuestionWindow.deactivate();

        this._actorCommandWindow.hide();

        this._actorCommandWindow.deactivate();
    };

    // ============================================================
    // CANCELAR / VOLTAR DA JANELA DA QUESTÃO
    // ============================================================

    Scene_Battle.prototype.onMathCancel = function() {
        this._mathQuestionWindow.hide();
        this._mathQuestionWindow.deactivate();

        // Reseta a flag de seleção de alvo
        this._mathSelectingTarget = false;

        // Reabre o menu de comandos do personagem
        this._actorCommandWindow.show();
        this._actorCommandWindow.activate();
    };

    // ============================================================
    // CONECTA O BOTÃO DE VOLTAR DA TELA (UI) À JANELA DA QUESTÃO
    // ============================================================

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

// ============================================================
    // FECHAR JANELA DA QUESTÃO (COMPATIBILIDADE COM BOTÃO VOLTAR)
    // ============================================================

    Scene_Battle.prototype.fecharJanelaQuestao = function() {
        if (this._mathQuestionWindow && (this._mathQuestionWindow.visible || this._mathQuestionWindow.active)) {
            this.onMathCancel();
        }
    };

    const _Scene_Battle_startPartyCommandSelection = Scene_Battle.prototype.startPartyCommandSelection;
    Scene_Battle.prototype.startPartyCommandSelection = function() {
        _Scene_Battle_startPartyCommandSelection.call(this);

        // Garante que a janela da pergunta e seleção de alvo fechem ao voltar para Lutar/Fugir
        if (this._mathQuestionWindow) {
            this._mathQuestionWindow.hide();
            this._mathQuestionWindow.deactivate();
        }
        if (this._enemyWindow && this._mathSelectingTarget) {
            this._enemyWindow.hide();
            this._enemyWindow.deactivate();
            this._mathSelectingTarget = false;
        }
    };

    // ============================================================
    // IMPEDE QUE OS BOTÕES REAPAREÇAM ENQUANTO A PERGUNTA ESTIVER ABERTA
    // ============================================================

    const _Scene_Battle_update = Scene_Battle.prototype.update;
    Scene_Battle.prototype.update = function() {
        _Scene_Battle_update.call(this);

        if (this._mathQuestionWindow && this._mathQuestionWindow.visible) {
            if (this._actorCommandWindow && this._actorCommandWindow.visible) {
                this._actorCommandWindow.hide();
            }
        }
    };
})();
/*:
 * @target MZ
 * @plugindesc Estiliza as janelas da tela de Batalha (Scene_Battle) com cornerRadius 14, escurecimento controlado, destaque roxo e oculta o Battle Log.
 * @author Deyvison
 *
 * @param cornerRadius
 * @text Arredondamento dos Boxes (px)
 * @type number
 * @min 0
 * @max 60
 * @default 14
 * @desc Raio dos cantos arredondados das janelas e cards de batalha (padrão: 14).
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
 * @param actorCommandSpacing
 * @text Espaçamento Entre Ações do Personagem (px)
 * @type number
 * @min 0
 * @max 50
 * @default 14
 * @desc Distância vertical entre os botões de ação do personagem (ex: Resolver Questão, Item, Lutar, Fugir).
 *
 * @param commandSpacing
 * @text Espaçamento Entre Outras Listas (px)
 * @type number
 * @min 0
 * @max 30
 * @default 8
 * @desc Distância entre os cards nas listas de Habilidades, Itens e Inimigos.
 *
 * @param transparentLists
 * @text Contêiner das Listas Transparente?
 * @type boolean
 * @on Sim (Apenas os cards visíveis)
 * @off Não (Manter fundo das janelas de comando)
 * @default true
 * @desc Se Sim, oculta a moldura externa das listas de comando/habilidades/itens na batalha, exibindo só os cards arredondados.
 *
 * @param hideBattleLog
 * @text Ocultar Mensagens do Log de Batalha?
 * @type boolean
 * @on Sim (Ocultar "X ataca!", etc.)
 * @off Não (Exibir log normalmente)
 * @default true
 * @desc Oculta as mensagens de narração automática da batalha (ex: "A moeda ataca!"), mantendo os números de dano e animações.
 *
 * @help CustomBattleUI.js
 *
 * Este plugin aplica a mesma identidade visual dos menus e diálogos à Scene_Battle:
 * 1. Janelas de Status e Ajuda: cantos arredondados (cornerRadius = 14)
 *    preservando a tonalidade nativa original com escurecimento controlado (darkenOpacity)
 *    e borda branca sutil.
 * 2. Comandos de Grupo e do Personagem: cards arredondados com destaque roxo e borda branca.
 * 3. Log de Batalha (Window_BattleLog): ocultado quando hideBattleLog = true para uma
 *    tela de combate mais limpa e direta.
 */

(() => {
    "use strict";

    const pluginName = "CustomBattleUI";
    const parameters = PluginManager.parameters(pluginName);

    const CORNER_RADIUS         = parameters["cornerRadius"] !== undefined ? Number(parameters["cornerRadius"]) : 14;
    const DARKEN_OPACITY        = parameters["darkenOpacity"] !== undefined ? Number(parameters["darkenOpacity"]) : 0.40;
    const ACTOR_COMMAND_SPACING = parameters["actorCommandSpacing"] !== undefined ? Number(parameters["actorCommandSpacing"]) : 14;
    const COMMAND_SPACING       = parameters["commandSpacing"] !== undefined ? Number(parameters["commandSpacing"]) : 8;
    const TRANSPARENT_LISTS     = String(parameters["transparentLists"] || "true") === "true";
    const HIDE_BATTLE_LOG       = String(parameters["hideBattleLog"] || "true") === "true";

    // Trava de segurança: ativo SOMENTE na Scene_Battle
    function isInBattle() {
        return SceneManager._scene instanceof Scene_Battle;
    }

    function safeMaxItems(win) {
        if (!win) return 0;
        if (win instanceof Window_Command && !win._list) return 0;
        if ((win instanceof Window_SkillList || win instanceof Window_ItemList) && !win._data) return 0;
        if (win instanceof Window_BattleEnemy && !win._enemies) return 0;
        return typeof win.maxItems === "function" ? win.maxItems() : 0;
    }

    // =========================================================================
    // Helpers de Desenho Arredondado e Máscara PIXI
    // =========================================================================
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

    function syncRoundedBattleShell(win, margin = 2) {
        if (!win) return;

        win.frameVisible = false;
        win.backOpacity = 255;

        const w = win.width;
        const h = win.height;
        if (w <= 0 || h <= 0) return;

        if (!win._battleWindowMask) {
            win._battleWindowMask = new PIXI.Graphics();
            win.addChild(win._battleWindowMask);
            win.mask = win._battleWindowMask;
        }

        if (!win._battleDarkenOverlay) {
            win._battleDarkenOverlay = new PIXI.Graphics();
            const backIndex = win._backSprite ? win.children.indexOf(win._backSprite) : 0;
            win.addChildAt(win._battleDarkenOverlay, Math.max(0, backIndex + 1));
        }

        if (!win._battleWindowBorder) {
            win._battleWindowBorder = new PIXI.Graphics();
            win.addChild(win._battleWindowBorder);
        }

        if (win._lastBattleShellW !== w || win._lastBattleShellH !== h || win._lastBattleShellM !== margin) {
            win._lastBattleShellW = w;
            win._lastBattleShellH = h;
            win._lastBattleShellM = margin;

            const rx = margin;
            const ry = margin;
            const rw = Math.max(1, w - margin * 2);
            const rh = Math.max(1, h - margin * 2);

            const mask = win._battleWindowMask;
            mask.clear();
            mask.beginFill(0xffffff);
            mask.drawRoundedRect(rx, ry, rw, rh, CORNER_RADIUS);
            mask.endFill();

            const overlay = win._battleDarkenOverlay;
            overlay.clear();
            if (DARKEN_OPACITY > 0) {
                overlay.beginFill(0x080a12, DARKEN_OPACITY);
                overlay.drawRoundedRect(rx, ry, rw, rh, CORNER_RADIUS);
                overlay.endFill();
            }

            const border = win._battleWindowBorder;
            border.clear();
            border.lineStyle(2, 0xffffff, 0.35);
            border.drawRoundedRect(rx + 1, ry + 1, Math.max(1, rw - 2), Math.max(1, rh - 2), CORNER_RADIUS);
        }
    }

    function drawRoundedBattleCard(win, index) {
        if (!win || !win.contentsBack) return;
        const maxItems = safeMaxItems(win);
        if (index < 0 || index >= maxItems) return;

        const rect = win.itemRect(index);
        if (!rect || rect.width <= 0 || rect.height <= 0) return;

        const isSelected = win.active && index === win.index();

        const x = rect.x + 2;
        const y = rect.y + 2;
        const w = Math.max(1, rect.width - 4);
        const h = Math.max(1, rect.height - 4);

        const ctx = win.contentsBack.context;
        ctx.save();

        traceRoundedRect(ctx, x, y, w, h, CORNER_RADIUS);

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

        ctx.restore();
        win.contentsBack._baseTexture.update();
    }

    function syncRoundedBattleCursor(win) {
        if (!win || !win._cursorSprite) return;

        const w = win._cursorRect.width;
        const h = win._cursorRect.height;
        if (w <= 0 || h <= 0) return;

        if (!win._battleRoundedCursorMask) {
            win._battleRoundedCursorMask = new PIXI.Graphics();
            win._cursorSprite.addChild(win._battleRoundedCursorMask);
            win._cursorSprite.mask = win._battleRoundedCursorMask;
        }

        if (win._lastBattleMaskW !== w || win._lastBattleMaskH !== h) {
            win._lastBattleMaskW = w;
            win._lastBattleMaskH = h;
            win._battleRoundedCursorMask.clear();
            win._battleRoundedCursorMask.beginFill(0xffffff);
            win._battleRoundedCursorMask.drawRoundedRect(0, 0, w, h, CORNER_RADIUS);
            win._battleRoundedCursorMask.endFill();
        }
    }

    function applyBattleListHooks(WindowClass, transparentContainer = true, customSpacing = COMMAND_SPACING) {
        if (!WindowClass || !WindowClass.prototype) return;

        const _init = WindowClass.prototype.initialize;
        WindowClass.prototype.initialize = function(...args) {
            _init.apply(this, args);
            if (isInBattle()) {
                if (transparentContainer) {
                    this.opacity = 0;
                    this.backOpacity = 0;
                    this.frameVisible = false;
                } else {
                    syncRoundedBattleShell(this, 2);
                }
            }
        };

        const _rowSpacing = WindowClass.prototype.rowSpacing;
        WindowClass.prototype.rowSpacing = function() {
            return isInBattle() ? customSpacing : _rowSpacing.call(this);
        };

        const _colSpacing = WindowClass.prototype.colSpacing;
        WindowClass.prototype.colSpacing = function() {
            return isInBattle() ? customSpacing : _colSpacing.call(this);
        };

        const _drawItemBackground = WindowClass.prototype.drawItemBackground;
        WindowClass.prototype.drawItemBackground = function(index) {
            if (isInBattle()) {
                drawRoundedBattleCard(this, index);
                return;
            }
            _drawItemBackground.call(this, index);
        };

        const _select = WindowClass.prototype.select;
        WindowClass.prototype.select = function(index) {
            const prevIndex = this.index();
            _select.call(this, index);
            if (isInBattle() && prevIndex !== index && this.contentsBack) {
                const maxItems = safeMaxItems(this);
                if (prevIndex >= 0 && prevIndex < maxItems) this.redrawItem(prevIndex);
                if (index >= 0 && index < maxItems) this.redrawItem(index);
            }
        };

        const _activate = WindowClass.prototype.activate;
        WindowClass.prototype.activate = function() {
            _activate.call(this);
            if (isInBattle() && this.contentsBack) {
                const idx = this.index();
                const maxItems = safeMaxItems(this);
                if (idx >= 0 && idx < maxItems) this.redrawItem(idx);
            }
        };

        const _deactivate = WindowClass.prototype.deactivate;
        WindowClass.prototype.deactivate = function() {
            const prevIndex = this.index();
            _deactivate.call(this);
            if (isInBattle() && this.contentsBack) {
                const maxItems = safeMaxItems(this);
                if (prevIndex >= 0 && prevIndex < maxItems) this.redrawItem(prevIndex);
            }
        };

        const _refreshCursor = WindowClass.prototype._refreshCursor;
        WindowClass.prototype._refreshCursor = function() {
            _refreshCursor.call(this);
            if (isInBattle()) {
                syncRoundedBattleCursor(this);
            }
        };

        const _updateCursor = WindowClass.prototype._updateCursor;
        WindowClass.prototype._updateCursor = function() {
            _updateCursor.call(this);
            if (isInBattle()) {
                syncRoundedBattleCursor(this);
            }
        };
    }

    // =========================================================================
    // 1. APLICAR CARDS ARREDONDADOS + DESTAQUE ROXO NAS LISTAS DE BATALHA
    // =========================================================================
    applyBattleListHooks(Window_PartyCommand, TRANSPARENT_LISTS, ACTOR_COMMAND_SPACING);
    applyBattleListHooks(Window_ActorCommand, TRANSPARENT_LISTS, ACTOR_COMMAND_SPACING);
    applyBattleListHooks(Window_BattleSkill, TRANSPARENT_LISTS, COMMAND_SPACING);
    applyBattleListHooks(Window_BattleItem, TRANSPARENT_LISTS, COMMAND_SPACING);
    applyBattleListHooks(Window_BattleEnemy, TRANSPARENT_LISTS, COMMAND_SPACING);

    // =========================================================================
    // 2. JANELA DE STATUS DOS PERSONAGENS EM BATALHA (Window_BattleStatus)
    // =========================================================================
    const _Window_BattleStatus_initialize = Window_BattleStatus.prototype.initialize;
    Window_BattleStatus.prototype.initialize = function(rect) {
        _Window_BattleStatus_initialize.call(this, rect);
        if (isInBattle()) {
            syncRoundedBattleShell(this, 2);
        }
    };

    const _Window_BattleStatus_update = Window_BattleStatus.prototype.update;
    Window_BattleStatus.prototype.update = function() {
        _Window_BattleStatus_update.call(this);
        if (isInBattle()) {
            syncRoundedBattleShell(this, 2);
        }
    };

    const _Window_BattleStatus_drawItemBackground = Window_BattleStatus.prototype.drawItemBackground;
    Window_BattleStatus.prototype.drawItemBackground = function(index) {
        if (isInBattle()) {
            drawRoundedBattleCard(this, index);
            return;
        }
        _Window_BattleStatus_drawItemBackground.call(this, index);
    };

    const _Window_BattleStatus_refreshCursor = Window_BattleStatus.prototype._refreshCursor;
    Window_BattleStatus.prototype._refreshCursor = function() {
        _Window_BattleStatus_refreshCursor.call(this);
        if (isInBattle()) {
            syncRoundedBattleCursor(this);
        }
    };

    const _Window_BattleStatus_updateCursor = Window_BattleStatus.prototype._updateCursor;
    Window_BattleStatus.prototype._updateCursor = function() {
        _Window_BattleStatus_updateCursor.call(this);
        if (isInBattle()) {
            syncRoundedBattleCursor(this);
        }
    };

    // =========================================================================
    // 3. JANELA DE AJUDA E LOG DE BATALHA (Scene_Battle)
    // =========================================================================
    const _Scene_Battle_createHelpWindow = Scene_Battle.prototype.createHelpWindow;
    Scene_Battle.prototype.createHelpWindow = function() {
        _Scene_Battle_createHelpWindow.call(this);
        if (this._helpWindow) {
            syncRoundedBattleShell(this._helpWindow, 2);
        }
    };

    const _Scene_Battle_createLogWindow = Scene_Battle.prototype.createLogWindow;
    Scene_Battle.prototype.createLogWindow = function() {
        _Scene_Battle_createLogWindow.call(this);
        if (this._logWindow) {
            if (HIDE_BATTLE_LOG) {
                this._logWindow.visible = false;
                this._logWindow.opacity = 0;
                this._logWindow.contentsOpacity = 0;
            } else {
                syncRoundedBattleShell(this._logWindow, 2);
            }
        }
    };

    const _Window_BattleLog_update = Window_BattleLog.prototype.update;
    Window_BattleLog.prototype.update = function() {
        _Window_BattleLog_update.call(this);
        if (isInBattle()) {
            if (HIDE_BATTLE_LOG) {
                this.visible = false;
                this.opacity = 0;
                this.contentsOpacity = 0;
                return;
            }
            if (this._battleWindowBorder) {
                this._battleWindowBorder.visible = this.visible && this._lines && this._lines.length > 0;
            }
            if (this._battleDarkenOverlay) {
                this._battleDarkenOverlay.visible = this.visible && this._lines && this._lines.length > 0;
            }
            syncRoundedBattleShell(this, 2);
        }
    };
})();
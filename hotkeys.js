/**
 * Горячие клавиши для Roode
 * Управление клавиатурными сокращениями
 */

class HotkeyManager {
    constructor() {
        this.hotkeys = new Map();
        this.enabled = true;
        this.pressedKeys = new Set();
        
        this.init();
    }

    init() {
        this.setupDefaultHotkeys();
        this.setupEventListeners();
    }

    setupDefaultHotkeys() {
        // Файл
        this.register('ctrl+n', () => this.newFile());
        this.register('ctrl+o', () => this.openFolder());
        this.register('ctrl+s', () => this.saveFile());
        this.register('ctrl+shift+s', () => this.saveAs());
        this.register('ctrl+w', () => this.closeTab());
        this.register('ctrl+shift+t', () => this.reopenClosedTab());
        this.register('ctrl+q', () => this.quit());

        // Редактирование
        this.register('ctrl+z', () => this.undo());
        this.register('ctrl+y', () => this.redo());
        this.register('ctrl+x', () => this.cut());
        this.register('ctrl+c', () => this.copy());
        this.register('ctrl+v', () => this.paste());
        this.register('ctrl+a', () => this.selectAll());
        this.register('ctrl+d', () => this.duplicateLine());
        this.register('ctrl+l', () => this.deleteLine());

        // Поиск и замена
        this.register('ctrl+f', () => this.showSearch());
        this.register('ctrl+h', () => this.showReplace());
        this.register('f3', () => this.searchNext());
        this.register('shift+f3', () => this.searchPrevious());
        this.register('ctrl+shift+f', () => this.searchInFiles());

        // Навигация
        this.register('ctrl+g', () => this.goToLine());
        this.register('ctrl+p', () => this.quickOpen());
        this.register('ctrl+shift+p', () => this.commandPalette());

        // Функции редактора
        this.register('tab', () => this.indent());
        this.register('shift+tab', () => this.outdent());
        this.register('ctrl+/', () => this.toggleComment());
        this.register('ctrl+shift+/', () => this.blockComment());

        // Терминал
        this.register('ctrl+`', () => this.toggleTerminal());
        this.register('ctrl+shift+`', () => this.newTerminal());

        // Вид
        this.register('ctrl+=', () => this.zoomIn());
        this.register('ctrl+-', () => this.zoomOut());
        this.register('ctrl+0', () => this.resetZoom());
        this.register('f11', () => this.toggleFullscreen());
        this.register('ctrl+shift+y', () => this.togglePanel('debug'));
        this.register('ctrl+shift+e', () => this.togglePanel('explorer'));
        this.register('ctrl+shift+x', () => this.togglePanel('extensions'));

        // Специальные функции Roode
        this.register('f5', () => this.simulateExecution());
        this.register('ctrl+enter', () => this.flashNeuralNetwork());
        this.register('ctrl+shift+v', () => this.validateFirmware());
        this.register('ctrl+shift+l', () => this.showLogs());

        // Темы
        this.register('ctrl+shift+t', () => this.toggleTheme());

        // Помощь
        this.register('f1', () => this.showHelp());
        this.register('ctrl+?', () => this.showKeyboardShortcuts());
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (!this.enabled) return;
            
            // Не обрабатывать горячие клавиши в полях ввода
            if (this.isInputElement(e.target)) return;
            
            const key = this.getKeyString(e);
            
            if (this.hotkeys.has(key)) {
                e.preventDefault();
                e.stopPropagation();
                
                const action = this.hotkeys.get(key);
                this.executeAction(action);
                
                // Добавить в историю для возможности отмены
                this.addToHistory(key);
            }
            
            // Отслеживание нажатых клавиш для комбинаций
            this.pressedKeys.add(key);
        });

        document.addEventListener('keyup', (e) => {
            const key = this.getKeyString(e);
            this.pressedKeys.delete(key);
        });

        // Глобальные горячие клавиши
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = 'У вас есть несохраненные изменения. Вы уверены, что хотите выйти?';
            }
        });
    }

    getKeyString(e) {
        const parts = [];
        
        if (e.ctrlKey) parts.push('ctrl');
        if (e.altKey) parts.push('alt');
        if (e.shiftKey) parts.push('shift');
        if (e.metaKey) parts.push('meta');
        
        let key = e.key.toLowerCase();
        
        // Специальные клавиши
        if (key === ' ') key = 'space';
        if (key === '`') key = 'backquote';
        if (key === '\\') key = 'backslash';
        if (key === '[') key = 'bracketleft';
        if (key === ']') key = 'bracketright';
        if (key === ';') key = 'semicolon';
        if (key === '\'') key = 'quote';
        if (key === ',') key = 'comma';
        if (key === '.') key = 'dot';
        if (key === '/') key = 'slash';
        
        parts.push(key);
        return parts.join('+');
    }

    isInputElement(element) {
        const tagName = element.tagName.toLowerCase();
        return tagName === 'input' || 
               tagName === 'textarea' || 
               element.contentEditable === 'true' ||
               element.type === 'text' ||
               element.type === 'search';
    }

    register(keyString, action) {
        this.hotkeys.set(keyString, action);
    }

    unregister(keyString) {
        this.hotkeys.delete(keyString);
    }

    executeAction(action) {
        try {
            if (typeof action === 'function') {
                action();
            } else if (typeof action === 'string') {
                // Выполнить команду по имени
                this.executeCommand(action);
            }
        } catch (error) {
            console.error('Ошибка выполнения горячей клавиши:', error);
            if (window.roodeApp) {
                window.roodeApp.log('error', `Ошибка выполнения команды: ${error.message}`);
            }
        }
    }

    executeCommand(command) {
        const app = window.roodeApp;
        if (!app) return;

        switch (command) {
            case 'workbench.action.files.newUntitledFile':
                this.newFile();
                break;
            case 'workbench.action.files.openFolder':
                this.openFolder();
                break;
            case 'workbench.action.files.save':
                this.saveFile();
                break;
            case 'workbench.action.files.closeActiveEditor':
                this.closeTab();
                break;
            case 'workbench.action.quickOpen':
                this.quickOpen();
                break;
            case 'workbench.action.showCommands':
                this.commandPalette();
                break;
            case 'workbench.action.toggleTerminal':
                this.toggleTerminal();
                break;
            case 'workbench.action.togglePanel':
                this.togglePanel();
                break;
            default:
                console.log('Неизвестная команда:', command);
        }
    }

    // Методы действий
    newFile() {
        window.roodeApp?.newFile();
    }

    openFolder() {
        window.roodeApp?.openFolder();
    }

    saveFile() {
        window.roodeApp?.saveFile();
    }

    saveAs() {
        // Реализация "Сохранить как"
        console.log('Сохранить как...');
    }

    closeTab() {
        if (window.roodeApp?.currentFile) {
            window.roodeApp.closeTab(window.roodeApp.currentFile);
        }
    }

    reopenClosedTab() {
        // Реализация повторного открытия закрытой вкладки
        console.log('Повторное открытие закрытой вкладки...');
    }

    quit() {
        if (this.hasUnsavedChanges()) {
            if (confirm('У вас есть несохраненные изменения. Выйти?')) {
                window.close();
            }
        } else {
            window.close();
        }
    }

    undo() {
        document.execCommand('undo');
    }

    redo() {
        document.execCommand('redo');
    }

    cut() {
        document.execCommand('cut');
    }

    copy() {
        document.execCommand('copy');
    }

    paste() {
        document.execCommand('paste');
    }

    selectAll() {
        document.execCommand('selectAll');
    }

    duplicateLine() {
        // Дублирование текущей строки
        const editor = document.getElementById('code-editor');
        if (editor) {
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            const content = editor.value;
            
            const lines = content.split('\n');
            const lineStart = content.lastIndexOf('\n', start - 1) + 1;
            const lineEnd = content.indexOf('\n', end);
            const currentLine = content.substring(lineStart, lineEnd === -1 ? content.length : lineEnd);
            
            const insertPos = lineEnd === -1 ? content.length : lineEnd;
            const newContent = content.substring(0, insertPos) + '\n' + currentLine + content.substring(insertPos);
            
            editor.value = newContent;
            editor.selectionStart = editor.selectionEnd = insertPos + 1;
        }
    }

    deleteLine() {
        const editor = document.getElementById('code-editor');
        if (editor) {
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            const content = editor.value;
            
            const lineStart = content.lastIndexOf('\n', start - 1) + 1;
            const lineEnd = content.indexOf('\n', end);
            const deleteEnd = lineEnd === -1 ? content.length : lineEnd + 1;
            
            const newContent = content.substring(0, lineStart) + content.substring(deleteEnd);
            editor.value = newContent;
            editor.selectionStart = editor.selectionEnd = lineStart;
        }
    }

    showSearch() {
        window.roodeApp?.toggleSearch();
    }

    showReplace() {
        window.roodeApp?.toggleSearch();
        window.searchManager?.toggleReplace();
    }

    searchNext() {
        window.searchManager?.searchNext();
    }

    searchPrevious() {
        window.searchManager?.searchPrevious();
    }

    searchInFiles() {
        // Поиск в файлах проекта
        console.log('Поиск в файлах...');
    }

    goToLine() {
        const line = prompt('Перейти к строке:');
        if (line && !isNaN(line)) {
            const editor = document.getElementById('code-editor');
            if (editor) {
                const lines = editor.value.split('\n');
                const targetLine = Math.min(parseInt(line), lines.length);
                const position = lines.slice(0, targetLine - 1).join('\n').length;
                editor.selectionStart = editor.selectionEnd = position;
                editor.focus();
            }
        }
    }

    quickOpen() {
        // Быстрое открытие файлов
        console.log('Быстрое открытие...');
    }

    commandPalette() {
        // Палитра команд
        console.log('Палитра команд...');
    }

    indent() {
        document.execCommand('indent');
    }

    outdent() {
        document.execCommand('outdent');
    }

    toggleComment() {
        // Переключение комментария строки
        const editor = document.getElementById('code-editor');
        if (editor) {
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            const content = editor.value;
            
            const lineStart = content.lastIndexOf('\n', start - 1) + 1;
            const lineEnd = content.indexOf('\n', end);
            const currentLine = content.substring(lineStart, lineEnd === -1 ? content.length : lineEnd);
            
            const isCommented = currentLine.trim().startsWith('#');
            const newLine = isCommented ? 
                currentLine.replace(/^\s*#\s?/, '') : 
                '# ' + currentLine;
            
            const newContent = content.substring(0, lineStart) + newLine + content.substring(lineEnd === -1 ? content.length : lineEnd);
            editor.value = newContent;
            editor.selectionStart = start + (isCommented ? -2 : 2);
            editor.selectionEnd = end + (isCommented ? -2 : 2);
        }
    }

    blockComment() {
        // Блочный комментарий
        console.log('Блочный комментарий...');
    }

    toggleTerminal() {
        window.roodeApp?.toggleTerminal();
    }

    newTerminal() {
        window.roodeApp?.toggleTerminal();
        // Фокус на командную строку
        setTimeout(() => {
            const commandInput = document.getElementById('terminal-command');
            commandInput?.focus();
        }, 100);
    }

    zoomIn() {
        document.body.style.fontSize = '16px';
    }

    zoomOut() {
        document.body.style.fontSize = '14px';
    }

    resetZoom() {
        document.body.style.fontSize = '';
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }

    togglePanel(panel) {
        // Переключение панелей
        console.log('Переключение панели:', panel);
    }

    simulateExecution() {
        window.roodeApp?.simulateExecution();
    }

    flashNeuralNetwork() {
        window.roodeApp?.flashNeuralNetwork();
    }

    validateFirmware() {
        window.roodeApp?.validateFirmware();
    }

    showLogs() {
        window.roodeApp?.toggleLogs();
    }

    toggleTheme() {
        window.roodeApp?.toggleTheme();
    }

    showHelp() {
        alert(`Справка по Roode

Основные горячие клавиши:
• Ctrl+N - Новый файл
• Ctrl+O - Открыть папку
• Ctrl+S - Сохранить
• Ctrl+F - Поиск
• F5 - Симуляция
• Ctrl+Enter - Прошить нейросеть

Для получения полного списка нажмите Ctrl+?`);
    }

    showKeyboardShortcuts() {
        const shortcuts = this.getAllShortcuts();
        const shortcutList = shortcuts.map(hk => `${hk.key} - ${hk.description}`).join('\n');
        alert(`Горячие клавиши Roode:\n\n${shortcutList}`);
    }

    getAllShortcuts() {
        // Возвращает список всех горячих клавиш с описаниями
        return [
            { key: 'Ctrl+N', description: 'Новый файл' },
            { key: 'Ctrl+O', description: 'Открыть папку' },
            { key: 'Ctrl+S', description: 'Сохранить' },
            { key: 'Ctrl+F', description: 'Поиск' },
            { key: 'F5', description: 'Симуляция выполнения' },
            { key: 'Ctrl+Enter', description: 'Прошить нейросеть' },
            { key: 'Ctrl+Shift+V', description: 'Проверить прошивку' },
            { key: 'Ctrl+`', description: 'Терминал' }
        ];
    }

    hasUnsavedChanges() {
        return window.roodeApp?.unsavedChanges.size > 0;
    }

    addToHistory(key) {
        // Добавить в историю для анализа использования
        if (!this.history) this.history = [];
        this.history.push({
            key: key,
            timestamp: Date.now()
        });
        
        // Ограничить размер истории
        if (this.history.length > 100) {
            this.history = this.history.slice(-100);
        }
    }

    getUsageStats() {
        if (!this.history) return {};
        
        const stats = {};
        this.history.forEach(entry => {
            stats[entry.key] = (stats[entry.key] || 0) + 1;
        });
        
        return stats;
    }

    enable() {
        this.enabled = true;
    }

    disable() {
        this.enabled = false;
    }

    reset() {
        this.hotkeys.clear();
        this.setupDefaultHotkeys();
    }
}

// Инициализация горячих клавиш
document.addEventListener('DOMContentLoaded', () => {
    window.hotkeyManager = new HotkeyManager();
});
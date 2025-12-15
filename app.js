/**
 * Roode - Редактор прошивок нейросетей
 * Основной файл приложения
 */

class RoodeApp {
    constructor() {
        this.currentFile = null;
        this.openFiles = new Map();
        this.unsavedChanges = new Set();
        this.projectFiles = new Map();
        this.isDarkTheme = true;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadDefaultFile();
        this.updateStatusBar();
    }

    setupEventListeners() {
        // Кнопки заголовка
        document.getElementById('btn-new-file')?.addEventListener('click', () => this.newFile());
        document.getElementById('btn-open-folder')?.addEventListener('click', () => this.openFolder());
        document.getElementById('btn-save')?.addEventListener('click', () => this.saveFile());
        
        // Поиск и замена
        document.getElementById('btn-search')?.addEventListener('click', () => this.toggleSearch());
        document.getElementById('btn-replace')?.addEventListener('click', () => this.toggleReplace());
        
        // Темы и панели
        document.getElementById('btn-theme-toggle')?.addEventListener('click', () => this.toggleTheme());
        document.getElementById('btn-terminal')?.addEventListener('click', () => this.toggleTerminal());
        
        // Специальные функции нейросети
        document.getElementById('btn-flash')?.addEventListener('click', () => this.flashNeuralNetwork());
        document.getElementById('btn-validate')?.addEventListener('click', () => this.validateFirmware());
        document.getElementById('btn-simulate')?.addEventListener('click', () => this.simulateExecution());
        document.getElementById('btn-logs')?.addEventListener('click', () => this.toggleLogs());
        
        // Панель файлов
        document.getElementById('btn-refresh')?.addEventListener('click', () => this.refreshFileTree());
        
        // Терминал
        document.getElementById('terminal-close')?.addEventListener('click', () => this.hideTerminal());
        document.getElementById('terminal-command')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.executeTerminalCommand();
        });
        
        // Логи
        document.getElementById('logs-clear')?.addEventListener('click', () => this.clearLogs());
        document.getElementById('logs-close')?.addEventListener('click', () => this.hideLogs());
        
        // Модальные окна
        document.getElementById('validation-close')?.addEventListener('click', () => this.hideValidationModal());
        document.getElementById('flash-start')?.addEventListener('click', () => this.startFlashing());
        document.getElementById('flash-cancel')?.addEventListener('click', () => this.hideFlashModal());
        
        // Поиск
        document.getElementById('search-next')?.addEventListener('click', () => this.searchNext());
        document.getElementById('search-prev')?.addEventListener('click', () => this.searchPrev());
        document.getElementById('search-replace')?.addEventListener('click', () => this.replaceCurrent());
        document.getElementById('search-close')?.addEventListener('click', () => this.hideSearch());
        
        // Горячие клавиши
        document.addEventListener('keydown', (e) => this.handleHotkeys(e));
        
        // Автосохранение
        setInterval(() => this.autoSave(), 30000); // Каждые 30 секунд
    }

    newFile() {
        const fileName = `новый_файл_${Date.now()}.prsh`;
        const content = `# Новый файл прошивки нейросети\n\n`;
        
        this.createNewFile(fileName, content);
        this.log('info', `Создан новый файл: ${fileName}`);
    }

    createNewFile(name, content = '') {
        const fileId = Date.now().toString();
        this.openFiles.set(fileId, {
            id: fileId,
            name: name,
            content: content,
            modified: false
        });
        
        this.createTab(fileId, name);
        this.loadFileContent(fileId);
    }

    openFolder() {
        // Симуляция открытия папки
        const mockFiles = [
            { name: 'основная_прошивка.prsh', type: 'prsh', content: this.getDefaultPRSH() },
            { name: 'конфигурация.prshx', type: 'prshx', content: this.getDefaultPRSHX() },
            { name: 'модули.prsh', type: 'prsh', content: this.getModulesPRSH() },
            { name: 'тесты.prsh', type: 'prsh', content: this.getTestsPRSH() }
        ];
        
        this.projectFiles.clear();
        mockFiles.forEach(file => {
            this.projectFiles.set(file.name, file);
        });
        
        this.updateFileTree();
        this.log('info', 'Папка проекта загружена');
    }

    saveFile() {
        if (!this.currentFile) return;
        
        const file = this.openFiles.get(this.currentFile);
        if (file) {
            file.modified = false;
            this.unsavedChanges.delete(this.currentFile);
            this.updateTabStatus(this.currentFile);
            this.log('success', `Файл ${file.name} сохранен`);
        }
    }

    autoSave() {
        // Автоматическое сохранение измененных файлов
        for (const [fileId, file] of this.openFiles) {
            if (file.modified) {
                this.log('info', `Автосохранение ${file.name}...`);
                file.modified = false;
                this.unsavedChanges.delete(fileId);
                this.updateTabStatus(fileId);
            }
        }
    }

    loadFileContent(fileId) {
        const file = this.openFiles.get(fileId);
        if (!file) return;
        
        const editor = document.getElementById('code-editor');
        if (editor) {
            editor.value = file.content;
            this.highlightSyntax();
            this.updateLineNumbers();
        }
        
        this.currentFile = fileId;
        this.updateTabStatus(fileId);
        this.updateStatusBar();
    }

    createTab(fileId, fileName) {
        const tabContainer = document.getElementById('tab-container');
        const tab = document.createElement('div');
        tab.className = 'tab';
        tab.dataset.fileId = fileId;
        
        tab.innerHTML = `
            <span class="tab-icon">📄</span>
            <span class="tab-name">${fileName}</span>
            <button class="tab-close">✖</button>
        `;
        
        tab.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-close')) {
                this.closeTab(fileId);
            } else {
                this.switchToTab(fileId);
            }
        });
        
        tabContainer.appendChild(tab);
        this.switchToTab(fileId);
    }

    switchToTab(fileId) {
        // Убрать активность с других вкладок
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Активировать текущую вкладку
        const activeTab = document.querySelector(`[data-file-id="${fileId}"]`);
        if (activeTab) {
            activeTab.classList.add('active');
        }
        
        this.loadFileContent(fileId);
    }

    closeTab(fileId) {
        const file = this.openFiles.get(fileId);
        if (file && file.modified) {
            if (!confirm(`Файл ${file.name} содержит несохраненные изменения. Закрыть?`)) {
                return;
            }
        }
        
        // Удалить вкладку
        const tab = document.querySelector(`[data-file-id="${fileId}"]`);
        if (tab) {
            tab.remove();
        }
        
        // Удалить файл из открытых
        this.openFiles.delete(fileId);
        this.unsavedChanges.delete(fileId);
        
        // Переключиться на другую вкладку, если есть
        const remainingTabs = document.querySelectorAll('.tab');
        if (remainingTabs.length > 0) {
            const nextTabId = remainingTabs[0].dataset.fileId;
            this.switchToTab(nextTabId);
        } else {
            this.currentFile = null;
            this.clearEditor();
        }
    }

    updateTabStatus(fileId) {
        const file = this.openFiles.get(fileId);
        const tab = document.querySelector(`[data-file-id="${fileId}"]`);
        
        if (file && tab) {
            const dirtyIndicator = tab.querySelector('.dirty-indicator');
            if (file.modified) {
                if (!dirtyIndicator) {
                    const indicator = document.createElement('span');
                    indicator.className = 'dirty-indicator';
                    tab.appendChild(indicator);
                }
            } else {
                if (dirtyIndicator) {
                    dirtyIndicator.remove();
                }
            }
        }
    }

    clearEditor() {
        const editor = document.getElementById('code-editor');
        if (editor) {
            editor.value = '';
            this.highlightSyntax();
            this.updateLineNumbers();
        }
    }

    updateStatusBar() {
        const fileInfo = document.getElementById('file-info');
        const cursorPosition = document.getElementById('cursor-position');
        
        if (fileInfo) {
            if (this.currentFile) {
                const file = this.openFiles.get(this.currentFile);
                fileInfo.textContent = file ? `${file.name} - Готов` : 'Готов';
            } else {
                fileInfo.textContent = 'Готов';
            }
        }
        
        if (cursorPosition) {
            const editor = document.getElementById('code-editor');
            if (editor) {
                const lines = editor.value.split('\n');
                const currentLine = lines.length;
                const currentCol = (lines[currentLine - 1] || '').length + 1;
                cursorPosition.textContent = `Строка ${currentLine}, Столбец ${currentCol}`;
            }
        }
    }

    toggleTheme() {
        this.isDarkTheme = !this.isDarkTheme;
        document.body.className = this.isDarkTheme ? 'theme-dark' : 'theme-light';
        
        const themeBtn = document.getElementById('btn-theme-toggle');
        if (themeBtn) {
            themeBtn.textContent = this.isDarkTheme ? '☀️' : '🌙';
        }
    }

    toggleTerminal() {
        const terminal = document.getElementById('terminal-panel');
        if (terminal) {
            terminal.classList.toggle('hidden');
            if (!terminal.classList.contains('hidden')) {
                document.getElementById('terminal-command')?.focus();
            }
        }
    }

    hideTerminal() {
        const terminal = document.getElementById('terminal-panel');
        if (terminal) {
            terminal.classList.add('hidden');
        }
    }

    toggleLogs() {
        const logs = document.getElementById('logs-panel');
        if (logs) {
            logs.classList.toggle('hidden');
        }
    }

    hideLogs() {
        const logs = document.getElementById('logs-panel');
        if (logs) {
            logs.classList.add('hidden');
        }
    }

    clearLogs() {
        const logsContent = document.getElementById('logs-content');
        if (logsContent) {
            logsContent.innerHTML = '';
        }
    }

    toggleSearch() {
        const searchPanel = document.getElementById('search-panel');
        if (searchPanel) {
            searchPanel.classList.toggle('hidden');
            if (!searchPanel.classList.contains('hidden')) {
                document.getElementById('search-input')?.focus();
            }
        }
    }

    hideSearch() {
        const searchPanel = document.getElementById('search-panel');
        if (searchPanel) {
            searchPanel.classList.add('hidden');
        }
    }

    searchNext() {
        // Реализация поиска далее
        this.log('info', 'Поиск далее...');
    }

    searchPrev() {
        // Реализация поиска назад
        this.log('info', 'Поиск назад...');
    }

    replaceCurrent() {
        // Реализация замены
        this.log('info', 'Замена выполнена');
    }

    flashNeuralNetwork() {
        if (!this.currentFile) {
            this.log('error', 'Нет открытого файла для прошивки');
            return;
        }
        
        const file = this.openFiles.get(this.currentFile);
        if (file && file.name.endsWith('.prsh')) {
            this.showFlashModal();
        } else {
            this.log('error', 'Прошивка доступна только для файлов .PRSH');
        }
    }

    showFlashModal() {
        const modal = document.getElementById('flash-modal');
        const overlay = document.getElementById('modal-overlay');
        
        if (modal && overlay) {
            modal.classList.remove('hidden');
            overlay.classList.remove('hidden');
        }
    }

    hideFlashModal() {
        const modal = document.getElementById('flash-modal');
        const overlay = document.getElementById('modal-overlay');
        
        if (modal && overlay) {
            modal.classList.add('hidden');
            overlay.classList.add('hidden');
        }
    }

    startFlashing() {
        const progressFill = document.getElementById('flash-progress-fill');
        const status = document.getElementById('flash-status');
        
        if (progressFill && status) {
            status.textContent = 'Прошивка...';
            
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress > 100) progress = 100;
                
                progressFill.style.width = `${progress}%`;
                
                if (progress >= 100) {
                    clearInterval(interval);
                    status.textContent = 'Прошивка завершена успешно!';
                    this.log('success', 'Нейросеть успешно прошита');
                    
                    setTimeout(() => {
                        this.hideFlashModal();
                    }, 2000);
                }
            }, 200);
        }
    }

    validateFirmware() {
        if (!this.currentFile) {
            this.log('error', 'Нет открытого файла для проверки');
            return;
        }
        
        const file = this.openFiles.get(this.currentFile);
        if (!file) return;
        
        // Симуляция проверки кода
        const mockValidation = {
            valid: true,
            errors: [],
            warnings: [
                'Рекомендуется добавить обработку ошибок',
                'Функция может быть оптимизирована'
            ]
        };
        
        this.showValidationResults(mockValidation);
    }

    showValidationResults(results) {
        const modal = document.getElementById('validation-modal');
        const overlay = document.getElementById('modal-overlay');
        const resultsDiv = document.getElementById('validation-results');
        
        if (modal && overlay && resultsDiv) {
            let html = '';
            
            if (results.valid) {
                html += '<div class="validation-success">✅ Код прошел проверку</div>';
            } else {
                html += '<div class="validation-error">❌ Найдены ошибки</div>';
            }
            
            if (results.errors.length > 0) {
                html += '<h4>Ошибки:</h4><ul>';
                results.errors.forEach(error => {
                    html += `<li class="error">${error}</li>`;
                });
                html += '</ul>';
            }
            
            if (results.warnings.length > 0) {
                html += '<h4>Предупреждения:</h4><ul>';
                results.warnings.forEach(warning => {
                    html += `<li class="warning">${warning}</li>`;
                });
                html += '</ul>';
            }
            
            resultsDiv.innerHTML = html;
            modal.classList.remove('hidden');
            overlay.classList.remove('hidden');
        }
    }

    hideValidationModal() {
        const modal = document.getElementById('validation-modal');
        const overlay = document.getElementById('modal-overlay');
        
        if (modal && overlay) {
            modal.classList.add('hidden');
            overlay.classList.add('hidden');
        }
    }

    simulateExecution() {
        if (!this.currentFile) {
            this.log('error', 'Нет открытого файла для симуляции');
            return;
        }
        
        const editor = document.getElementById('code-editor');
        if (!editor) return;
        
        const code = editor.value;
        
        // Показать терминал для вывода симуляции
        this.toggleTerminal();
        this.clearTerminal();
        
        this.log('info', 'Начало симуляции выполнения...');
        this.executeInTerminal(`симуляция_запуска("${this.currentFile}")`);
        
        this.log('success', 'Симуляция завершена');
    }

    executeTerminalCommand() {
        const commandInput = document.getElementById('terminal-command');
        const command = commandInput?.value.trim();
        
        if (!command) return;
        
        this.log('command', `RuPL> ${command}`);
        this.executeInTerminal(command);
        commandInput.value = '';
    }

    executeInTerminal(command) {
        // Простая симуляция выполнения команд RuPL
        if (command.includes('помощь')) {
            this.log('output', 'Доступные команды: помощь, очистить, статус, симуляция_запуска');
        } else if (command.includes('очистить')) {
            this.clearTerminal();
        } else if (command.includes('статус')) {
            this.log('output', `Открытых файлов: ${this.openFiles.size}`);
            this.log('output', `Текущий файл: ${this.currentFile ? this.openFiles.get(this.currentFile).name : 'нет'}`);
        } else if (command.includes('симуляция_запуска')) {
            this.log('output', 'Запуск симуляции нейросети...');
            this.log('output', '✓ Инициализация модели');
            this.log('output', '✓ Загрузка данных');
            this.log('output', '✓ Выполнение inference');
            this.log('output', '✓ Симуляция завершена успешно');
        } else {
            this.log('output', `Команда не найдена: ${command}`);
        }
    }

    clearTerminal() {
        const output = document.getElementById('terminal-output');
        if (output) {
            output.innerHTML = '';
        }
    }

    log(type, message) {
        const logsContent = document.getElementById('logs-content');
        const terminalOutput = document.getElementById('terminal-output');
        
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry log-${type}`;
        logEntry.textContent = `[${timestamp}] ${message}`;
        
        if (logsContent) {
            logsContent.appendChild(logEntry);
            logsContent.scrollTop = logsContent.scrollHeight;
        }
        
        if (terminalOutput && (type === 'output' || type === 'command')) {
            const terminalEntry = document.createElement('div');
            terminalEntry.textContent = message;
            terminalOutput.appendChild(terminalEntry);
            terminalOutput.scrollTop = terminalOutput.scrollHeight;
        }
    }

    refreshFileTree() {
        this.updateFileTree();
        this.log('info', 'Дерево файлов обновлено');
    }

    updateFileTree() {
        const fileTree = document.getElementById('file-tree');
        if (!fileTree) return;
        
        fileTree.innerHTML = '';
        
        for (const [fileName, file] of this.projectFiles) {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';
            fileItem.dataset.type = 'file';
            fileItem.dataset.ext = file.type;
            
            const icon = file.type === 'prsh' ? '📄' : '⚙️';
            fileItem.innerHTML = `
                <span class="icon">${icon}</span>
                <span class="name">${fileName}</span>
            `;
            
            fileItem.addEventListener('click', () => {
                this.openProjectFile(fileName);
            });
            
            fileTree.appendChild(fileItem);
        }
    }

    openProjectFile(fileName) {
        const file = this.projectFiles.get(fileName);
        if (!file) return;
        
        // Проверить, не открыт ли уже файл
        for (const [fileId, openFile] of this.openFiles) {
            if (openFile.name === fileName) {
                this.switchToTab(fileId);
                return;
            }
        }
        
        // Создать новую вкладку
        this.createNewFile(fileName, file.content);
    }

    handleHotkeys(e) {
        // Ctrl+N - новый файл
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            this.newFile();
        }
        
        // Ctrl+S - сохранить
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            this.saveFile();
        }
        
        // Ctrl+F - поиск
        if (e.ctrlKey && e.key === 'f') {
            e.preventDefault();
            this.toggleSearch();
        }
        
        // Ctrl+H - замена
        if (e.ctrlKey && e.key === 'h') {
            e.preventDefault();
            this.toggleReplace();
        }
        
        // Ctrl+T - терминал
        if (e.ctrlKey && e.key === 't') {
            e.preventDefault();
            this.toggleTerminal();
        }
        
        // F5 - симуляция
        if (e.key === 'F5') {
            e.preventDefault();
            this.simulateExecution();
        }
        
        // Ctrl+Enter - прошивка
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            this.flashNeuralNetwork();
        }
    }

    highlightSyntax() {
        // Базовая подсветка синтаксиса RuPL
        const editor = document.getElementById('code-editor');
        if (!editor) return;
        
        // Эта функция будет расширена в отдельном файле editor.js
        // Пока просто обновляем номера строк
        this.updateLineNumbers();
    }

    updateLineNumbers() {
        const editor = document.getElementById('code-editor');
        const lineNumbers = document.getElementById('line-numbers');
        
        if (!editor || !lineNumbers) return;
        
        const lines = editor.value.split('\n');
        lineNumbers.innerHTML = lines.map((_, index) => 
            `<div class="line-number">${index + 1}</div>`
        ).join('');
    }

    // Примеры файлов
    getDefaultPRSH() {
        return `# Основная прошивка нейросети на языке RuPL
# Это пример файла .PRSH

# Объявление переменных
переменная скорость = 100
переменная точность = 0.95
переменная размер_батча = 32

# Создание нейросети
создать модель основная_модель

# Основная логика
если скорость > 50 то:
    переменная режим = "быстрый"
    прошить основная_модель
иначе:
    переменная режим = "точный"
    создать модель медленная_модель
    прошить медленная_модель
конец_если

# Цикл обучения
для эпоха в 10:
    запустить основная_модель
    если точность > 0.9 то:
        остановить основная_модель
    конец_если
конец_цикла

# Завершение
прошить основная_модель
`;
    }

    getDefaultPRSHX() {
        return `# Конфигурация нейросети на языке RuPL
# Это пример файла .PRSHX

# Параметры модели
константа скрытые_слои = 3
константа нейронов_на_слой = 128
константа функция_активации = "ReLU"

# Настройки обучения
переменная скорость_обучения = 0.001
переменная оптимизатор = "Adam"
переменная функция_потерь = "MSE"

# Конфигурация данных
переменная размер_датасета = 10000
переменная валидационная_выборка = 0.2

# Специальные настройки нейросети
создать модель конфиг_модель

# Установка параметров
если скрытые_слои > 0 то:
    прошить конфиг_модель
иначе:
    создать модель простая_модель
    прошить простая_модель
конец_если
`;
    }

    getModulesPRSH() {
        return `# Модули нейросети на языке RuPL

# Импорт модулей (симуляция)
функция создать_слой(входы, выходы):
    переменная слой = {"тип": "Dense", "входы": входы, "выходы": выходы}
    вернуть слой
конец_функции

функция обучить_модель(модель, данные):
    переменная потери = 0
    для батч в данные:
        переменная предсказание = запустить модель батч
        потери = потери + вычислить_потери(предсказание, батч.цели)
    конец_цикла
    вернуть потери / размер(данные)
конец_функции

# Основные модули
создать модель модульная_модель
переменная слой1 = создать_слой(784, 128)
переменная слой2 = создать_слой(128, 64)
переменная слой3 = создать_слой(64, 10)
`;
    }

    getTestsPRSH() {
        return `# Тесты нейросети на языке RuPL

# Функция тестирования
функция протестировать_модель(модель, тестовые_данные):
    переменная правильные = 0
    переменная всего = 0
    
    для пример в тестовые_данные:
        переменная предсказание = запустить модель пример.входы
        если предсказание == пример.ожидаемый_результат то:
            правильные = правильные + 1
        конец_если
        всего = всего + 1
    конец_цикла
    
    переменная точность = правильные / всего
    вернуть точность
конец_функции

# Запуск тестов
создать модель тестовая_модель
прошить тестовая_модель

переменная тестовая_точность = протестировать_модель(тестовая_модель, тестовые_данные)

если тестовая_точность > 0.8 то:
    запустить тестовая_модель
иначе:
    остановить тестовая_модель
конец_если
`;
    }
}

// Инициализация приложения
document.addEventListener('DOMContentLoaded', () => {
    window.roodeApp = new RoodeApp();
});
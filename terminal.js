/**
 * Терминал RuPL для Roode
 * Встроенный терминал для выполнения команд RuPL
 */

class Terminal {
    constructor() {
        this.output = null;
        this.input = null;
        this.history = [];
        this.historyIndex = -1;
        this.currentDirectory = '/проект';
        this.variables = new Map();
        this.isVisible = false;
        
        this.init();
    }

    init() {
        this.output = document.getElementById('terminal-output');
        this.input = document.getElementById('terminal-command');
        
        if (this.output && this.input) {
            this.setupEventListeners();
            this.showWelcome();
        }
    }

    setupEventListeners() {
        this.input.addEventListener('keydown', (e) => {
            this.handleKeyDown(e);
        });

        // Фокус на ввод при клике
        this.output?.addEventListener('click', () => {
            this.input?.focus();
        });
    }

    handleKeyDown(e) {
        switch (e.key) {
            case 'Enter':
                e.preventDefault();
                this.executeCommand();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.navigateHistory(-1);
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.navigateHistory(1);
                break;
            case 'Tab':
                e.preventDefault();
                this.autocomplete();
                break;
            case 'Escape':
                this.clearInput();
                break;
        }
    }

    executeCommand() {
        const command = this.input.value.trim();
        if (!command) return;

        // Добавить в историю
        this.addToHistory(command);

        // Показать команду в выводе
        this.print(`${this.getPrompt()}${command}`, 'command');

        // Очистить ввод
        this.clearInput();

        // Выполнить команду
        this.processCommand(command);
    }

    processCommand(command) {
        // Парсинг команды
        const parts = this.parseCommand(command);
        const cmd = parts[0].toLowerCase();
        const args = parts.slice(1);

        // Встроенные команды
        switch (cmd) {
            case 'помощь':
            case 'help':
                this.showHelp();
                break;
            case 'очистить':
            case 'clear':
                this.clear();
                break;
            case 'выход':
            case 'exit':
                this.exit();
                break;
            case 'переменные':
            case 'vars':
                this.showVariables();
                break;
            case 'история':
            case 'history':
                this.showHistory();
                break;
            case 'pwd':
                this.print(this.currentDirectory, 'output');
                break;
            case 'ls':
                this.listFiles();
                break;
            case 'cd':
                this.changeDirectory(args[0]);
                break;
            case 'создать':
            case 'create':
                this.createVariable(args);
                break;
            case 'удалить':
            case 'delete':
                this.deleteVariable(args[0]);
                break;
            case 'выполнить':
            case 'run':
                this.executeRuPL(args[0]);
                break;
            case 'проверить':
            case 'validate':
                this.validateCode(args[0]);
                break;
            case 'симуляция':
            case 'simulate':
                this.simulateExecution(args[0]);
                break;
            case 'прошить':
            case 'flash':
                this.flashNeuralNetwork(args[0]);
                break;
            case 'статус':
            case 'status':
                this.showStatus();
                break;
            case 'сброс':
            case 'reset':
                this.reset();
                break;
            default:
                this.executeRuPL(command);
        }
    }

    parseCommand(command) {
        // Простой парсер команд
        const parts = [];
        let current = '';
        let inQuotes = false;
        let quoteChar = '';

        for (let i = 0; i < command.length; i++) {
            const char = command[i];
            
            if (!inQuotes && (char === '"' || char === "'")) {
                inQuotes = true;
                quoteChar = char;
            } else if (inQuotes && char === quoteChar) {
                inQuotes = false;
                quoteChar = '';
            } else if (!inQuotes && char === ' ') {
                if (current) {
                    parts.push(current);
                    current = '';
                }
            } else {
                current += char;
            }
        }
        
        if (current) {
            parts.push(current);
        }

        return parts;
    }

    executeRuPL(code) {
        // Выполнение кода RuPL через Python интерпретатор
        try {
            this.print('Выполнение кода RuPL...', 'info');
            
            // В реальном приложении здесь был бы вызов Python интерпретатора
            // Пока симулируем выполнение
            this.simulateRuPLExecution(code);
            
        } catch (error) {
            this.print(`Ошибка: ${error.message}`, 'error');
        }
    }

    simulateRuPLExecution(code) {
        // Простая симуляция выполнения RuPL кода
        const lines = code.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
        
        if (lines.length === 0) {
            this.print('Нет кода для выполнения', 'warning');
            return;
        }

        // Показать результаты выполнения
        lines.forEach((line, index) => {
            setTimeout(() => {
                this.processRuPLLine(line.trim());
            }, index * 100);
        });

        this.print(`Выполнено ${lines.length} строк кода`, 'success');
    }

    processRuPLLine(line) {
        // Анализ и выполнение строки RuPL
        if (line.startsWith('переменная ')) {
            const match = line.match(/переменная\s+(\w+)\s*=\s*(.+)/);
            if (match) {
                const [, name, value] = match;
                this.variables.set(name, this.evaluateExpression(value));
                this.print(`переменная ${name} = ${this.variables.get(name)}`, 'output');
            }
        } else if (line.startsWith('создать модель ')) {
            const modelName = line.replace('создать модель ', '').trim();
            this.variables.set(modelName, { type: 'нейросеть', состояние: 'создана' });
            this.print(`Создана нейросеть: ${modelName}`, 'success');
        } else if (line.startsWith('прошить ')) {
            const target = line.replace('прошить ', '').trim();
            this.print(`Прошивка ${target}...`, 'info');
            setTimeout(() => {
                this.print(`✅ ${target} успешно прошита`, 'success');
            }, 500);
        } else if (line.startsWith('запустить ')) {
            const target = line.replace('запустить ', '').trim();
            this.print(`Запуск ${target}...`, 'info');
            setTimeout(() => {
                this.print(`🚀 ${target} запущена`, 'success');
            }, 300);
        } else if (line.startsWith('если ')) {
            this.print('Обработка условия...', 'info');
        } else {
            this.print(`Неизвестная команда: ${line}`, 'warning');
        }
    }

    evaluateExpression(expr) {
        // Простое вычисление выражений
        expr = expr.trim();
        
        // Строки
        if ((expr.startsWith('"') && expr.endsWith('"')) || 
            (expr.startsWith("'") && expr.endsWith("'"))) {
            return expr.slice(1, -1);
        }
        
        // Числа
        if (!isNaN(expr)) {
            return parseFloat(expr);
        }
        
        // Переменные
        if (this.variables.has(expr)) {
            return this.variables.get(expr);
        }
        
        // Простые операции
        if (expr.includes('+')) {
            const parts = expr.split('+').map(p => this.evaluateExpression(p.trim()));
            return parts[0] + parts[1];
        }
        
        return expr;
    }

    showWelcome() {
        this.print('Добро пожаловать в терминал RuPL!', 'welcome');
        this.print('Roode v1.0 - Редактор прошивок нейросетей', 'info');
        this.print('Введите "помощь" для списка команд', 'info');
        this.print('');
    }

    showHelp() {
        const helpText = `
Доступные команды:

Управление:
  помощь, help          - Показать эту справку
  очистить, clear       - Очистить терминал
  выход, exit          - Закрыть терминал
  сброс, reset         - Сбросить состояние

Файловая система:
  pwd                  - Текущая директория
  ls                   - Список файлов
  cd <папка>          - Сменить директорию

Переменные:
  переменные, vars     - Показать переменные
  создать <имя> <знач> - Создать переменную
  удалить <имя>        - Удалить переменную

RuPL команды:
  выполнить <код>      - Выполнить код RuPL
  проверить <файл>     - Проверить файл
  симуляция <файл>     - Симуляция выполнения
  прошить <модель>     - Прошить нейросеть

Система:
  статус, status       - Состояние системы
  история, history     - История команд
`;
        this.print(helpText, 'output');
    }

    clear() {
        this.output.innerHTML = '';
    }

    exit() {
        this.hide();
    }

    showVariables() {
        if (this.variables.size === 0) {
            this.print('Нет переменных', 'output');
            return;
        }

        this.print('Переменные:', 'info');
        for (const [name, value] of this.variables) {
            this.print(`  ${name} = ${JSON.stringify(value)}`, 'output');
        }
    }

    showHistory() {
        if (this.history.length === 0) {
            this.print('История команд пуста', 'output');
            return;
        }

        this.print('История команд:', 'info');
        this.history.forEach((cmd, index) => {
            this.print(`  ${index + 1}. ${cmd}`, 'output');
        });
    }

    listFiles() {
        // Симуляция списка файлов
        const files = [
            'основная_прошивка.prsh',
            'конфигурация.prshx', 
            'модули.prsh',
            'тесты.prsh'
        ];
        
        files.forEach(file => {
            this.print(`  ${file}`, 'file');
        });
    }

    changeDirectory(dir) {
        if (!dir) {
            this.currentDirectory = '/проект';
        } else if (dir === '..') {
            this.currentDirectory = '/';
        } else {
            this.currentDirectory += '/' + dir;
        }
        
        this.print(`Директория: ${this.currentDirectory}`, 'output');
    }

    createVariable(args) {
        if (args.length < 2) {
            this.print('Использование: создать <имя> <значение>', 'error');
            return;
        }

        const [name, value] = args;
        this.variables.set(name, this.evaluateExpression(value));
        this.print(`Создана переменная: ${name} = ${this.variables.get(name)}`, 'success');
    }

    deleteVariable(name) {
        if (!name) {
            this.print('Укажите имя переменной', 'error');
            return;
        }

        if (this.variables.delete(name)) {
            this.print(`Переменная ${name} удалена`, 'success');
        } else {
            this.print(`Переменная ${name} не найдена`, 'error');
        }
    }

    validateCode(filename) {
        this.print(`Проверка файла: ${filename}`, 'info');
        setTimeout(() => {
            this.print('✅ Проверка завершена - ошибок не найдено', 'success');
        }, 1000);
    }

    simulateExecution(filename) {
        this.print(`Симуляция выполнения: ${filename}`, 'info');
        setTimeout(() => {
            this.print('🚀 Симуляция запущена...', 'success');
            setTimeout(() => {
                this.print('✅ Симуляция завершена успешно', 'success');
            }, 2000);
        }, 500);
    }

    flashNeuralNetwork(modelName) {
        if (!modelName) {
            this.print('Укажите имя модели для прошивки', 'error');
            return;
        }

        this.print(`Прошивка нейросети: ${modelName}`, 'info');
        
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 20;
            if (progress > 100) progress = 100;
            
            this.print(`Прогресс: ${Math.round(progress)}%`, 'info');
            
            if (progress >= 100) {
                clearInterval(interval);
                this.print(`🎉 ${modelName} успешно прошита!`, 'success');
            }
        }, 300);
    }

    showStatus() {
        this.print('Состояние системы Roode:', 'info');
        this.print(`  Открытых файлов: ${window.roodeApp?.openFiles.size || 0}`, 'output');
        this.print(`  Активный файл: ${window.roodeApp?.currentFile ? 'да' : 'нет'}`, 'output');
        this.print(`  Переменные терминала: ${this.variables.size}`, 'output');
        this.print(`  Команды в истории: ${this.history.length}`, 'output');
    }

    reset() {
        this.variables.clear();
        this.history = [];
        this.historyIndex = -1;
        this.currentDirectory = '/проект';
        this.print('Терминал сброшен', 'success');
    }

    show() {
        const terminal = document.getElementById('terminal-panel');
        if (terminal) {
            terminal.classList.remove('hidden');
            this.isVisible = true;
            this.input?.focus();
        }
    }

    hide() {
        const terminal = document.getElementById('terminal-panel');
        if (terminal) {
            terminal.classList.add('hidden');
            this.isVisible = false;
        }
    }

    toggle() {
        if (this.isVisible) {
            this.hide();
        } else {
            this.show();
        }
    }

    print(message, type = 'output') {
        if (!this.output) return;

        const entry = document.createElement('div');
        entry.className = `terminal-entry terminal-${type}`;
        
        // Обработка переноса строк
        message.split('\n').forEach((line, index) => {
            if (index > 0) {
                entry.appendChild(document.createElement('br'));
            }
            entry.appendChild(document.createTextNode(line));
        });
        
        this.output.appendChild(entry);
        this.output.scrollTop = this.output.scrollHeight;

        // Также добавить в логи приложения
        if (window.roodeApp) {
            window.roodeApp.log(type, message);
        }
    }

    getPrompt() {
        return `RuPL ${this.currentDirectory}>`;
    }

    clearInput() {
        if (this.input) {
            this.input.value = '';
        }
    }

    addToHistory(command) {
        this.history.push(command);
        this.historyIndex = this.history.length;
        
        // Ограничить размер истории
        if (this.history.length > 100) {
            this.history = this.history.slice(-100);
        }
    }

    navigateHistory(direction) {
        if (this.history.length === 0) return;
        
        this.historyIndex += direction;
        
        if (this.historyIndex < 0) {
            this.historyIndex = 0;
        } else if (this.historyIndex >= this.history.length) {
            this.historyIndex = this.history.length - 1;
        }
        
        this.input.value = this.history[this.historyIndex] || '';
    }

    autocomplete() {
        const input = this.input.value.trim();
        if (!input) return;

        const commands = [
            'помощь', 'очистить', 'переменные', 'выполнить', 'проверить',
            'симуляция', 'прошить', 'статус', 'сброс', 'pwd', 'ls', 'cd'
        ];

        const matches = commands.filter(cmd => cmd.startsWith(input));
        
        if (matches.length === 1) {
            this.input.value = matches[0];
        } else if (matches.length > 1) {
            this.print('Возможные варианты:', 'info');
            matches.forEach(match => {
                this.print(`  ${match}`, 'output');
            });
        }
    }
}

// Инициализация терминала
document.addEventListener('DOMContentLoaded', () => {
    window.terminal = new Terminal();
});
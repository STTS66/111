/**
 * Редактор кода для Roode
 * Подсветка синтаксиса и функции редактирования
 */

class CodeEditor {
    constructor() {
        this.editor = null;
        this.lineNumbers = null;
        this.syntaxHighlighting = true;
        this.autoIndent = true;
        this.tabSize = 4;
        
        this.init();
    }

    init() {
        this.editor = document.getElementById('code-editor');
        this.lineNumbers = document.getElementById('line-numbers');
        
        if (this.editor) {
            this.setupEventListeners();
            this.updateLineNumbers();
            this.startSyntaxHighlighting();
        }
    }

    setupEventListeners() {
        // Обновление при изменении содержимого
        this.editor.addEventListener('input', () => {
            this.handleContentChange();
        });

        // Отслеживание позиции курсора
        this.editor.addEventListener('click', () => {
            this.updateCursorPosition();
        });

        this.editor.addEventListener('keyup', () => {
            this.updateCursorPosition();
        });

        // Обработка нажатия Tab
        this.editor.addEventListener('keydown', (e) => {
            this.handleTabKey(e);
        });

        // Автодополнение
        this.editor.addEventListener('keyup', (e) => {
            this.handleAutocomplete(e);
        });

        // Подсветка текущей строки
        this.editor.addEventListener('keyup', () => {
            this.highlightCurrentLine();
        });
    }

    handleContentChange() {
        this.updateLineNumbers();
        this.highlightSyntax();
        this.markAsModified();
        this.updateStatusBar();
    }

    handleTabKey(e) {
        if (e.key === 'Tab') {
            e.preventDefault();
            this.insertTab();
        } else if (e.key === 'Enter') {
            this.handleEnterKey();
        }
    }

    insertTab() {
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const value = this.editor.value;
        
        const tabSpaces = ' '.repeat(this.tabSize);
        
        // Вставка табуляции
        this.editor.value = value.substring(0, start) + tabSpaces + value.substring(end);
        this.editor.selectionStart = this.editor.selectionEnd = start + tabSpaces.length;
        
        this.handleContentChange();
    }

    handleEnterKey() {
        if (!this.autoIndent) return;
        
        const start = this.editor.selectionStart;
        const value = this.editor.value;
        const lines = value.substring(0, start).split('\n');
        const currentLine = lines[lines.length - 1];
        
        // Подсчет отступов текущей строки
        const indentMatch = currentLine.match(/^(\s*)/);
        const currentIndent = indentMatch ? indentMatch[1] : '';
        
        // Определение нужного отступа
        let newIndent = currentIndent;
        
        // Увеличить отступ после ключевых слов, которые начинают блок
        if (this.shouldIncreaseIndent(currentLine)) {
            newIndent += ' '.repeat(this.tabSize);
        }
        // Уменьшить отступ после ключевых слов, которые заканчивают блок
        else if (this.shouldDecreaseIndent(currentLine)) {
            newIndent = currentIndent.substring(0, Math.max(0, currentIndent.length - this.tabSize));
        }
        
        // Вставка новой строки с правильным отступом
        setTimeout(() => {
            const newStart = this.editor.selectionStart;
            const newValue = this.editor.value;
            const beforeCursor = newValue.substring(0, newStart);
            const afterCursor = newValue.substring(newStart);
            
            this.editor.value = beforeCursor + newIndent + afterCursor;
            this.editor.selectionStart = this.editor.selectionEnd = newStart + newIndent.length;
            
            this.handleContentChange();
        }, 0);
    }

    shouldIncreaseIndent(line) {
        const trimmed = line.trim();
        return trimmed.endsWith(':') && 
               (trimmed.startsWith('если') || 
                trimmed.startsWith('иначе') || 
                trimmed.startsWith('для') || 
                trimmed.startsWith('пока') || 
                trimmed.startsWith('функция'));
    }

    shouldDecreaseIndent(line) {
        const trimmed = line.trim();
        return trimmed.startsWith('конец_если') || 
               trimmed.startsWith('конец_цикла') || 
               trimmed.startsWith('конец_функции');
    }

    updateLineNumbers() {
        if (!this.editor || !this.lineNumbers) return;
        
        const lines = this.editor.value.split('\n');
        const currentLine = this.getCurrentLineNumber();
        
        const numbersHtml = lines.map((_, index) => {
            const lineNumber = index + 1;
            const className = lineNumber === currentLine ? 'line-number current' : 'line-number';
            return `<div class="${className}">${lineNumber}</div>`;
        }).join('');
        
        this.lineNumbers.innerHTML = numbersHtml;
    }

    getCurrentLineNumber() {
        if (!this.editor) return 1;
        
        const start = this.editor.selectionStart;
        const value = this.editor.value.substring(0, start);
        return value.split('\n').length;
    }

    getCurrentColumn() {
        if (!this.editor) return 1;
        
        const start = this.editor.selectionStart;
        const value = this.editor.value.substring(0, start);
        const lines = value.split('\n');
        return lines[lines.length - 1].length + 1;
    }

    highlightSyntax() {
        if (!this.syntaxHighlighting) return;
        if (!this.editor) return;
        
        const code = this.editor.value;
        const highlightedCode = this.highlightRuPL(code);
        
        // Сохранить позицию курсора
        const cursorPos = this.editor.selectionStart;
        
        // Применить подсветку (в реальном приложении здесь был бы textarea с overlay)
        // Пока просто обновляем номера строк
        this.updateLineNumbers();
    }

    highlightRuPL(code) {
        // Ключевые слова RuPL
        const keywords = [
            'если', 'иначе', 'если_то', 'иначе_если', 'конец_если',
            'для', 'пока', 'цикл', 'конец_цикла', 'выход', 'продолжить',
            'функция', 'конец_функции', 'вернуть', 'параметры', 'параметр',
            'переменная', 'константа', 'тип', 'истина', 'ложь', 'ноль',
            'создать', 'модель', 'нейрон', 'слой', 'данные', 'обучение',
            'прошить', 'запустить', 'остановить', 'память', 'процессор'
        ];
        
        let highlighted = code;
        
        // Подсветка ключевых слов
        keywords.forEach(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'g');
            highlighted = highlighted.replace(regex, `<span class="rupl-keyword">${keyword}</span>`);
        });
        
        // Подсветка строк
        highlighted = highlighted.replace(/"([^"]*)"/g, '<span class="rupl-string">"$1"</span>');
        highlighted = highlighted.replace(/'([^']*)'/g, '<span class="rupl-string">\'$1\'</span>');
        
        // Подсветка чисел
        highlighted = highlighted.replace(/\b\d+\.?\d*\b/g, '<span class="rupl-number">$&</span>');
        
        // Подсветка комментариев
        highlighted = highlighted.replace(/#.*$/gm, '<span class="rupl-comment">$&</span>');
        
        return highlighted;
    }

    handleAutocomplete(e) {
        if (e.ctrlKey || e.altKey || e.metaKey) return;
        
        const start = this.editor.selectionStart;
        const value = this.editor.value;
        const beforeCursor = value.substring(0, start);
        const afterCursor = value.substring(start);
        
        // Получить слово перед курсором
        const wordMatch = beforeCursor.match(/(\w+)$/);
        if (!wordMatch) return;
        
        const currentWord = wordMatch[1];
        if (currentWord.length < 2) return;
        
        const suggestions = this.getAutocompleteSuggestions(currentWord);
        if (suggestions.length > 0) {
            this.showAutocompleteDropdown(currentWord, suggestions);
        } else {
            this.hideAutocompleteDropdown();
        }
    }

    getAutocompleteSuggestions(currentWord) {
        const keywords = [
            'если', 'иначе', 'функция', 'переменная', 'константа',
            'создать', 'модель', 'прошить', 'запустить', 'остановить',
            'для', 'пока', 'вернуть', 'нейрон', 'слой', 'данные'
        ];
        
        return keywords.filter(keyword => 
            keyword.startsWith(currentWord.toLowerCase())
        );
    }

    showAutocompleteDropdown(currentWord, suggestions) {
        this.hideAutocompleteDropdown();
        
        const dropdown = document.createElement('div');
        dropdown.className = 'autocomplete-dropdown';
        dropdown.id = 'autocomplete-dropdown';
        
        suggestions.forEach((suggestion, index) => {
            const item = document.createElement('div');
            item.className = 'autocomplete-item';
            if (index === 0) item.classList.add('selected');
            item.textContent = suggestion;
            item.dataset.value = suggestion;
            
            item.addEventListener('click', () => {
                this.insertAutocompleteSuggestion(currentWord, suggestion);
            });
            
            dropdown.appendChild(item);
        });
        
        // Позиционирование
        const rect = this.editor.getBoundingClientRect();
        const cursorPos = this.editor.selectionStart;
        const lines = this.editor.value.substring(0, cursorPos).split('\n');
        const currentLine = lines.length;
        const currentColumn = lines[lines.length - 1].length;
        
        const top = rect.top + (currentLine * 1.6 * 14) + 20; // Приблизительная высота строки
        const left = rect.left + (currentColumn * 8) + 60; // Приблизительная ширина символа
        
        dropdown.style.top = `${top}px`;
        dropdown.style.left = `${left}px`;
        
        document.body.appendChild(dropdown);
        
        // Обработка навигации
        this.setupAutocompleteNavigation(dropdown);
    }

    hideAutocompleteDropdown() {
        const dropdown = document.getElementById('autocomplete-dropdown');
        if (dropdown) {
            dropdown.remove();
        }
    }

    setupAutocompleteNavigation(dropdown) {
        const items = dropdown.querySelectorAll('.autocomplete-item');
        let selectedIndex = 0;
        
        const selectItem = (index) => {
            items.forEach(item => item.classList.remove('selected'));
            if (items[index]) {
                items[index].classList.add('selected');
                selectedIndex = index;
            }
        };
        
        const navigate = (e) => {
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    selectItem(Math.min(selectedIndex + 1, items.length - 1));
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    selectItem(Math.max(selectedIndex - 1, 0));
                    break;
                case 'Enter':
                case 'Tab':
                    e.preventDefault();
                    if (items[selectedIndex]) {
                        items[selectedIndex].click();
                    }
                    break;
                case 'Escape':
                    this.hideAutocompleteDropdown();
                    break;
            }
        };
        
        document.addEventListener('keydown', navigate, { once: true });
    }

    insertAutocompleteSuggestion(currentWord, suggestion) {
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const value = this.editor.value;
        
        // Найти начало слова
        const wordStart = start - currentWord.length;
        
        // Заменить слово на предложение
        this.editor.value = value.substring(0, wordStart) + suggestion + value.substring(end);
        this.editor.selectionStart = this.editor.selectionEnd = wordStart + suggestion.length;
        
        this.hideAutocompleteDropdown();
        this.handleContentChange();
    }

    highlightCurrentLine() {
        // Убрать предыдущую подсветку
        const existing = document.querySelector('.editor-line-highlight');
        if (existing) {
            existing.remove();
        }
        
        // Добавить подсветку текущей строки
        const currentLine = this.getCurrentLineNumber();
        const highlight = document.createElement('div');
        highlight.className = 'editor-line-highlight';
        highlight.style.top = `${(currentLine - 1) * 1.6 * 14}px`;
        
        if (this.lineNumbers) {
            this.lineNumbers.appendChild(highlight);
        }
    }

    updateCursorPosition() {
        const line = this.getCurrentLineNumber();
        const column = this.getCurrentColumn();
        
        // Обновить статусную строку
        const cursorPosition = document.getElementById('cursor-position');
        if (cursorPosition) {
            cursorPosition.textContent = `Строка ${line}, Столбец ${column}`;
        }
    }

    markAsModified() {
        if (window.roodeApp && window.roodeApp.currentFile) {
            const file = window.roodeApp.openFiles.get(window.roodeApp.currentFile);
            if (file) {
                file.content = this.editor.value;
                file.modified = true;
                window.roodeApp.unsavedChanges.add(window.roodeApp.currentFile);
                window.roodeApp.updateTabStatus(window.roodeApp.currentFile);
            }
        }
    }

    updateStatusBar() {
        window.roodeApp?.updateStatusBar();
    }

    startSyntaxHighlighting() {
        // Запуск периодической подсветки синтаксиса
        setInterval(() => {
            if (this.syntaxHighlighting && document.activeElement === this.editor) {
                this.highlightSyntax();
            }
        }, 1000);
    }

    // Публичные методы
    setSyntaxHighlighting(enabled) {
        this.syntaxHighlighting = enabled;
    }

    setAutoIndent(enabled) {
        this.autoIndent = enabled;
    }

    setTabSize(size) {
        this.tabSize = size;
    }

    getSelectedText() {
        return this.editor.value.substring(
            this.editor.selectionStart,
            this.editor.selectionEnd
        );
    }

    insertText(text) {
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const value = this.editor.value;
        
        this.editor.value = value.substring(0, start) + text + value.substring(end);
        this.editor.selectionStart = this.editor.selectionEnd = start + text.length;
        
        this.handleContentChange();
    }

    replaceSelectedText(text) {
        this.insertText(text);
    }

    focus() {
        if (this.editor) {
            this.editor.focus();
        }
    }

    getValue() {
        return this.editor ? this.editor.value : '';
    }

    setValue(value) {
        if (this.editor) {
            this.editor.value = value;
            this.handleContentChange();
        }
    }
}

// Инициализация редактора
document.addEventListener('DOMContentLoaded', () => {
    window.codeEditor = new CodeEditor();
});
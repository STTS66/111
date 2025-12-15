/**
 * Поиск и замена для Roode
 * Функции поиска и замены в редакторе
 */

class SearchManager {
    constructor() {
        this.searchInput = null;
        this.replaceInput = null;
        this.searchResults = [];
        this.currentResultIndex = -1;
        this.isVisible = false;
        
        this.init();
    }

    init() {
        this.searchInput = document.getElementById('search-input');
        this.replaceInput = document.getElementById('replace-input');
        
        if (this.searchInput) {
            this.setupEventListeners();
        }
    }

    setupEventListeners() {
        // Поиск при вводе
        this.searchInput.addEventListener('input', () => {
            this.performSearch();
        });

        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                if (e.shiftKey) {
                    this.searchPrevious();
                } else {
                    this.searchNext();
                }
            }
        });

        // Замена
        this.replaceInput?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.replaceCurrent();
            }
        });
    }

    performSearch() {
        const searchTerm = this.searchInput?.value.trim();
        const editor = document.getElementById('code-editor');
        
        if (!searchTerm || !editor) {
            this.clearSearchResults();
            return;
        }

        const content = editor.value;
        this.searchResults = this.findAllOccurrences(content, searchTerm);
        this.currentResultIndex = this.searchResults.length > 0 ? 0 : -1;
        
        this.highlightSearchResults(searchTerm);
        this.updateSearchStatus();
    }

    findAllOccurrences(text, searchTerm) {
        const results = [];
        const regex = new RegExp(this.escapeRegex(searchTerm), 'gi');
        let match;
        
        while ((match = regex.exec(text)) !== null) {
            results.push({
                start: match.index,
                end: match.index + match[0].length,
                text: match[0]
            });
        }
        
        return results;
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    highlightSearchResults(searchTerm) {
        const editor = document.getElementById('code-editor');
        if (!editor) return;

        const content = editor.value;
        const highlightedContent = this.highlightText(content, searchTerm, this.searchResults);
        
        // В реальном приложении здесь был бы overlay для подсветки
        // Пока просто сохраняем результаты для навигации
        this.editor = editor;
        this.searchTerm = searchTerm;
    }

    highlightText(text, searchTerm, results) {
        // Простая подсветка (в реальном приложении нужен textarea с overlay)
        let highlighted = text;
        
        results.forEach((result, index) => {
            const before = highlighted.substring(0, result.start);
            const match = highlighted.substring(result.start, result.end);
            const after = highlighted.substring(result.end);
            
            highlighted = before + `[[HIGHLIGHT_${index}]]` + after;
        });
        
        return highlighted;
    }

    searchNext() {
        if (this.searchResults.length === 0) return;
        
        this.currentResultIndex = (this.currentResultIndex + 1) % this.searchResults.length;
        this.goToResult(this.currentResultIndex);
    }

    searchPrevious() {
        if (this.searchResults.length === 0) return;
        
        this.currentResultIndex = this.currentResultIndex <= 0 
            ? this.searchResults.length - 1 
            : this.currentResultIndex - 1;
        this.goToResult(this.currentResultIndex);
    }

    goToResult(index) {
        if (index < 0 || index >= this.searchResults.length) return;
        
        const result = this.searchResults[index];
        const editor = document.getElementById('code-editor');
        
        if (!editor) return;
        
        // Установить курсор на найденный текст
        editor.focus();
        editor.setSelectionRange(result.start, result.end);
        
        // Прокрутить к найденному тексту
        this.scrollToPosition(result.start);
        
        this.updateSearchStatus();
    }

    scrollToPosition(position) {
        const editor = document.getElementById('code-editor');
        if (!editor) return;
        
        const content = editor.value.substring(0, position);
        const lines = content.split('\n');
        const targetLine = lines.length - 1;
        
        // Приблизительная прокрутка
        const scrollTop = targetLine * 20; // примерная высота строки
        editor.scrollTop = scrollTop;
    }

    replaceCurrent() {
        if (this.currentResultIndex < 0 || this.currentResultIndex >= this.searchResults.length) {
            return;
        }
        
        const replaceTerm = this.replaceInput?.value ?? '';
        const result = this.searchResults[this.currentResultIndex];
        const editor = document.getElementById('code-editor');
        
        if (!editor) return;
        
        const content = editor.value;
        const before = content.substring(0, result.start);
        const after = content.substring(result.end);
        
        editor.value = before + replaceTerm + after;
        
        // Обновить позиции для следующего поиска
        const newLength = replaceTerm.length - result.text.length;
        this.searchResults.forEach((r, index) => {
            if (index > this.currentResultIndex) {
                r.start += newLength;
                r.end += newLength;
            }
        });
        
        // Перевыполнить поиск для обновления результатов
        this.performSearch();
        
        if (window.roodeApp) {
            window.roodeApp.log('info', `Заменено: "${result.text}" → "${replaceTerm}"`);
        }
    }

    replaceAll() {
        const searchTerm = this.searchInput?.value.trim();
        const replaceTerm = this.replaceInput?.value ?? '';
        const editor = document.getElementById('code-editor');
        
        if (!searchTerm || !editor) return;
        
        const content = editor.value;
        const regex = new RegExp(this.escapeRegex(searchTerm), 'g');
        const newContent = content.replace(regex, replaceTerm);
        const replaceCount = (content.match(regex) || []).length;
        
        if (replaceCount > 0) {
            editor.value = newContent;
            this.clearSearchResults();
            this.performSearch();
            
            if (window.roodeApp) {
                window.roodeApp.log('info', `Заменено ${replaceCount} вхождений`);
            }
        }
    }

    clearSearchResults() {
        this.searchResults = [];
        this.currentResultIndex = -1;
        this.updateSearchStatus();
        
        // Убрать подсветку
        const editor = document.getElementById('code-editor');
        if (editor) {
            // В реальном приложении здесь убиралась бы подсветка
        }
    }

    updateSearchStatus() {
        const statusElement = document.getElementById('search-status');
        if (statusElement) {
            if (this.searchResults.length === 0) {
                statusElement.textContent = 'Совпадений не найдено';
            } else {
                statusElement.textContent = `${this.currentResultIndex + 1} из ${this.searchResults.length}`;
            }
        }
    }

    show() {
        const searchPanel = document.getElementById('search-panel');
        if (searchPanel) {
            searchPanel.classList.remove('hidden');
            this.isVisible = true;
            this.searchInput?.focus();
            this.searchInput?.select();
        }
    }

    hide() {
        const searchPanel = document.getElementById('search-panel');
        if (searchPanel) {
            searchPanel.classList.add('hidden');
            this.isVisible = false;
            this.clearSearchResults();
        }
    }

    toggleReplace() {
        const replaceControls = document.getElementById('replace-controls');
        if (replaceControls) {
            replaceControls.classList.toggle('hidden');
        }
    }

    // Регулярные выражения
    useRegex() {
        this.performSearch();
    }

    useCaseSensitive() {
        this.performSearch();
    }

    useWholeWord() {
        this.performSearch();
    }

    // Навигация по результатам
    selectNextResult() {
        this.searchNext();
    }

    selectPreviousResult() {
        this.searchPrevious();
    }

    // Получение информации о поиске
    getSearchTerm() {
        return this.searchInput?.value ?? '';
    }

    getReplaceTerm() {
        return this.replaceInput?.value ?? '';
    }

    getResultsCount() {
        return this.searchResults.length;
    }

    getCurrentResultIndex() {
        return this.currentResultIndex;
    }

    // Поиск в файлах проекта
    searchInFiles(searchTerm, fileFilter = null) {
        if (!window.roodeApp || !window.roodeApp.projectFiles) {
            return [];
        }
        
        const results = [];
        
        for (const [fileName, fileData] of window.roodeApp.projectFiles) {
            if (fileFilter && !fileName.match(fileFilter)) continue;
            
            const content = fileData.content || '';
            const fileResults = this.findAllOccurrences(content, searchTerm);
            
            fileResults.forEach(result => {
                results.push({
                    fileName: fileName,
                    line: this.getLineNumber(content, result.start),
                    column: this.getColumnNumber(content, result.start),
                    text: result.text,
                    context: this.getContext(content, result.start, result.end)
                });
            });
        }
        
        return results;
    }

    getLineNumber(content, position) {
        return content.substring(0, position).split('\n').length;
    }

    getColumnNumber(content, position) {
        const lines = content.substring(0, position).split('\n');
        return lines[lines.length - 1].length + 1;
    }

    getContext(content, start, end, contextLength = 50) {
        const contextStart = Math.max(0, start - contextLength);
        const contextEnd = Math.min(content.length, end + contextLength);
        
        let context = content.substring(contextStart, contextEnd);
        
        if (contextStart > 0) context = '...' + context;
        if (contextEnd < content.length) context = context + '...';
        
        return context;
    }

    // Экспорт результатов поиска
    exportResults() {
        const results = this.searchInFiles(this.getSearchTerm());
        
        if (results.length === 0) {
            alert('Нет результатов для экспорта');
            return;
        }
        
        const exportData = {
            searchTerm: this.getSearchTerm(),
            timestamp: new Date().toISOString(),
            results: results
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: 'application/json'
        });
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `search-results-${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Инициализация поиска
document.addEventListener('DOMContentLoaded', () => {
    window.searchManager = new SearchManager();
});
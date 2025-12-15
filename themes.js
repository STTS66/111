/**
 * Управление темами для Roode
 * Переключение между темной и светлой темами
 */

class ThemeManager {
    constructor() {
        this.currentTheme = 'dark';
        this.availableThemes = new Map();
        this.customThemes = new Map();
        this.isSystemTheme = false;
        
        this.init();
    }

    init() {
        this.setupDefaultThemes();
        this.setupEventListeners();
        this.loadSavedTheme();
    }

    setupDefaultThemes() {
        // Темная тема (по умолчанию)
        this.availableThemes.set('dark', {
            name: 'Темная',
            description: 'Классическая темная тема',
            colors: {
                '--header-bg': '#2d3748',
                '--sidebar-bg': '#1a202c',
                '--sidebar-hover': '#2d3748',
                '--sidebar-active': '#4a5568',
                '--editor-bg': '#1a202c',
                '--tab-bg': '#2d3748',
                '--tab-hover': '#4a5568',
                '--line-numbers-bg': '#252d3d',
                '--search-bg': '#2d3748',
                '--terminal-bg': '#0d1117',
                '--terminal-header-bg': '#161b22',
                '--terminal-text': '#e6edf3',
                '--terminal-input-bg': '#21262d',
                '--logs-bg': '#0d1117',
                '--logs-header-bg': '#161b22',
                '--status-bg': '#21262d',
                '--modal-bg': '#2d3748',
                
                '--text-primary': '#e2e8f0',
                '--text-secondary': '#a0aec0',
                '--text-muted': '#718096',
                '--border-color': '#4a5568',
                '--toolbar-hover': '#4a5568',
                '--input-bg': '#1a202c',
                '--button-bg': '#4a5568',
                '--button-hover': '#718096',
                '--scrollbar-track': '#1a202c',
                '--scrollbar-thumb': '#4a5568',
                '--scrollbar-thumb-hover': '#718096',
                
                '--accent-color': '#3182ce',
                '--accent-hover': '#2c5282',
                '--error-color': '#e53e3e',
                '--warning-color': '#d69e2e',
                '--info-color': '#3182ce',
                '--success-color': '#38a169',
                
                '--progress-bg': '#4a5568',
                
                '--code-keyword': '#f687b3',
                '--code-string': '#68d391',
                '--code-number': '#fbd38d',
                '--code-comment': '#718096',
                '--code-function': '#63b3ed',
                '--code-variable': '#e2e8f0',
                '--code-operator': '#f6ad55',
                '--code-attribute': '#b794f4'
            }
        });

        // Светлая тема
        this.availableThemes.set('light', {
            name: 'Светлая',
            description: 'Классическая светлая тема',
            colors: {
                '--header-bg': '#f7fafc',
                '--sidebar-bg': '#ffffff',
                '--sidebar-hover': '#f7fafc',
                '--sidebar-active': '#e2e8f0',
                '--editor-bg': '#ffffff',
                '--tab-bg': '#f7fafc',
                '--tab-hover': '#e2e8f0',
                '--line-numbers-bg': '#f7fafc',
                '--search-bg': '#f7fafc',
                '--terminal-bg': '#ffffff',
                '--terminal-header-bg': '#f7fafc',
                '--terminal-text': '#2d3748',
                '--terminal-input-bg': '#f7fafc',
                '--logs-bg': '#ffffff',
                '--logs-header-bg': '#f7fafc',
                '--status-bg': '#f7fafc',
                '--modal-bg': '#ffffff',
                
                '--text-primary': '#2d3748',
                '--text-secondary': '#4a5568',
                '--text-muted': '#718096',
                '--border-color': '#e2e8f0',
                '--toolbar-hover': '#e2e8f0',
                '--input-bg': '#ffffff',
                '--button-bg': '#e2e8f0',
                '--button-hover': '#cbd5e0',
                '--scrollbar-track': '#f7fafc',
                '--scrollbar-thumb': '#cbd5e0',
                '--scrollbar-thumb-hover': '#a0aec0',
                
                '--accent-color': '#3182ce',
                '--accent-hover': '#2c5282',
                '--error-color': '#e53e3e',
                '--warning-color': '#d69e2e',
                '--info-color': '#3182ce',
                '--success-color': '#38a169',
                
                '--progress-bg': '#e2e8f0',
                
                '--code-keyword': '#d53f8c',
                '--code-string': '#38a169',
                '--code-number': '#d69e2e',
                '--code-comment': '#a0aec0',
                '--code-function': '#3182ce',
                '--code-variable': '#2d3748',
                '--code-operator': '#dd6b20',
                '--code-attribute': '#805ad5'
            }
        });

        // Высококонтрастная тема
        this.availableThemes.set('high-contrast', {
            name: 'Высокий контраст',
            description: 'Тема с высоким контрастом для лучшей читаемости',
            colors: {
                '--header-bg': '#000000',
                '--sidebar-bg': '#000000',
                '--sidebar-hover': '#333333',
                '--sidebar-active': '#666666',
                '--editor-bg': '#000000',
                '--tab-bg': '#333333',
                '--tab-hover': '#666666',
                '--line-numbers-bg': '#111111',
                '--search-bg': '#333333',
                '--terminal-bg': '#000000',
                '--terminal-header-bg': '#333333',
                '--terminal-text': '#ffffff',
                '--terminal-input-bg': '#111111',
                '--logs-bg': '#000000',
                '--logs-header-bg': '#333333',
                '--status-bg': '#333333',
                '--modal-bg': '#000000',
                
                '--text-primary': '#ffffff',
                '--text-secondary': '#cccccc',
                '--text-muted': '#999999',
                '--border-color': '#666666',
                '--toolbar-hover': '#666666',
                '--input-bg': '#111111',
                '--button-bg': '#333333',
                '--button-hover': '#666666',
                '--scrollbar-track': '#111111',
                '--scrollbar-thumb': '#666666',
                '--scrollbar-thumb-hover': '#999999',
                
                '--accent-color': '#00ff00',
                '--accent-hover': '#00cc00',
                '--error-color': '#ff0000',
                '--warning-color': '#ffff00',
                '--info-color': '#00ffff',
                '--success-color': '#00ff00',
                
                '--progress-bg': '#666666',
                
                '--code-keyword': '#ff00ff',
                '--code-string': '#00ff00',
                '--code-number': '#ffff00',
                '--code-comment': '#888888',
                '--code-function': '#00ffff',
                '--code-variable': '#ffffff',
                '--code-operator': '#ff8000',
                '--code-attribute': '#ff0080'
            }
        });

        // Специальная тема для RuPL
        this.availableThemes.set('rupl-theme', {
            name: 'RuPL Special',
            description: 'Специальная тема для языка RuPL',
            colors: {
                '--header-bg': '#1e3a8a',
                '--sidebar-bg': '#1e40af',
                '--sidebar-hover': '#3b82f6',
                '--sidebar-active': '#60a5fa',
                '--editor-bg': '#0f172a',
                '--tab-bg': '#1e40af',
                '--tab-hover': '#3b82f6',
                '--line-numbers-bg': '#1e293b',
                '--search-bg': '#1e40af',
                '--terminal-bg': '#0f172a',
                '--terminal-header-bg': '#1e3a8a',
                '--terminal-text': '#e2e8f0',
                '--terminal-input-bg': '#1e293b',
                '--logs-bg': '#0f172a',
                '--logs-header-bg': '#1e3a8a',
                '--status-bg': '#1e40af',
                '--modal-bg': '#1e40af',
                
                '--text-primary': '#f1f5f9',
                '--text-secondary': '#cbd5e1',
                '--text-muted': '#94a3b8',
                '--border-color': '#3b82f6',
                '--toolbar-hover': '#3b82f6',
                '--input-bg': '#0f172a',
                '--button-bg': '#3b82f6',
                '--button-hover': '#60a5fa',
                '--scrollbar-track': '#0f172a',
                '--scrollbar-thumb': '#3b82f6',
                '--scrollbar-thumb-hover': '#60a5fa',
                
                '--accent-color': '#f59e0b',
                '--accent-hover': '#d97706',
                '--error-color': '#ef4444',
                '--warning-color': '#f59e0b',
                '--info-color': '#3b82f6',
                '--success-color': '#10b981',
                
                '--progress-bg': '#3b82f6',
                
                '--code-keyword': '#f472b6',
                '--code-string': '#34d399',
                '--code-number': '#fbbf24',
                '--code-comment': '#94a3b8',
                '--code-function': '#60a5fa',
                '--code-variable': '#f1f5f9',
                '--code-operator': '#f59e0b',
                '--code-attribute': '#a78bfa'
            }
        });
    }

    setupEventListeners() {
        // Слушать изменения системной темы
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addListener((e) => {
                if (this.isSystemTheme) {
                    this.applyTheme(e.matches ? 'dark' : 'light');
                }
            });
        }

        // Сохранение темы при изменении
        document.addEventListener('themeChanged', (e) => {
            this.saveTheme(e.detail.theme);
        });
    }

    loadSavedTheme() {
        const savedTheme = localStorage.getItem('roode-theme');
        if (savedTheme && this.availableThemes.has(savedTheme)) {
            this.applyTheme(savedTheme);
        } else {
            // Определить тему системы
            const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            this.applyTheme(prefersDark ? 'dark' : 'light', false);
        }
    }

    applyTheme(themeName, save = true) {
        const theme = this.availableThemes.get(themeName) || this.customThemes.get(themeName);
        if (!theme) return false;

        // Применить CSS переменные
        Object.entries(theme.colors).forEach(([property, value]) => {
            document.documentElement.style.setProperty(property, value);
        });

        // Установить класс темы на body
        document.body.className = `theme-${themeName}`;

        this.currentTheme = themeName;
        
        if (save) {
            this.saveTheme(themeName);
        }

        // Вызвать событие изменения темы
        document.dispatchEvent(new CustomEvent('themeChanged', {
            detail: { theme: themeName, themeData: theme }
        }));

        return true;
    }

    saveTheme(themeName) {
        localStorage.setItem('roode-theme', themeName);
    }

    toggleTheme() {
        const themes = Array.from(this.availableThemes.keys());
        const currentIndex = themes.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themes.length;
        const nextTheme = themes[nextIndex];
        
        this.applyTheme(nextTheme);
        return nextTheme;
    }

    getCurrentTheme() {
        return this.currentTheme;
    }

    getAvailableThemes() {
        return Array.from(this.availableThemes.entries()).map(([key, theme]) => ({
            key,
            name: theme.name,
            description: theme.description
        }));
    }

    // Создание пользовательской темы
    createCustomTheme(name, description, colors) {
        const theme = {
            name,
            description,
            colors: { ...colors }
        };
        
        this.customThemes.set(name, theme);
        this.availableThemes.set(name, theme);
        
        return true;
    }

    // Импорт темы из JSON
    importTheme(themeJson) {
        try {
            const theme = JSON.parse(themeJson);
            
            if (!theme.name || !theme.colors) {
                throw new Error('Некорректный формат темы');
            }
            
            this.createCustomTheme(theme.name, theme.description || '', theme.colors);
            return true;
        } catch (error) {
            console.error('Ошибка импорта темы:', error);
            return false;
        }
    }

    // Экспорт темы в JSON
    exportTheme(themeName) {
        const theme = this.availableThemes.get(themeName) || this.customThemes.get(themeName);
        if (!theme) return null;
        
        return JSON.stringify(theme, null, 2);
    }

    // Удаление пользовательской темы
    deleteCustomTheme(themeName) {
        if (this.customThemes.has(themeName)) {
            this.customThemes.delete(themeName);
            this.availableThemes.delete(themeName);
            return true;
        }
        return false;
    }

    // Сброс к теме по умолчанию
    resetToDefault() {
        this.applyTheme('dark');
        this.isSystemTheme = false;
    }

    // Включение системной темы
    enableSystemTheme() {
        this.isSystemTheme = true;
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.applyTheme(prefersDark ? 'dark' : 'light');
    }

    // Отключение системной темы
    disableSystemTheme() {
        this.isSystemTheme = false;
    }

    // Предварительный просмотр темы
    previewTheme(themeName) {
        const theme = this.availableThemes.get(themeName) || this.customThemes.get(themeName);
        if (!theme) return false;

        // Временно применить тему без сохранения
        this.applyTheme(themeName, false);
        return true;
    }

    // Применить тему для предварительного просмотра с автоматическим возвратом
    previewThemeTemporary(themeName, duration = 3000) {
        const originalTheme = this.currentTheme;
        this.previewTheme(themeName);
        
        setTimeout(() => {
            this.applyTheme(originalTheme);
        }, duration);
    }

    // Получение статистики использования тем
    getThemeUsageStats() {
        const stats = localStorage.getItem('roode-theme-stats');
        return stats ? JSON.parse(stats) : {};
    }

    // Обновление статистики использования тем
    updateThemeUsageStats(themeName) {
        const stats = this.getThemeUsageStats();
        stats[themeName] = (stats[themeName] || 0) + 1;
        localStorage.setItem('roode-theme-stats', JSON.stringify(stats));
    }

    // Получение самой используемой темы
    getMostUsedTheme() {
        const stats = this.getThemeUsageStats();
        let maxUsage = 0;
        let mostUsedTheme = 'dark';
        
        Object.entries(stats).forEach(([theme, count]) => {
            if (count > maxUsage) {
                maxUsage = count;
                mostUsedTheme = theme;
            }
        });
        
        return mostUsedTheme;
    }

    // Валидация цветов темы
    validateThemeColors(colors) {
        const requiredColors = [
            '--header-bg', '--sidebar-bg', '--editor-bg', '--text-primary',
            '--accent-color', '--error-color', '--success-color'
        ];
        
        const missingColors = requiredColors.filter(color => !colors[color]);
        
        if (missingColors.length > 0) {
            return {
                valid: false,
                missing: missingColors
            };
        }
        
        return { valid: true };
    }
}

// Инициализация управления темами
document.addEventListener('DOMContentLoaded', () => {
    window.themeManager = new ThemeManager();
    
    // Обновить статистику использования при смене темы
    document.addEventListener('themeChanged', (e) => {
        window.themeManager.updateThemeUsageStats(e.detail.theme);
    });
});
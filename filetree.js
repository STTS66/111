/**
 * Дерево файлов для Roode
 * Управление файловой структурой проекта
 */

class FileTree {
    constructor() {
        this.container = null;
        this.files = new Map();
        this.expandedFolders = new Set();
        this.selectedFile = null;
        
        this.init();
    }

    init() {
        this.container = document.getElementById('file-tree');
        if (this.container) {
            this.setupEventListeners();
        }
    }

    setupEventListeners() {
        // Обработка кликов на файлы и папки
        this.container.addEventListener('click', (e) => {
            const fileItem = e.target.closest('.file-item');
            if (!fileItem) return;

            const type = fileItem.dataset.type;
            
            if (type === 'folder') {
                this.toggleFolder(fileItem);
            } else if (type === 'file') {
                this.selectFile(fileItem);
            }
        });

        // Контекстное меню
        this.container.addEventListener('contextmenu', (e) => {
            const fileItem = e.target.closest('.file-item');
            if (fileItem) {
                e.preventDefault();
                this.showContextMenu(e, fileItem);
            }
        });

        // Перетаскивание файлов
        this.setupDragAndDrop();
    }

    toggleFolder(folderItem) {
        const children = folderItem.querySelector('.file-children');
        if (!children) return;

        const isExpanded = this.expandedFolders.has(folderItem);
        
        if (isExpanded) {
            children.style.display = 'none';
            this.expandedFolders.delete(folderItem);
            folderItem.classList.remove('expanded');
            folderItem.classList.add('collapsed');
        } else {
            children.style.display = 'block';
            this.expandedFolders.add(folderItem);
            folderItem.classList.remove('collapsed');
            folderItem.classList.add('expanded');
        }
    }

    selectFile(fileItem) {
        // Убрать выделение с других файлов
        this.container.querySelectorAll('.file-item').forEach(item => {
            item.classList.remove('selected');
        });

        // Выделить текущий файл
        fileItem.classList.add('selected');
        this.selectedFile = fileItem;

        // Открыть файл в редакторе
        const fileName = fileItem.querySelector('.name').textContent;
        this.openFile(fileName);
    }

    openFile(fileName) {
        if (window.roodeApp) {
            window.roodeApp.openProjectFile(fileName);
        }
    }

    showContextMenu(e, fileItem) {
        // Создать контекстное меню
        const contextMenu = document.createElement('div');
        contextMenu.className = 'context-menu';
        contextMenu.style.position = 'absolute';
        contextMenu.style.left = e.pageX + 'px';
        contextMenu.style.top = e.pageY + 'px';
        contextMenu.style.background = 'var(--modal-bg)';
        contextMenu.style.border = '1px solid var(--border-color)';
        contextMenu.style.borderRadius = '4px';
        contextMenu.style.padding = '4px 0';
        contextMenu.style.zIndex = '1000';
        contextMenu.style.minWidth = '150px';

        const type = fileItem.dataset.type;
        const fileName = fileItem.querySelector('.name').textContent;

        // Пункты меню
        const menuItems = [];

        if (type === 'file') {
            menuItems.push(
                { text: 'Открыть', action: () => this.openFile(fileName) },
                { text: 'Переименовать', action: () => this.renameFile(fileItem) },
                { text: 'Удалить', action: () => this.deleteFile(fileItem) },
                { text: '---' },
                { text: 'Дублировать', action: () => this.duplicateFile(fileItem) }
            );
        } else {
            menuItems.push(
                { text: 'Создать файл', action: () => this.createFile(fileItem) },
                { text: 'Создать папку', action: () => this.createFolder(fileItem) },
                { text: '---' },
                { text: 'Обновить', action: () => this.refreshFolder(fileItem) }
            );
        }

        menuItems.forEach(item => {
            if (item.text === '---') {
                const separator = document.createElement('div');
                separator.style.height = '1px';
                separator.style.background = 'var(--border-color)';
                separator.style.margin = '4px 0';
                contextMenu.appendChild(separator);
            } else {
                const menuItem = document.createElement('div');
                menuItem.textContent = item.text;
                menuItem.style.padding = '8px 16px';
                menuItem.style.cursor = 'pointer';
                menuItem.style.color = 'var(--text-primary)';
                menuItem.style.fontSize = '13px';

                menuItem.addEventListener('mouseenter', () => {
                    menuItem.style.background = 'var(--sidebar-hover)';
                });

                menuItem.addEventListener('mouseleave', () => {
                    menuItem.style.background = 'transparent';
                });

                menuItem.addEventListener('click', () => {
                    item.action();
                    document.body.removeChild(contextMenu);
                });

                contextMenu.appendChild(menuItem);
            }
        });

        document.body.appendChild(contextMenu);

        // Закрытие меню при клике вне его
        const closeMenu = (e) => {
            if (!contextMenu.contains(e.target)) {
                document.body.removeChild(contextMenu);
                document.removeEventListener('click', closeMenu);
            }
        };

        setTimeout(() => {
            document.addEventListener('click', closeMenu);
        }, 0);
    }

    renameFile(fileItem) {
        const fileName = fileItem.querySelector('.name');
        const oldName = fileName.textContent;
        
        const input = document.createElement('input');
        input.type = 'text';
        input.value = oldName;
        input.style.width = '100%';
        input.style.background = 'var(--input-bg)';
        input.style.color = 'var(--text-primary)';
        input.style.border = '1px solid var(--accent-color)';
        input.style.borderRadius = '2px';
        input.style.padding = '2px 4px';
        input.style.fontSize = '13px';

        const finishRename = () => {
            const newName = input.value.trim();
            if (newName && newName !== oldName) {
                fileName.textContent = newName;
                this.files.delete(oldName);
                this.files.set(newName, this.files.get(oldName));
                
                if (window.roodeApp) {
                    window.roodeApp.log('info', `Файл переименован: ${oldName} → ${newName}`);
                }
            }
            fileItem.replaceChild(fileName, input);
        };

        input.addEventListener('blur', finishRename);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                finishRename();
            } else if (e.key === 'Escape') {
                fileItem.replaceChild(fileName, input);
            }
        });

        fileItem.replaceChild(input, fileName);
        input.focus();
        input.select();
    }

    deleteFile(fileItem) {
        const fileName = fileItem.querySelector('.name').textContent;
        
        if (confirm(`Удалить файл "${fileName}"?`)) {
            fileItem.remove();
            this.files.delete(fileName);
            
            if (window.roodeApp) {
                window.roodeApp.log('info', `Файл удален: ${fileName}`);
            }
        }
    }

    duplicateFile(fileItem) {
        const fileName = fileItem.querySelector('.name').textContent;
        const extension = fileName.split('.').pop();
        const baseName = fileName.substring(0, fileName.lastIndexOf('.'));
        
        let newName = `${baseName}_копия.${extension}`;
        let counter = 1;
        
        while (this.files.has(newName)) {
            newName = `${baseName}_копия_${counter}.${extension}`;
            counter++;
        }

        // Создать новый элемент файла
        const newFileItem = fileItem.cloneNode(true);
        newFileItem.querySelector('.name').textContent = newName;
        fileItem.parentNode.insertBefore(newFileItem, fileItem.nextSibling);

        this.files.set(newName, this.files.get(fileName));
        
        if (window.roodeApp) {
            window.roodeApp.log('info', `Файл продублирован: ${fileName} → ${newName}`);
        }
    }

    createFile(folderItem) {
        const fileName = prompt('Введите имя нового файла (.prsh или .prshx):');
        if (!fileName) return;

        if (!fileName.match(/\.(prsh|prshx)$/i)) {
            alert('Файл должен иметь расширение .prsh или .prshx');
            return;
        }

        const fileItem = this.createFileItem(fileName, 'file');
        const children = folderItem.querySelector('.file-children') || this.createChildrenContainer(folderItem);
        children.appendChild(fileItem);

        this.files.set(fileName, { type: 'prsh', content: '' });
        
        if (window.roodeApp) {
            window.roodeApp.log('info', `Создан файл: ${fileName}`);
        }
    }

    createFolder(folderItem) {
        const folderName = prompt('Введите имя новой папки:');
        if (!folderName) return;

        const newFolderItem = this.createFileItem(folderName, 'folder');
        const children = this.createChildrenContainer(newFolderItem);
        newFolderItem.appendChild(children);

        folderItem.querySelector('.file-children').appendChild(newFolderItem);
        
        if (window.roodeApp) {
            window.roodeApp.log('info', `Создана папка: ${folderName}`);
        }
    }

    refreshFolder(folderItem) {
        // Симуляция обновления папки
        if (window.roodeApp) {
            const folderName = folderItem.querySelector('.name').textContent;
            window.roodeApp.log('info', `Папка обновлена: ${folderName}`);
        }
    }

    createFileItem(name, type) {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.dataset.type = type;

        const icon = type === 'folder' ? '📁' : this.getFileIcon(name);
        
        fileItem.innerHTML = `
            <span class="icon">${icon}</span>
            <span class="name">${name}</span>
        `;

        if (type === 'folder') {
            fileItem.classList.add('expanded');
        }

        return fileItem;
    }

    createChildrenContainer(folderItem) {
        const children = document.createElement('div');
        children.className = 'file-children';
        folderItem.appendChild(children);
        return children;
    }

    getFileIcon(fileName) {
        const extension = fileName.split('.').pop().toLowerCase();
        
        switch (extension) {
            case 'prsh':
                return '📄';
            case 'prshx':
                return '⚙️';
            default:
                return '📄';
        }
    }

    setupDragAndDrop() {
        let draggedElement = null;

        this.container.addEventListener('dragstart', (e) => {
            const fileItem = e.target.closest('.file-item');
            if (fileItem && fileItem.dataset.type === 'file') {
                draggedElement = fileItem;
                e.dataTransfer.effectAllowed = 'move';
                fileItem.style.opacity = '0.5';
            }
        });

        this.container.addEventListener('dragend', (e) => {
            if (draggedElement) {
                draggedElement.style.opacity = '';
                draggedElement = null;
            }
        });

        this.container.addEventListener('dragover', (e) => {
            e.preventDefault();
            const folderItem = e.target.closest('.file-item[data-type="folder"]');
            if (folderItem && draggedElement) {
                folderItem.classList.add('drag-over');
            }
        });

        this.container.addEventListener('dragleave', (e) => {
            const folderItem = e.target.closest('.file-item[data-type="folder"]');
            if (folderItem) {
                folderItem.classList.remove('drag-over');
            }
        });

        this.container.addEventListener('drop', (e) => {
            e.preventDefault();
            const folderItem = e.target.closest('.file-item[data-type="folder"]');
            
            if (folderItem && draggedElement) {
                const children = folderItem.querySelector('.file-children') || this.createChildrenContainer(folderItem);
                children.appendChild(draggedElement);
                folderItem.classList.remove('drag-over');
                
                if (window.roodeApp) {
                    const fileName = draggedElement.querySelector('.name').textContent;
                    const folderName = folderItem.querySelector('.name').textContent;
                    window.roodeApp.log('info', `Файл перемещен в ${folderName}: ${fileName}`);
                }
            }
            
            draggedElement = null;
        });
    }

    loadFiles(fileMap) {
        this.container.innerHTML = '';
        this.files.clear();

        for (const [fileName, fileData] of fileMap) {
            this.files.set(fileName, fileData);
            const fileItem = this.createFileItem(fileName, 'file');
            this.container.appendChild(fileItem);
        }
    }

    addFile(fileName, fileData) {
        this.files.set(fileName, fileData);
        const fileItem = this.createFileItem(fileName, 'file');
        this.container.appendChild(fileItem);
    }

    removeFile(fileName) {
        this.files.delete(fileName);
        const fileItem = this.container.querySelector(`.file-item .name:contains("${fileName}")`);
        if (fileItem) {
            fileItem.closest('.file-item').remove();
        }
    }

    getSelectedFile() {
        return this.selectedFile;
    }

    getAllFiles() {
        return Array.from(this.files.keys());
    }

    expandAllFolders() {
        const folders = this.container.querySelectorAll('.file-item[data-type="folder"]');
        folders.forEach(folder => {
            const children = folder.querySelector('.file-children');
            if (children) {
                children.style.display = 'block';
                folder.classList.add('expanded');
                this.expandedFolders.add(folder);
            }
        });
    }

    collapseAllFolders() {
        const folders = this.container.querySelectorAll('.file-item[data-type="folder"]');
        folders.forEach(folder => {
            const children = folder.querySelector('.file-children');
            if (children) {
                children.style.display = 'none';
                folder.classList.remove('expanded');
                folder.classList.add('collapsed');
                this.expandedFolders.delete(folder);
            }
        });
    }

    filterFiles(filterText) {
        const fileItems = this.container.querySelectorAll('.file-item');
        
        fileItems.forEach(item => {
            const fileName = item.querySelector('.name').textContent.toLowerCase();
            const matches = fileName.includes(filterText.toLowerCase());
            
            item.style.display = matches ? 'flex' : 'none';
        });
    }

    clearFilter() {
        const fileItems = this.container.querySelectorAll('.file-item');
        fileItems.forEach(item => {
            item.style.display = 'flex';
        });
    }
}

// Инициализация дерева файлов
document.addEventListener('DOMContentLoaded', () => {
    window.fileTree = new FileTree();
});
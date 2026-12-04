// === DOM ELEMENTS ===
const search = document.getElementById('search');
const clock = document.getElementById('clock');
const categoriesContainer = document.getElementById('categories-container');
const addCategoryBtn = document.getElementById('add-category');
const settingsBtn = document.getElementById('settings-btn');
const settingsPanel = document.getElementById('settings-panel');
const resetBtn = document.getElementById('reset');
const showClockCheckbox = document.getElementById('show-clock');

const importBtn = document.getElementById('import');
const exportBtn = document.getElementById('export');
const importFileInput = document.getElementById('import-file');
const themeSelect = document.getElementById('theme-select');
const layoutSelect = document.getElementById('layout-select');

// Search Engine Elements
const searchEngineSelect = document.getElementById('search-engine-select');
const customSearchUrlInput = document.getElementById('custom-search-url-input');

// Accent Color Picker
const accentColorPicker = document.getElementById('accent-color-picker');


// === MODAL ELEMENTS ===
const categoryModal = document.getElementById('category-modal');
const categoryModalTitleText = document.getElementById('category-modal-title-text');
const categoryNameInput = document.getElementById('category-name-input');
const categorySaveBtn = document.getElementById('category-save-btn');
const categoryCancelBtn = document.getElementById('category-cancel-btn');

const bookmarkModal = document.getElementById('bookmark-modal');
const bookmarkModalTitleText = document.getElementById('bookmark-modal-title-text');
const bookmarkNameInput = document.getElementById('bookmark-name-input');
const bookmarkUrlInput = document.getElementById('bookmark-url-input');
const bookmarkSaveBtn = document.getElementById('bookmark-save-btn');
const bookmarkCancelBtn = document.getElementById('bookmark-cancel-btn');

// Global state for which bookmark/category is being edited/added
let currentCategoryIndexForBookmarkModal = -1;
let currentBookmarkIndexForBookmarkModal = -1;
let currentCategoryIndexForCategoryModal = -1;
let sortableInstances = [];

// === LOAD DATA ===
let homepageData;
let settings = {}; // To store general settings like theme, clock visibility, and search engine

try {
    const storedData = JSON.parse(localStorage.getItem('homepageData'));
    homepageData = Array.isArray(storedData) ? storedData : [];
    homepageData = homepageData.map(category => ({
        ...category,
        bookmarks: Array.isArray(category.bookmarks) ? category.bookmarks : [],
        isOpen: category.isOpen === undefined ? true : category.isOpen
    }));
} catch {
    homepageData = [];
}

try {
    const storedSettings = JSON.parse(localStorage.getItem('homepageSettings'));
    settings = storedSettings || {
        showClock: true,
        theme: '', // Default to no specific theme, using :root
        searchEngine: 'google',
        customSearchUrl: '',
        accentColor: '#0ff', // Default accent color from your original CSS :root
        layout: 'default'
    };
} catch {
    settings = {
        showClock: true,
        theme: '', // Default to no specific theme, using :root
        searchEngine: 'google',
        customSearchUrl: '',
        accentColor: '#0ff', // Default accent color from your original CSS :root
        layout: 'default'
    };
}

// === MODAL UTILITIES ===
function showModal(modalElement) {
    modalElement.classList.add('show');
}

function hideModal(modalElement) {
    modalElement.classList.remove('show');
}

function closeAllModals() {
    hideModal(categoryModal);
    hideModal(bookmarkModal);
}

// === RENDER UI ===
function render() {
    sortableInstances.forEach(instance => instance.destroy());
    sortableInstances = [];
    categoriesContainer.innerHTML = '';
    homepageData.forEach((category, catIndex) => {
        const categoryDiv = document.createElement('div');
        categoryDiv.className = 'category';
        categoryDiv.dataset.categoryIndex = String(catIndex);

        const titleRow = document.createElement('div');
        titleRow.className = 'category-header';

        const title = document.createElement('h2');
        title.className = 'collapsible'; // Already existing in your CSS
        title.textContent = category.title;
        title.style.cursor = 'pointer';

        const bookmarkSection = document.createElement('div');
        bookmarkSection.className = 'bookmark-section';
        
        // Ensure isOpen property exists, default to false
        if (category.isOpen === undefined) {
            category.isOpen = false;
        }

        // Apply initial display state for smooth transition
        if (category.isOpen) {
            bookmarkSection.style.maxHeight = 'fit-content'; // Or a large value if fit-content causes issues
            bookmarkSection.style.opacity = '1';
            bookmarkSection.style.display = 'block'; // Make sure it's block for transition
            title.classList.add('open');
        } else {
            bookmarkSection.style.maxHeight = '0';
            bookmarkSection.style.opacity = '0';
            bookmarkSection.style.display = 'none'; // Initially hide, will become 'block' on open start
            title.classList.remove('open');
        }

        // Event listener for collapsing/expanding categories
        title.addEventListener('click', () => {
            const wasOpen = category.isOpen; // Get state from data
            category.isOpen = !wasOpen; // Toggle state
            title.classList.toggle('open', category.isOpen);

            if (category.isOpen) {
                bookmarkSection.style.display = 'block'; // Ensure it's block for scrollHeight calc
                // Set max-height to its natural height for the transition
                bookmarkSection.style.maxHeight = bookmarkSection.scrollHeight + 'px';
                bookmarkSection.style.opacity = '1';

                // After transition, set max-height to 'none' to allow content to grow naturally
                // This prevents issues if content size changes after opening
                const transitionEndHandler = () => {
                    bookmarkSection.style.maxHeight = 'none';
                    bookmarkSection.removeEventListener('transitionend', transitionEndHandler);
                };
                bookmarkSection.addEventListener('transitionend', transitionEndHandler);
            } else {
                // Set max-height to current scroll height before transitioning to 0
                bookmarkSection.style.maxHeight = bookmarkSection.scrollHeight + 'px';
                // Use requestAnimationFrame to ensure the height is set before transition starts
                requestAnimationFrame(() => {
                    bookmarkSection.style.maxHeight = '0';
                    bookmarkSection.style.opacity = '0';
                });
                // After transition, set display to 'none'
                const transitionEndHandler = () => {
                    bookmarkSection.style.display = 'none';
                    bookmarkSection.removeEventListener('transitionend', transitionEndHandler);
                };
                bookmarkSection.addEventListener('transitionend', transitionEndHandler);
            }
            save(); // Save the new open/close state
        });


        const editCategoryBtn = document.createElement('button');
        editCategoryBtn.className = 'icon-button edit-category-btn';
        editCategoryBtn.type = 'button';
        editCategoryBtn.title = 'Rename category';
        editCategoryBtn.innerHTML = '✎';
        editCategoryBtn.onclick = () => openCategoryModal(true, category.title, catIndex);

        const deleteCategoryBtn = document.createElement('button');
        deleteCategoryBtn.className = 'delete-category-btn icon-button';
        deleteCategoryBtn.title = 'Delete category';
        deleteCategoryBtn.innerHTML = '×';
        deleteCategoryBtn.onclick = () => {
            if (confirm(`Delete category "${category.title}"?`)) {
                homepageData.splice(catIndex, 1);
                save();
            }
        };

        titleRow.appendChild(title);
        titleRow.appendChild(editCategoryBtn);
        titleRow.appendChild(deleteCategoryBtn);
        categoryDiv.appendChild(titleRow);
        categoryDiv.appendChild(bookmarkSection);

        // Bookmarks
        category.bookmarks.forEach((bookmark, bmIndex) => {
            if (!bookmark || !bookmark.name || !bookmark.url) return;

            const bmDiv = document.createElement('div');
            bmDiv.className = 'bookmark';

            const link = document.createElement('a');
            link.href = bookmark.url;
            link.textContent = bookmark.name;
            link.target = '_blank';

            const editBtn = document.createElement('button');
            editBtn.className = 'icon-button edit-bookmark-btn';
            editBtn.title = 'Edit bookmark';
            editBtn.innerHTML = '✎';
            editBtn.onclick = () => openBookmarkModal(catIndex, bmIndex, bookmark);

            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'icon-button delete-bookmark-btn';
            deleteBtn.title = 'Delete bookmark';
            deleteBtn.innerHTML = '×';
            deleteBtn.onclick = () => {
                category.bookmarks.splice(bmIndex, 1);
                save();
            };

            bmDiv.appendChild(link);
            bmDiv.appendChild(editBtn);
            bmDiv.appendChild(deleteBtn);
            bookmarkSection.appendChild(bmDiv);
        });

        const addBookmarkBtn = document.createElement('button');
        addBookmarkBtn.className = 'add-bookmark-btn';
        addBookmarkBtn.textContent = '+ Add Bookmark';
        addBookmarkBtn.onclick = () => openBookmarkModal(catIndex);

        bookmarkSection.appendChild(addBookmarkBtn);
        categoriesContainer.appendChild(categoryDiv);

        // Initialize Sortable for bookmarks within this category
        if (typeof Sortable !== 'undefined') {
            sortableInstances.push(Sortable.create(bookmarkSection, {
                group: 'bookmarks',
                draggable: '.bookmark',
                animation: 150,
                ghostClass: 'sortable-ghost',
                onEnd: function (evt) {
                    const sourceIndex = Number(evt.from.closest('.category').dataset.categoryIndex);
                    const targetIndex = Number(evt.to.closest('.category').dataset.categoryIndex);
                    const oldIndex = evt.oldDraggableIndex ?? evt.oldIndex;
                    const newIndex = evt.newDraggableIndex ?? evt.newIndex;
                    if (homepageData[sourceIndex] && homepageData[targetIndex] && oldIndex >= 0 && newIndex >= 0) {
                        const movedBookmark = homepageData[sourceIndex].bookmarks.splice(oldIndex, 1)[0];
                        homepageData[targetIndex].bookmarks.splice(newIndex, 0, movedBookmark);
                        save();
                    }
                }
            }));
        }
    });

    // Initialize Sortable for categories
    if (typeof Sortable !== 'undefined') {
        sortableInstances.push(Sortable.create(categoriesContainer, {
            animation: 150,
            handle: 'h2',
            filter: '.delete-category-btn, .edit-category-btn, .add-bookmark-btn',
            preventOnFilter: false,
            ghostClass: 'sortable-ghost',
            onEnd: function (evt) {
                const movedCategory = homepageData.splice(evt.oldIndex, 1)[0];
                homepageData.splice(evt.newIndex, 0, movedCategory);
                save();
            }
        }));
    }
}

// === SAVE DATA & SETTINGS ===
function save() {
    localStorage.setItem('homepageData', JSON.stringify(homepageData));
    render();
}

function saveSettings() {
    localStorage.setItem('homepageSettings', JSON.stringify(settings));
}

// === INITIALIZE ===
// Apply settings on load
showClockCheckbox.checked = settings.showClock;
clock.style.display = settings.showClock ? 'block' : 'none';

// Populate theme select dropdown with your specific themes
const themes = [
    { name: 'Default', value: '' }, // Corresponds to :root styles
    { name: 'Purple', value: 'purple' },
    { name: 'Sunset', value: 'sunset' },
    { name: 'Neon Green', value: 'neon-green' },
    { name: 'Red', value: 'red' },
    { name: 'White', value: 'white' },
    { name: 'Solarized Light', value: 'solarized-light' },
    { name: 'Solarized Dark', value: 'solarized-dark' }
];

// Clear existing options before adding new ones
themeSelect.innerHTML = ''; 
themes.forEach(theme => {
    const option = document.createElement('option');
    option.value = theme.value;
    option.textContent = theme.name;
    themeSelect.appendChild(option);
});

themeSelect.value = settings.theme; // Set dropdown value
document.body.setAttribute('data-theme', settings.theme); // Apply theme

// Apply layout on load
if (settings.layout === undefined) {
    settings.layout = 'default';
}
layoutSelect.value = settings.layout;
document.body.setAttribute('data-layout', settings.layout);

// Apply accent color on load
document.documentElement.style.setProperty('--accent-color', settings.accentColor);
// Your original CSS has --accent-shadow explicitly defined per theme.
// The color picker will override this specific CSS variable for consistency.
document.documentElement.style.setProperty('--accent-shadow', `${settings.accentColor}88`); // Append 88 for opacity
accentColorPicker.value = settings.accentColor; // Set picker value

// Apply search engine setting on load
searchEngineSelect.value = settings.searchEngine;
toggleCustomSearchUrlInput(); // Show/hide custom input based on saved selection
customSearchUrlInput.value = settings.customSearchUrl; // Set custom URL if saved

render(); // Initial render of categories and bookmarks

// === MODAL FUNCTIONS ===
function openCategoryModal(isEditing = false, currentTitle = '', categoryIndex = -1) {
    currentCategoryIndexForCategoryModal = isEditing ? categoryIndex : -1;
    categoryModalTitleText.textContent = isEditing ? 'Edit' : 'Add New';
    categoryNameInput.value = currentTitle;
    categoryNameInput.focus();
    showModal(categoryModal);
}

function openBookmarkModal(catIndex, bmIndex = -1, bookmark = null) {
    currentCategoryIndexForBookmarkModal = catIndex;
    currentBookmarkIndexForBookmarkModal = bmIndex; // -1 for adding, index for editing

    bookmarkModalTitleText.textContent = bookmark ? 'Edit' : 'Add New';
    bookmarkNameInput.value = bookmark ? bookmark.name : '';
    bookmarkUrlInput.value = bookmark ? bookmark.url : '';
    bookmarkNameInput.focus();
    showModal(bookmarkModal);
}

// === Search Engine Logic ===
const searchEngines = {
    'brave': 'https://search.brave.com/search?q=%s',
    'google': 'https://www.google.com/search?q=%s',
    'duckduckgo': 'https://duckduckgo.com/?q=%s',
    'ecosia': 'https://www.ecosia.org/search?q=%s',
    'bing': 'https://www.bing.com/search?q=%s',
    'youtube': 'https://www.youtube.com/results?search_query=%s', // Corrected YouTube URL
    'wikipedia': 'https://en.wikipedia.org/wiki/Special:Search?search=%s'
};

function getSearchUrl(query) {
    const selectedEngine = settings.searchEngine;
    let baseUrl;

    if (selectedEngine === 'other') {
        baseUrl = settings.customSearchUrl;
    } else {
        baseUrl = searchEngines[selectedEngine];
    }

    if (baseUrl && baseUrl.includes('%s')) {
        return baseUrl.replace('%s', encodeURIComponent(query));
    } else if (baseUrl) {
        return `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}q=${encodeURIComponent(query)}`;
    }
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`; // Fallback
}

function toggleCustomSearchUrlInput() {
    if (searchEngineSelect.value === 'other') {
        customSearchUrlInput.style.display = 'block';
    } else {
        customSearchUrlInput.style.display = 'none';
    }
}


// === EVENTS ===
addCategoryBtn.addEventListener('click', () => openCategoryModal(false));

categorySaveBtn.addEventListener('click', () => {
    const newName = categoryNameInput.value.trim();
    if (!newName) {
        alert('Category name cannot be empty.');
        return;
    }
    if (currentCategoryIndexForCategoryModal >= 0) {
        homepageData[currentCategoryIndexForCategoryModal].title = newName;
    } else {
        homepageData.push({ title: newName, bookmarks: [], isOpen: true });
    }
    save();
    hideModal(categoryModal);
    currentCategoryIndexForCategoryModal = -1;
});

categoryCancelBtn.addEventListener('click', () => {
    hideModal(categoryModal);
});

bookmarkSaveBtn.addEventListener('click', () => {
    const name = bookmarkNameInput.value.trim();
    const url = bookmarkUrlInput.value.trim();

    if (!name || !url) {
        alert('Bookmark name and URL cannot be empty.');
        return;
    }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        // Add a common prefix if missing for convenience
        const confirmAddPrefix = confirm("URL doesn't start with http:// or https://. Should I add 'https://'?");
        if (confirmAddPrefix) {
            bookmarkUrlInput.value = 'https://' + url;
        } else {
            alert('Please enter a valid URL (starting with http:// or https://).');
            return;
        }
    }

    const targetCategory = homepageData[currentCategoryIndexForBookmarkModal];
    if (!targetCategory) {
        alert('That category no longer exists. Please reopen the bookmark editor.');
        return;
    }
    if (!Array.isArray(targetCategory.bookmarks)) targetCategory.bookmarks = [];
    if (currentBookmarkIndexForBookmarkModal === -1) {
        targetCategory.bookmarks.push({ name, url: bookmarkUrlInput.value });
    } else {
        targetCategory.bookmarks[currentBookmarkIndexForBookmarkModal] = { name, url: bookmarkUrlInput.value };
    }
    save();
    hideModal(bookmarkModal);
});

bookmarkCancelBtn.addEventListener('click', () => {
    hideModal(bookmarkModal);
});


settingsBtn.addEventListener('click', () => {
    settingsPanel.style.display =
        settingsPanel.style.display === 'flex' ? 'none' : 'flex';
});

resetBtn.addEventListener('click', () => {
    if (confirm('Reset all data? This cannot be undone!')) {
        localStorage.removeItem('homepageData');
        localStorage.removeItem('homepageSettings');
        homepageData = [];
        // Reset settings to default
        settings = {
            showClock: true,
            theme: '',
            searchEngine: 'google',
            customSearchUrl: '',
            accentColor: '#0ff', // Reset accent color to default :root value
            layout: 'default'
        };
        saveSettings(); // Save default settings
        render(); // Renders UI based on empty homepageData and applies default settings

        // Re-apply initial settings state to UI elements after reset
        showClockCheckbox.checked = settings.showClock;
        clock.style.display = settings.showClock ? 'block' : 'none';
        
        // Repopulate theme select and set its value
        themeSelect.innerHTML = '';
        themes.forEach(theme => {
            const option = document.createElement('option');
            option.value = theme.value;
            option.textContent = theme.name;
            themeSelect.appendChild(option);
        });
        themeSelect.value = settings.theme;

        document.body.setAttribute('data-theme', settings.theme);
        
        document.documentElement.style.setProperty('--accent-color', settings.accentColor);
        document.documentElement.style.setProperty('--accent-shadow', `${settings.accentColor}88`); // Reset accent shadow as well
        accentColorPicker.value = settings.accentColor;

        searchEngineSelect.value = settings.searchEngine;
        toggleCustomSearchUrlInput();
        customSearchUrlInput.value = settings.customSearchUrl;
    }
});

showClockCheckbox.addEventListener('change', () => {
    clock.style.display = showClockCheckbox.checked ? 'block' : 'none';
    settings.showClock = showClockCheckbox.checked;
    saveSettings();
});

themeSelect.addEventListener('change', () => {
    settings.theme = themeSelect.value;
    document.body.setAttribute('data-theme', settings.theme);
    
    // When theme changes, the CSS handles setting --accent-color and --accent-shadow
    // based on the data-theme. So, we reset the accentColorPicker to match the theme's
    // primary accent color, or the default if the theme itself doesn't explicitly set it.
    // The most robust way is to just grab the computed style after theme is applied.
    const computedAccentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
    settings.accentColor = computedAccentColor; // Store the currently active accent color
    accentColorPicker.value = computedAccentColor; // Update picker to reflect theme's accent
    
    saveSettings();
});

layoutSelect.addEventListener('change', () => {
    settings.layout = layoutSelect.value;
    document.body.setAttribute('data-layout', settings.layout);
    saveSettings();
});


accentColorPicker.addEventListener('input', () => {
    const newColor = accentColorPicker.value;
    settings.accentColor = newColor;
    document.documentElement.style.setProperty('--accent-color', newColor);
    // Assuming you want a consistent opacity for the shadow when manually picked
    document.documentElement.style.setProperty('--accent-shadow', `${newColor}88`); 
    saveSettings();
});

searchEngineSelect.addEventListener('change', () => {
    settings.searchEngine = searchEngineSelect.value;
    toggleCustomSearchUrlInput();
    saveSettings();
});

customSearchUrlInput.addEventListener('input', () => {
    settings.customSearchUrl = customSearchUrlInput.value;
    saveSettings();
});


search.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        const query = search.value.trim();
        if (query) {
            window.location.href = getSearchUrl(query);
        }
    }
});

exportBtn.addEventListener('click', () => {
    const dataToExport = {
        homepageData: homepageData,
        settings: settings
    };
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'homepage_backup.json';
    a.click();
    URL.revokeObjectURL(url);
});

importBtn.addEventListener('click', () => {
    importFileInput.click();
});

importFileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (event) {
        try {
            const importedContent = JSON.parse(event.target.result);
            if (importedContent.homepageData && Array.isArray(importedContent.homepageData)) {
                homepageData = importedContent.homepageData.map(category => ({
                    ...category,
                    bookmarks: Array.isArray(category.bookmarks) ? category.bookmarks : [],
                    isOpen: category.isOpen === undefined ? true : category.isOpen
                }));
                // Ensure all settings properties exist even if not in old backup
                settings = importedContent.settings || {
                    showClock: true,
                    theme: '',
                    searchEngine: 'google',
                    customSearchUrl: '',
                    accentColor: '#0ff'
                };
            } else if (Array.isArray(importedContent)) {
                homepageData = importedContent.map(category => ({
                    ...category,
                    bookmarks: Array.isArray(category.bookmarks) ? category.bookmarks : [],
                    isOpen: category.isOpen === undefined ? true : category.isOpen
                }));
                // Ensure new settings are defaulted if importing old format
                settings.showClock = settings.showClock === undefined ? true : settings.showClock;
                settings.theme = settings.theme === undefined ? '' : settings.theme;
                settings.searchEngine = settings.searchEngine === undefined ? 'google' : settings.searchEngine;
                settings.customSearchUrl = settings.customSearchUrl === undefined ? '' : settings.customSearchUrl;
                settings.accentColor = settings.accentColor === undefined ? '#0ff' : settings.accentColor;
            } else {
                throw new Error('Invalid file format.');
            }
            save(); // This will re-render
            saveSettings(); // Save imported settings

            // Apply imported settings to UI elements immediately
            showClockCheckbox.checked = settings.showClock;
            clock.style.display = settings.showClock ? 'block' : 'none';
            
            // Repopulate theme select and set its value
            themeSelect.innerHTML = '';
            themes.forEach(theme => {
                const option = document.createElement('option');
                option.value = theme.value;
                option.textContent = theme.name;
                themeSelect.appendChild(option);
            });
            themeSelect.value = settings.theme;

            document.body.setAttribute('data-theme', settings.theme);
            
            document.documentElement.style.setProperty('--accent-color', settings.accentColor);
            document.documentElement.style.setProperty('--accent-shadow', `${settings.accentColor}88`);
            accentColorPicker.value = settings.accentColor;
            
            searchEngineSelect.value = settings.searchEngine;
            toggleCustomSearchUrlInput();
            customSearchUrlInput.value = settings.customSearchUrl;
            
        } catch (err) {
            alert('Invalid file format. Please ensure it\'s a valid JSON backup from this startpage. Error: ' + err.message);
        }
    };
    reader.readAsText(file);
});

// Close modals when clicking outside them
document.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal-overlay')) {
        closeAllModals();
    }
});

// Close modals with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeAllModals();
        if (settingsPanel.style.display === 'flex') {
            settingsPanel.style.display = 'none';
        }
    }
});


// === CLOCK ===
function updateClock() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();


// === DOM ELEMENTS ===
const search = document.getElementById('search');
const clock = document.getElementById('clock');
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
const rssFeedUrlInput = document.getElementById('rss-feed-url-input');

// Accent Color Picker
const accentColorPicker = document.getElementById('accent-color-picker');

// Widget Content
const weatherContent = document.getElementById('weather-content');
const rssContent = document.getElementById('rss-content');


// === LOAD SETTINGS ===
let settings = {};

try {
    const storedSettings = JSON.parse(localStorage.getItem('homepageSettings'));
    settings = storedSettings || {
        showClock: true,
        theme: '',
        searchEngine: 'google',
        customSearchUrl: '',
        accentColor: '#0ff',
        layout: 'default',
        rssFeedUrl: 'https://moxie.foxnews.com/google-publisher/latest.xml'
    };
} catch {
    settings = {
        showClock: true,
        theme: '',
        searchEngine: 'google',
        customSearchUrl: '',
        accentColor: '#0ff',
        layout: 'default',
        rssFeedUrl: 'https://moxie.foxnews.com/google-publisher/latest.xml'
    };
}


// === SAVE SETTINGS ===
function saveSettings() {
    localStorage.setItem('homepageSettings', JSON.stringify(settings));
}


// === INITIALIZE ===
function initialize() {
    // Apply settings on load
    showClockCheckbox.checked = settings.showClock;
    clock.style.display = settings.showClock ? 'block' : 'none';

    // Populate theme select dropdown
    const themes = [
        { name: 'Default', value: '' },
        { name: 'Purple', value: 'purple' },
        { name: 'Sunset', value: 'sunset' },
        { name: 'Neon Green', value: 'neon-green' },
        { name: 'Red', value: 'red' },
        { name: 'White', value: 'white' },
        { name: 'Solarized Light', value: 'solarized-light' },
        { name: 'Solarized Dark', value: 'solarized-dark' }
    ];

    themeSelect.innerHTML = ''; 
    themes.forEach(theme => {
        const option = document.createElement('option');
        option.value = theme.value;
        option.textContent = theme.name;
        themeSelect.appendChild(option);
    });

    themeSelect.value = settings.theme;
    document.body.setAttribute('data-theme', settings.theme);

    // Apply layout on load
    if (settings.layout === undefined) {
        settings.layout = 'default';
    }
    layoutSelect.value = settings.layout;
    document.body.setAttribute('data-layout', settings.layout);

    // Apply accent color on load
    document.documentElement.style.setProperty('--accent-color', settings.accentColor);
    document.documentElement.style.setProperty('--accent-shadow', `${settings.accentColor}88`);
    accentColorPicker.value = settings.accentColor;

    // Apply search engine setting on load
    searchEngineSelect.value = settings.searchEngine;
    toggleCustomSearchUrlInput(); // Show/hide custom input based on saved selection
    customSearchUrlInput.value = settings.customSearchUrl;

    // Apply RSS feed URL on load
    if (settings.rssFeedUrl === undefined) {
        settings.rssFeedUrl = 'https://moxie.foxnews.com/google-publisher/latest.xml';
    }
    rssFeedUrlInput.value = settings.rssFeedUrl;

    // Initialize Clock
    updateClock();
    setInterval(updateClock, 1000);

    // Load Widgets
    loadWeather();
    loadRssFeed();
}


// === WIDGETS ===


function loadWeather() {


    const weatherIframe = document.getElementById('weather-iframe');


    const weatherLoadingText = document.getElementById('weather-loading-text');





    weatherLoadingText.textContent = 'Requesting location...';





    if (!navigator.geolocation) {


        weatherLoadingText.textContent = 'Geolocation is not supported.';


        return;


    }





    navigator.geolocation.getCurrentPosition(


        (position) => {


            const { latitude, longitude } = position.coords;


            const wttrUrl = `https://wttr.in/${latitude},${longitude}?0pq&lang=en`;


            


            weatherIframe.src = wttrUrl;


            weatherIframe.style.display = 'block'; // Show the iframe


            weatherLoadingText.style.display = 'none'; // Hide the loading text


        },


        () => {


            // If location is denied, show a default location instead of an error


            weatherIframe.src = `https://wttr.in/New%20York?0pq&lang=en`;


            weatherIframe.style.display = 'block';


            weatherLoadingText.textContent = 'Location denied. Showing default.';


            // Hide the text after a delay


            setTimeout(() => {


                weatherLoadingText.style.display = 'none';


            }, 3000);


        }


    );


}





async function loadRssFeed() {





    // Use a CORS proxy to prevent browser errors





    const corsProxy = 'https://api.allorigins.win/raw?url=';





    const rssUrl = settings.rssFeedUrl;











    if (!rssUrl) {





        rssContent.innerHTML = '<p>No RSS feed URL set in settings.</p>';





        return;





    }











    rssContent.innerHTML = '<p>Fetching news feed...</p>';





    





    try {





        const proxiedUrl = `${corsProxy}${encodeURIComponent(rssUrl)}`;





        const response = await fetch(proxiedUrl);





        if (!response.ok) {





            throw new Error(`HTTP error! status: ${response.status}`);





        }





        const text = await response.text();





        





        const parser = new DOMParser();





        const xml = parser.parseFromString(text, 'application/xml');





        





        const parseError = xml.querySelector('parsererror');





        if (parseError) {





            console.error('RSS Parse Error:', parseError);





            throw new Error('Failed to parse RSS feed.');





        }





        





        const items = xml.querySelectorAll('item');





        let html = '<ul style="list-style: none; padding: 0; margin: 0;">';





        





        // Display up to 7 items





        for (let i = 0; i < items.length && i < 7; i++) {





            const item = items[i];





            const title = item.querySelector('title')?.textContent || 'No title';





            const link = item.querySelector('link')?.textContent || '#';





            html += `<li style="margin-bottom: 10px;"><a href="${link}" target="_blank" rel="noopener noreferrer">${title}</a></li>`;





        }





        





        html += '</ul>';





        rssContent.innerHTML = html;











    } catch (error) {





        console.error('Error fetching RSS feed:', error);





        rssContent.innerHTML = '<p>Could not fetch RSS feed. Check the URL or try again later.</p>';





    }





}


// === SEARCH ===
const searchEngines = {
    'brave': 'https://search.brave.com/search?q=%s',
    'google': 'https://www.google.com/search?q=%s',
    'duckduckgo': 'https://duckduckgo.com/?q=%s',
    'ecosia': 'https://www.ecosia.org/search?q=%s',
    'bing': 'https://www.bing.com/search?q=%s',
    'youtube': 'https://www.youtube.com/results?search_query=%s',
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


// === CLOCK ===
function updateClock() {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); // Format without seconds
}


// === EVENT LISTENERS ===
settingsBtn.addEventListener('click', () => {
    settingsPanel.style.display =
        settingsPanel.style.display === 'flex' ? 'none' : 'flex';
});

// This reset will only affect settings, as there is no bookmark data on this page
resetBtn.addEventListener('click', () => {
    if (confirm('Reset all settings? This cannot be undone!')) {
        // Reset settings to default
        settings = {
            showClock: true,
            theme: '',
            searchEngine: 'google',
            customSearchUrl: '',
            accentColor: '#0ff',
            layout: 'default'
        };
        document.documentElement.style.removeProperty('--accent-color');
        document.documentElement.style.removeProperty('--accent-shadow');
        saveSettings();
        // Re-apply all settings to the UI
        initialize();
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
    // Let the selected theme provide its own accent instead of retaining
    // an old inline custom colour that would override the theme stylesheet.
    document.documentElement.style.removeProperty('--accent-color');
    document.documentElement.style.removeProperty('--accent-shadow');
    const computedAccentColor = getComputedStyle(document.body).getPropertyValue('--accent-color').trim();
    settings.accentColor = computedAccentColor || '#0ff';
    accentColorPicker.value = settings.accentColor;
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

rssFeedUrlInput.addEventListener('input', () => {
    settings.rssFeedUrl = rssFeedUrlInput.value;
    saveSettings();
    loadRssFeed(); // Reload the feed when URL changes
});

search.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        const query = search.value.trim();
        if (query) {
            window.location.href = getSearchUrl(query);
        }
    }
});

// Close modals with Escape key
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        if (settingsPanel.style.display === 'flex') {
            settingsPanel.style.display = 'none';
        }
    }
});


// === INITIALIZE PAGE ===
initialize();

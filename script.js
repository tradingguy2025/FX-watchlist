// Forex pairs
const forexPairs = [
    "EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF",
    "AUD/USD", "USD/CAD", "NZD/USD", "USD/SEK",
    "EUR/GBP", "EUR/JPY", "GBP/JPY", "AUD/JPY",
    "EUR/CAD", "GBP/CHF", "USD/NOK", "USD/SGD"
];

// DOM Elements
const pairsGrid = document.getElementById('pairs-grid');
const selectionStatus = document.getElementById('selection-status');
const showAllBtn = document.getElementById('show-all');
const showLongBtn = document.getElementById('show-long');
const showShortBtn = document.getElementById('show-short');
const saveBtn = document.getElementById('save-btn');
const resetBtn = document.getElementById('reset-btn');
const tradingNotes = document.getElementById('trading-notes');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    updateDate();
    loadSelection();
    setupEventListeners();
});

// Update current date
function updateDate() {
    const now = new Date();
    document.getElementById('current-date').textContent = now.toLocaleDateString('en-US', { 
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
}

// Set up event listeners
function setupEventListeners() {
    showAllBtn.addEventListener('click', () => setViewFilter('all'));
    showLongBtn.addEventListener('click', () => setViewFilter('long'));
    showShortBtn.addEventListener('click', () => setViewFilter('short'));
    saveBtn.addEventListener('click', saveSelection);
    resetBtn.addEventListener('click', resetSelection);
    
    // Save notes when user stops typing
    let notesTimeout;
    tradingNotes.addEventListener('input', function() {
        clearTimeout(notesTimeout);
        notesTimeout = setTimeout(saveNotes, 1000);
    });
}

// Load selection from localStorage
function loadSelection() {
    const savedState = JSON.parse(localStorage.getItem('forexPairSelection')) || {};
    const savedNotes = localStorage.getItem('tradingNotes') || '';
    
    tradingNotes.value = savedNotes;
    populatePairs(savedState);
    updateSelectionStatus();
}

// Populate pairs
function populatePairs(savedState) {
    pairsGrid.innerHTML = '';
    
    forexPairs.forEach(pair => {
        const pairId = pair.replace('/', '-');
        const pairState = savedState[pairId] || {};
        const position = pairState.position || 'none';
        
        const itemElement = document.createElement('div');
        itemElement.className = `pair-card ${position !== 'none' ? position + '-position' : ''}`;
        itemElement.dataset.pair = pairId;
        
        itemElement.innerHTML = `
            <div class="position-indicator"></div>
            <div class="pair-name">${pair}</div>
            <div class="pair-flag">${pair.split('/')[0]}-${pair.split('/')[1]}</div>
        `;
        
        itemElement.addEventListener('click', () => openPositionSelector(pairId, itemElement));
        pairsGrid.appendChild(itemElement);
    });
}

// Open position selector
function openPositionSelector(pairId, element) {
    const rect = element.getBoundingClientRect();
    const position = promptPositionSelection(rect.left + rect.width/2, rect.top + rect.height/2, pairId);
}

// Prompt for position selection (simplified version)
function promptPositionSelection(x, y, pairId) {
    // Get current position
    const pairState = getPairState(pairId);
    const currentPosition = pairState.position || 'none';
    
    // Cycle through positions: none -> long -> short -> none
    let newPosition;
    if (currentPosition === 'none') {
        newPosition = 'long';
    } else if (currentPosition === 'long') {
        newPosition = 'short';
    } else {
        newPosition = 'none';
    }
    
    // Update state
    updatePairPosition(pairId, newPosition);
}

// Update pair position
function updatePairPosition(pairId, position) {
    const pairElement = document.querySelector(`.pair-card[data-pair="${pairId}"]`);
    
    // Remove existing position classes
    pairElement.classList.remove('long-position', 'short-position');
    
    // Apply new position
    if (position !== 'none') {
        pairElement.classList.add(position + '-position');
    }
    
    updateSelectionStatus();
    saveSelection();
}

// Get current state for a pair
function getPairState(pairId) {
    const pairElement = document.querySelector(`.pair-card[data-pair="${pairId}"]`);
    return {
        position: pairElement.classList.contains('long-position') ? 'long' : 
                  pairElement.classList.contains('short-position') ? 'short' : 'none'
    };
}

// Update selection status
function updateSelectionStatus() {
    const selectedPairs = document.querySelectorAll('.pair-card.long-position, .pair-card.short-position');
    selectionStatus.textContent = `${selectedPairs.length} selected`;
}

// Set view filter
function setViewFilter(filter) {
    // Update active button
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    
    switch(filter) {
        case 'all':
            showAllBtn.classList.add('active');
            document.querySelectorAll('.pair-card').forEach(item => {
                item.style.display = 'block';
            });
            break;
        case 'long':
            showLongBtn.classList.add('active');
            document.querySelectorAll('.pair-card').forEach(item => {
                item.style.display = item.classList.contains('long-position') ? 'block' : 'none';
            });
            break;
        case 'short':
            showShortBtn.classList.add('active');
            document.querySelectorAll('.pair-card').forEach(item => {
                item.style.display = item.classList.contains('short-position') ? 'block' : 'none';
            });
            break;
    }
}

// Save selection to localStorage
function saveSelection() {
    const selectionState = {};
    
    document.querySelectorAll('.pair-card').forEach(item => {
        const pairId = item.dataset.pair;
        selectionState[pairId] = getPairState(pairId);
    });
    
    localStorage.setItem('forexPairSelection', JSON.stringify(selectionState));
    
    // Visual feedback
    saveBtn.style.color = '#00c853';
    setTimeout(() => {
        saveBtn.style.color = '';
    }, 1000);
}

// Reset selection
function resetSelection() {
    if (confirm('Reset all selections?')) {
        localStorage.removeItem('forexPairSelection');
        
        document.querySelectorAll('.pair-card').forEach(item => {
            item.classList.remove('long-position', 'short-position');
        });
        
        updateSelectionStatus();
    }
}

// Save notes to localStorage
function saveNotes() {
    localStorage.setItem('tradingNotes', tradingNotes.value);
    
    // Visual feedback
    const originalBorder = tradingNotes.style.borderColor;
    tradingNotes.style.borderColor = '#00c853';
    setTimeout(() => {
        tradingNotes.style.borderColor = originalBorder;
    }, 1000);
}
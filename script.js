const DB_URL = 'https://king-store-b355f-default-rtdb.firebaseio.com/apps.json';

let appsData = {};
let currentApp = null;
let selectedGameType = null;
let selectedMode = null;
let selectedValidity = null;

// DOM Elements
const productList = document.getElementById('productList');
const searchInput = document.getElementById('searchInput');
const menuBtn = document.getElementById('menuBtn');
const leftDrawer = document.getElementById('drawer-navigation');
const leftDrawerOverlay = document.getElementById('leftDrawerOverlay');
const bottomDrawer = document.getElementById('bottomDrawer');
const bottomDrawerOverlay = document.getElementById('bottomDrawerOverlay');

const gameTypeList = document.getElementById('gameTypeList');
const modeList = document.getElementById('modeList');
const validityList = document.getElementById('validityList');

const drawerStage1 = document.getElementById('drawerStage1');
const drawerStage2 = document.getElementById('drawerStage2');
const drawerStage3 = document.getElementById('drawerStage3');

const confirmGameBtn = document.getElementById('confirmGameBtn');
const confirmModeBtn = document.getElementById('confirmModeBtn');
const paymentBtn = document.getElementById('paymentBtn');

const selectedAppName = document.getElementById('selectedAppName');
const backToStage1 = document.getElementById('backToStage1');
const backToStage2 = document.getElementById('backToStage2');

// Fetch Data
async function fetchApps() {
    try {
        const response = await fetch(DB_URL);
        const data = await response.json();
        appsData = data;
        renderProducts(data);
    } catch (error) {
        console.error('Error:', error);
        productList.innerHTML = '<div style="text-align:center; padding:40px; color:#9ca3af;">Connection failed</div>';
    }
}

// Render Main List
function renderProducts(data, filter = '') {
    productList.innerHTML = '';
    const entries = Object.entries(data);
    const filtered = entries.filter(([name, details]) => {
        const searchTerm = filter.toLowerCase();
        const nameMatch = name.toLowerCase().includes(searchTerm);
        const keywordsMatch = details.keywords ? details.keywords.toLowerCase().includes(searchTerm) : false;
        return nameMatch || keywordsMatch;
    });

    if (filtered.length === 0) {
        productList.innerHTML = '<div style="text-align:center; padding:40px; color:#9ca3af;">No results found</div>';
        return;
    }

    filtered.forEach(([name, details]) => {
        const item = document.createElement('div');
        item.className = 'product-item';
        item.innerHTML = `
            <div class="product-img-wrap">
                <img src="${details.photo_url || 'https://via.placeholder.com/56'}" class="product-img">
            </div>
            <div class="product-info">
                <div class="product-name">${name}</div>
                <div class="product-meta">${details.description || 'Premium Analytical Tool'}</div>
            </div>
            <div class="product-arrow">
                <img src="https://cdn-icons-png.flaticon.com/512/271/271228.png" class="arrow-icon" alt="Select">
            </div>
        `;
        item.onclick = () => openProductDrawer(name, details);
        productList.appendChild(item);
    });
}

// Search
searchInput.oninput = (e) => renderProducts(appsData, e.target.value);

// Navigation
menuBtn.onclick = () => leftDrawer.classList.add('open');
leftDrawerOverlay.onclick = () => leftDrawer.classList.remove('open');

// Bottom Drawer Flow
function openProductDrawer(name, details) {
    currentApp = { name, ...details };
    selectedAppName.innerText = name;
    
    // Reset state
    selectedGameType = null;
    selectedMode = null;
    selectedValidity = null;
    
    confirmGameBtn.disabled = true;
    confirmModeBtn.disabled = true;
    paymentBtn.disabled = true;
    
    // Reset stages
    drawerStage1.classList.add('active');
    drawerStage2.classList.remove('active');
    drawerStage3.classList.remove('active');
    
    renderGameTypes(details);
    bottomDrawer.classList.add('open');
}

// Stage 1: Game Type
function renderGameTypes(details) {
    gameTypeList.innerHTML = '';
    const games = Object.keys(details).filter(k => k !== 'photo_url' && k !== 'description' && k !== 'keywords');
    
    games.forEach(game => {
        const div = document.createElement('div');
        div.className = 'select-item';
        div.innerHTML = `<span>${game}</span>`;
        div.onclick = () => {
            document.querySelectorAll('#gameTypeList .select-item').forEach(el => el.classList.remove('selected'));
            div.classList.add('selected');
            selectedGameType = game;
            confirmGameBtn.disabled = false;
        };
        gameTypeList.appendChild(div);
    });
}

confirmGameBtn.onclick = () => {
    drawerStage1.classList.remove('active');
    drawerStage2.classList.add('active');
    renderModes();
};

// Stage 2: Mode
function renderModes() {
    modeList.innerHTML = '';
    const gameData = currentApp[selectedGameType];
    const modes = Object.keys(gameData);
    
    modes.forEach(mode => {
        const div = document.createElement('div');
        div.className = 'select-item';
        div.innerHTML = `<span>${mode}</span>`;
        div.onclick = () => {
            document.querySelectorAll('#modeList .select-item').forEach(el => el.classList.remove('selected'));
            div.classList.add('selected');
            selectedMode = mode;
            confirmModeBtn.disabled = false;
        };
        modeList.appendChild(div);
    });
}

confirmModeBtn.onclick = () => {
    drawerStage2.classList.remove('active');
    drawerStage3.classList.add('active');
    renderPlans();
};

// Stage 3: Plans
function renderPlans() {
    validityList.innerHTML = '';
    const plans = currentApp[selectedGameType][selectedMode].validity_in_days;
    
    Object.entries(plans).forEach(([days, details]) => {
        const div = document.createElement('div');
        div.className = 'select-item';
        div.innerHTML = `<span>${days} Days</span> <span>₹${details.price}</span>`;
        div.onclick = () => {
            document.querySelectorAll('#validityList .select-item').forEach(el => el.classList.remove('selected'));
            div.classList.add('selected');
            selectedValidity = { days, ...details };
            paymentBtn.disabled = false;
        };
        validityList.appendChild(div);
    });
}

// Payment Redirection
paymentBtn.onclick = () => {
    if (!selectedValidity) return;
    const transactionData = {
        appName: currentApp.name,
        gameType: selectedGameType,
        mode: selectedMode,
        validity: selectedValidity.days,
        price: selectedValidity.price,
        timestamp: new Date().getTime()
    };
    localStorage.setItem('kingStore_transaction', JSON.stringify(transactionData));
    window.location.href = 'payment.html';
};

// Back Buttons
backToStage1.onclick = () => {
    drawerStage2.classList.remove('active');
    drawerStage1.classList.add('active');
};
backToStage2.onclick = () => {
    drawerStage3.classList.remove('active');
    drawerStage2.classList.add('active');
};

bottomDrawerOverlay.onclick = () => bottomDrawer.classList.remove('open');

// Smooth Swipe to Close for Bottom Drawer
const drawerContent = document.querySelector('#bottomDrawer .drawer-content');
let startY = 0;
let currentY = 0;
let isDragging = false;
let rafId = null;

function updateDrawerTransform(y) {
    if (y < 0) y = 0;
    drawerContent.style.transform = `translateY(${y}px)`;
}

drawerContent.addEventListener('touchstart', (e) => {
    if (drawerContent.scrollTop > 0) return;
    startY = e.touches[0].clientY;
    isDragging = true;
    drawerContent.style.transition = 'none';
    drawerContent.style.willChange = 'transform';
}, { passive: true });

drawerContent.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    currentY = e.touches[0].clientY;
    const diff = currentY - startY;

    if (diff >= 0) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => updateDrawerTransform(diff));
    }
}, { passive: true });

drawerContent.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (rafId) cancelAnimationFrame(rafId);
    
    drawerContent.style.transition = 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)';
    drawerContent.style.willChange = 'auto';
    
    const diff = currentY - startY;
    if (diff > 120) {
        bottomDrawer.classList.remove('open');
        updateDrawerTransform(1000); // Send it away
        setTimeout(() => {
            drawerContent.style.transform = '';
        }, 400);
    } else {
        updateDrawerTransform(0);
    }
});

// Init
fetchApps();

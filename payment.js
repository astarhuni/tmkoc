const QR_LINK_URL = 'https://king-store-b355f-default-rtdb.firebaseio.com/qr_link.json';
const DEMO_UTRS_URL = 'https://king-store-b355f-default-rtdb.firebaseio.com/demo_utrs.json';

// DOM Elements
const payAmount = document.getElementById('payAmount');
const prodName = document.getElementById('prodName');
const prodValidity = document.getElementById('prodValidity');
const qrCodeImg = document.getElementById('qrCodeImg');
const utrInput = document.getElementById('utrInput');
const confirmPayBtn = document.getElementById('confirmPayBtn');
const downloadQr = document.getElementById('downloadQr');

let fetchedUtrs = {};

// Load Transaction Data
function loadData() {
    const data = JSON.parse(localStorage.getItem('kingStore_transaction'));
    if (!data) {
        window.location.href = 'index.html';
        return;
    }

    payAmount.innerText = `₹${data.price}`;
    prodName.innerText = data.appName;
    prodValidity.innerText = `${data.validity} Days Access`;
    
    fetchQrLink();
    fetchDemoUtrs();
}

async function fetchDemoUtrs() {
    try {
        const response = await fetch(DEMO_UTRS_URL);
        fetchedUtrs = await response.json() || {};
    } catch (e) {
        console.error('Error fetching UTRs:', e);
    }
}

// Fetch QR Link from Firebase
async function fetchQrLink() {
    // Fallback hide loader after 5s
    setTimeout(() => {
        const loader = document.getElementById('paymentLoader');
        if (loader && loader.style.display !== 'none') {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                document.getElementById('paymentContent').style.visibility = 'visible';
            }, 400);
        }
    }, 5000);

    try {
        const response = await fetch(QR_LINK_URL);
        const link = await response.json();
        generateQr(link);
    } catch (error) {
        console.error('Error fetching QR link:', error);
        // alert('Failed to load payment gateway. Please try again.');
    }
}

// Generate QR using API
function generateQr(link) {
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(link)}`;
    qrCodeImg.src = qrUrl;
    
    // Hide loader and show content
    qrCodeImg.onload = () => {
        document.getElementById('paymentLoader').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('paymentLoader').style.display = 'none';
            document.getElementById('paymentContent').style.visibility = 'visible';
        }, 400);
    };

    // Setup Download
    downloadQr.onclick = async () => {
        const originalBtnText = downloadQr.innerText;
        downloadQr.innerText = 'Downloading...';
        downloadQr.disabled = true;

        try {
            const response = await fetch(qrUrl);
            const blob = await response.blob();
            
            const reader = new FileReader();
            reader.onloadend = () => {
                if (window.Android && window.Android.downloadImage) {
                    window.Android.downloadImage(reader.result);
                } else {
                    // Fallback for browser testing
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'KingStore_QR.png';
                    a.click();
                }
            };
            reader.readAsDataURL(blob);
        } catch (error) {
            console.error('Download failed:', error);
            alert('Failed to download QR code. Please take a screenshot.');
        } finally {
            downloadQr.innerText = originalBtnText;
            downloadQr.disabled = false;
        }
    };
}

// UTR Input Logic
utrInput.addEventListener('input', (e) => {
    // Keep only digits
    let val = e.target.value.replace(/\D/g, '');
    
    // Limit to 12
    if (val.length > 12) {
        val = val.slice(0, 12);
    }
    
    e.target.value = val;
    
    // Enable/Disable confirm button
    if (val.length === 12) {
        confirmPayBtn.disabled = false;
    } else {
        confirmPayBtn.disabled = true;
    }
});

// Confirm Payment Logic
confirmPayBtn.onclick = () => {
    const utr = utrInput.value;
    const utrErrorMsg = document.getElementById('utrErrorMsg');
    
    // UI Loading state
    const originalText = confirmPayBtn.innerText;
    confirmPayBtn.innerText = 'Verifying your payment...';
    confirmPayBtn.disabled = true;
    utrInput.disabled = true;
    
    if (utrErrorMsg) {
        utrErrorMsg.style.display = 'none';
    }

    setTimeout(() => {
        // Check against fetched UTRs from database
        if (fetchedUtrs[utr] === true) {
            // Save access key or state for the download page
            const accessKey = "KP-" + Math.random().toString(36).substring(2, 10).toUpperCase() + "-" + new Date().getFullYear();
            localStorage.setItem('kingStore_accessKey', accessKey);
            window.location.href = 'download.html';
        } else {
            // Show error
            confirmPayBtn.innerText = originalText;
            confirmPayBtn.disabled = false;
            utrInput.disabled = false;
            if (utrErrorMsg) {
                utrErrorMsg.style.display = 'block';
                utrErrorMsg.innerText = 'Payment not found. Please check your UTR.';
            }
        }
    }, 5000);
};

// Init
loadData();

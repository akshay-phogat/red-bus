// State Management
let currentTransport = 'bus';
let currentSearch = { from: '', to: '', date: '' };
let selectedTrip = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Set default date to today
    document.getElementById('date-input').valueAsDate = new Date();
    
    // Setup suggestions
    setupAutocomplete('from-input', 'from-suggestions');
    setupAutocomplete('to-input', 'to-suggestions');
});

// View Navigation
function showView(viewId) {
    document.querySelectorAll('.view').forEach(el => el.classList.remove('active-view'));
    document.getElementById(viewId).classList.add('active-view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goView(viewId, element) {
    showView(viewId);
    if(element) {
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        element.classList.add('active');
    }
}

function goHome() {
    goView('home-view', document.querySelector('.nav-item'));
}

function goBackToResults() {
    showView('results-view');
}

// Transport Tabs
function setTransportType(type) {
    currentTransport = type;
    document.querySelectorAll('.tab-btn').forEach(btn => {
        if(btn.dataset.type === type) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const searchBtn = document.querySelector('.btn-search');
    searchBtn.textContent = `Search ${type === 'bus' ? 'Buses' : 'Cars'}`;
}

// Autocomplete Logic
function setupAutocomplete(inputId, suggestionId) {
    const input = document.getElementById(inputId);
    const suggestionBox = document.getElementById(suggestionId);

    input.addEventListener('input', () => {
        const val = input.value.toLowerCase();
        suggestionBox.innerHTML = '';
        if (!val) {
            suggestionBox.style.display = 'none';
            return;
        }

        const matches = locations.filter(loc => loc.name.toLowerCase().includes(val));
        
        if (matches.length > 0) {
            matches.forEach(loc => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                div.innerHTML = `<i class="fa-solid fa-location-dot" style="color:var(--text-light); margin-right:8px"></i> ${loc.name}`;
                div.onclick = () => {
                    input.value = loc.name;
                    suggestionBox.style.display = 'none';
                };
                suggestionBox.appendChild(div);
            });
            suggestionBox.style.display = 'block';
        } else {
            suggestionBox.style.display = 'none';
        }
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
        if(e.target !== input && e.target !== suggestionBox) {
            suggestionBox.style.display = 'none';
        }
    });
}

// Swap Locations
function swapLocations() {
    const from = document.getElementById('from-input');
    const to = document.getElementById('to-input');
    const temp = from.value;
    from.value = to.value;
    to.value = temp;
}

// Fill Search from Cards
function fillSearch(from, to) {
    document.getElementById('from-input').value = from;
    document.getElementById('to-input').value = to;
    document.getElementById('date-input').valueAsDate = new Date();
    submitSearch();
}

// Handle Form Submit
function submitSearch() {
    const from = document.getElementById('from-input').value.trim();
    const to = document.getElementById('to-input').value.trim();
    const date = document.getElementById('date-input').value;

    if (!from || !to || !date) {
        alert("Please fill all fields.");
        return;
    }

    currentSearch = { from, to, date };

    // Update Results Header
    const formattedDate = new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    document.getElementById('results-title').textContent = `${from} to ${to}`;
    
    // Filter Trips
    const results = trips.filter(t => 
        t.type === currentTransport && 
        t.from.toLowerCase() === from.toLowerCase() && 
        t.to.toLowerCase() === to.toLowerCase()
    );

    document.getElementById('results-subtitle').textContent = `${formattedDate} • ${results.length} ${currentTransport === 'bus' ? 'Buses' : 'Cars'} available`;

    renderResults(results);
    showView('results-view');
}

// Render Results
function renderResults(results) {
    const list = document.getElementById('results-list');
    list.innerHTML = '';

    if (results.length === 0) {
        list.innerHTML = `
            <div class="result-card" style="justify-content:center; padding: 3rem;">
                <div class="text-center">
                    <i class="fa-solid fa-route" style="font-size: 3rem; color: #ddd; margin-bottom: 1rem;"></i>
                    <h3 style="color: var(--text-light)">No ${currentTransport}s available for this route.</h3>
                    <p style="color: #999">Try searching for Delhi to Manali, Mumbai to Pune, or Bangalore to Goa.</p>
                </div>
            </div>`;
        return;
    }

    results.forEach(trip => {
        const amenitiesHtml = trip.amenities.map(a => `<span class="amenity">${a}</span>`).join('');
        
        const card = document.createElement('div');
        card.className = 'result-card';
        card.innerHTML = `
            <div class="rc-info">
                <div class="rc-operator">${trip.operator}</div>
                <div class="rc-type">${trip.vehicleDetails}</div>
                <div class="rc-rating">
                    <i class="fa-solid fa-star"></i> ${trip.rating} <span style="color:#666; font-weight:normal;">(${trip.reviews})</span>
                </div>
                <div class="amenities">
                    ${amenitiesHtml}
                </div>
            </div>
            
            <div class="rc-times">
                <div class="time-block">
                    <h4>${trip.departure}</h4>
                    <p>${trip.from}</p>
                </div>
                <div class="duration">${trip.duration}</div>
                <div class="time-block">
                    <h4>${trip.arrival}</h4>
                    <p>${trip.to}</p>
                </div>
            </div>
            
            <div class="rc-price-section">
                <div class="rc-price">₹${trip.price}</div>
                <button class="btn-primary" onclick="startCheckout('${trip.id}')">Select</button>
            </div>
        `;
        list.appendChild(card);
    });
}

// Checkout Flow
function startCheckout(tripId) {
    selectedTrip = trips.find(t => t.id === tripId);
    if (!selectedTrip) return;

    const summaryCard = document.getElementById('summary-card');
    
    // Calculate Taxes
    const taxes = Math.round(selectedTrip.price * 0.05);
    const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN')}`;
    const total = selectedTrip.price + taxes;

    summaryCard.innerHTML = `
        <div class="summary-route">${selectedTrip.from} <i class="fa-solid fa-arrow-right" style="font-size:0.8rem; margin:0 5px;"></i> ${selectedTrip.to}</div>
        <div class="summary-detail">
            <span>Operator</span>
            <span style="color:var(--text-dark)">${selectedTrip.operator}</span>
        </div>
        <div class="summary-detail">
            <span>Date</span>
            <span style="color:var(--text-dark)">${new Date(currentSearch.date).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'})}</span>
        </div>
        <div class="summary-detail">
            <span>Type</span>
            <span style="color:var(--text-dark)">${selectedTrip.vehicleDetails}</span>
        </div>
        
        <hr style="border:0; border-top:1px dashed #ccc; margin:1rem 0;">
        
        <div class="summary-detail">
            <span>Base Fare</span>
            <span>${formatCurrency(selectedTrip.price)}</span>
        </div>
        <div class="summary-detail">
            <span>Taxes & Fees (5%)</span>
            <span>${formatCurrency(taxes)}</span>
        </div>
        
        <div class="summary-total">
            <span>Total Amount</span>
            <span>${formatCurrency(total)}</span>
        </div>
    `;

    // Clear form
    document.getElementById('pass-name').value = '';
    document.getElementById('pass-age').value = '';
    document.getElementById('pass-email').value = '';
    document.getElementById('pass-phone').value = '';

    showView('checkout-view');
}

// Payment Validation and Processing
function processPayment() {
    const name = document.getElementById('pass-name').value.trim();
    const age = document.getElementById('pass-age').value.trim();
    const email = document.getElementById('pass-email').value.trim();
    const phone = document.getElementById('pass-phone').value.trim();

    if (!name || !age || !email || !phone) {
        alert("Please fill in all passenger details.");
        return;
    }

    if(phone.length < 10) {
        alert("Please enter a valid phone number.");
        return;
    }

    // Simulate Payment Processing
    const btn = document.querySelector('.booking-summary .btn-primary');
    const originalText = btn.textContent;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
    btn.disabled = true;

    setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
        showSuccessView(name, phone);
    }, 1500);
}

// Success View
function showSuccessView(name, phone) {
    const ticketDetails = document.getElementById('ticket-details-success');
    
    // Generate Random PNR
    const pnr = 'YTR' + Math.floor(100000 + Math.random() * 900000);
    
    ticketDetails.innerHTML = `
        <p><strong>PNR Number:</strong> ${pnr}</p>
        <p><strong>Passenger:</strong> ${name}</p>
        <p><strong>Contact:</strong> ${phone}</p>
        <p><strong>Route:</strong> ${selectedTrip.from} to ${selectedTrip.to}</p>
        <p><strong>Operator:</strong> ${selectedTrip.operator}</p>
        <p><strong>Departure:</strong> ${new Date(currentSearch.date).toLocaleDateString('en-GB')} at ${selectedTrip.departure}</p>
    `;
    
    showView('success-view');
}

// Mock train data
const trains = [
    {
        number: "12345",
        name: "Rajdhani Express",
        route: ["Hyderabad", "Nagpur", "Delhi"],
        availability: {
            "Hyderabad-Nagpur": { "3A": 2, "2A": 0, "1A": 1, "SL": 5 },
            "Nagpur-Delhi": { "3A": 3, "2A": 1, "1A": 0, "SL": 4 },
            "Hyderabad-Delhi": { "3A": 0, "2A": 0, "1A": 0, "SL": 0 }
        },
        times: {
            "Hyderabad": "06:00",
            "Nagpur": "14:30",
            "Delhi": "08:00+1"
        }
    },
    {
        number: "12434",
        name: "Duronto Express",
        route: ["Mumbai", "Nagpur", "Kolkata"],
        availability: {
            "Mumbai-Nagpur": { "3A": 5, "2A": 3, "1A": 2, "SL": 10 },
            "Nagpur-Kolkata": { "3A": 4, "2A": 2, "1A": 1, "SL": 8 },
            "Mumbai-Kolkata": { "3A": 2, "2A": 1, "1A": 0, "SL": 3 }
        },
        times: {
            "Mumbai": "20:00",
            "Nagpur": "06:00+1",
            "Kolkata": "20:00+1"
        }
    },
    {
        number: "12628",
        name: "Karnataka Express",
        route: ["Bangalore", "Pune", "Delhi"],
        availability: {
            "Bangalore-Pune": { "3A": 0, "2A": 0, "1A": 0, "SL": 0 },
            "Pune-Delhi": { "3A": 0, "2A": 0, "1A": 0, "SL": 0 },
            "Bangalore-Delhi": { "3A": 0, "2A": 0, "1A": 0, "SL": 0 }
        },
        times: {
            "Bangalore": "19:30",
            "Pune": "10:00+1",
            "Delhi": "05:00+2"
        }
    }
];

let searchParams = {};

// Set minimum date to today
document.addEventListener('DOMContentLoaded', function() {
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.min = new Date().toISOString().split('T')[0];
    }
});

// Search form functionality
const searchForm = document.getElementById('searchForm');
if (searchForm) {
    searchForm.addEventListener('submit', function(e) {
        e.preventDefault();
        searchTrains();
    });
}

function searchTrains() {
    const from = document.getElementById('from').value;
    const to = document.getElementById('to').value;
    const travelClass = document.getElementById('class').value;
    const date = document.getElementById('date').value;

    searchParams = { from, to, travelClass, date };

    if (from === to) {
        alert('Please select different stations');
        return;
    }

    const resultsSection = document.getElementById('resultsSection');
    resultsSection.innerHTML = '';
    resultsSection.classList.add('active');

    let foundResults = false;

    trains.forEach(train => {
        const fromIndex = train.route.indexOf(from);
        const toIndex = train.route.indexOf(to);

        if (fromIndex !== -1 && toIndex !== -1 && fromIndex < toIndex) {
            const directRoute = `${from}-${to}`;
            if (train.availability[directRoute] && train.availability[directRoute][travelClass] > 0) {
                resultsSection.innerHTML += createResultCard(train, from, to, travelClass, 'direct');
                foundResults = true;
            } else {
                const segments = findSegments(train, from, to, travelClass);
                if (segments.length > 0) {
                    resultsSection.innerHTML += createResultCard(train, from, to, travelClass, 'segment', segments);
                    foundResults = true;
                }
            }
        }
    });

    if (!foundResults) {
        resultsSection.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">😔</div>
                <h3>No Seats Available</h3>
                <p>Unfortunately, we couldn't find any available seats for your journey from ${from} to ${to}.</p>
                <p>Would you like to be notified when tickets become available?</p>
                <button class="notify-btn" onclick="openNotificationModal()">Get Notified</button>
            </div>
        `;
    }
}

function findSegments(train, from, to, travelClass) {
    const fromIndex = train.route.indexOf(from);
    const toIndex = train.route.indexOf(to);
    const segments = [];

    for (let i = fromIndex + 1; i < toIndex; i++) {
        const segment1 = `${train.route[fromIndex]}-${train.route[i]}`;
        const segment2 = `${train.route[i]}-${train.route[toIndex]}`;

        if (train.availability[segment1] && train.availability[segment2]) {
            if (train.availability[segment1][travelClass] > 0 && 
                train.availability[segment2][travelClass] > 0) {
                segments.push({
                    intermediate: train.route[i],
                    segment1: segment1,
                    segment2: segment2,
                    seats1: train.availability[segment1][travelClass],
                    seats2: train.availability[segment2][travelClass]
                });
            }
        }
    }

    return segments;
}

function createResultCard(train, from, to, travelClass, type, segments = null) {
    const isDirect = type === 'direct';
    const badgeClass = isDirect ? 'badge-direct' : 'badge-segment';
    const badgeText = isDirect ? 'Direct Available' : 'Multi-Segment Available';

    let segmentHTML = '';
    if (segments && segments.length > 0) {
        const seg = segments[0];
        segmentHTML = `
            <div class="segment-info">
                <div class="segment-title">📍 Booking requires 2 separate seats:</div>
                <div class="segment-route">
                    <strong>Segment 1:</strong> ${from} → ${seg.intermediate} 
                    <span style="color: #4caf50; font-weight: 600;">(${seg.seats1} seats)</span>
                </div>
                <div class="segment-route">
                    <strong>Segment 2:</strong> ${seg.intermediate} → ${to} 
                    <span style="color: #4caf50; font-weight: 600;">(${seg.seats2} seats)</span>
                </div>
                <p style="margin-top: 10px; color: #666; font-size: 0.9em;">
                    ℹ️ You'll need to change seats at ${seg.intermediate} (on the same train)
                </p>
            </div>
        `;
    }

    return `
        <div class="result-card">
            <div class="result-header">
                <div>
                    <div class="train-name">${train.name}</div>
                    <div class="train-number">#${train.number}</div>
                </div>
                <div class="badge ${badgeClass}">${badgeText}</div>
            </div>
            <div class="route-info">
                <div class="station">
                    <div class="station-name">${from}</div>
                    <div class="station-time">${train.times[from]}</div>
                </div>
                <div class="route-line"></div>
                <div class="station">
                    <div class="station-name">${to}</div>
                    <div class="station-time">${train.times[to]}</div>
                </div>
            </div>
            ${segmentHTML}
            <button class="book-btn" onclick="bookTicket('${train.number}', '${from}', '${to}')">
                Book Now
            </button>
            <div style="clear: both;"></div>
        </div>
    `;
}

function bookTicket(trainNumber, from, to) {
    alert(`Booking confirmed!\nTrain: ${trainNumber}\nRoute: ${from} → ${to}\n\nThank you for using Smart Train Booking!`);
}

function openNotificationModal() {
    document.getElementById('notificationModal').classList.add('active');
}

function closeModal() {
    document.getElementById('notificationModal').classList.remove('active');
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.remove('active');
}

function submitNotification() {
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;

    if (!email && !phone) {
        alert('Please provide at least an email or phone number');
        return;
    }

    closeModal();
    document.getElementById('successModal').classList.add('active');

    document.getElementById('email').value = '';
    document.getElementById('phone').value = '';

    setTimeout(() => {
        closeSuccessModal();
    }, 3000);
}

// Close modals when clicking outside
window.onclick = function(event) {
    const notificationModal = document.getElementById('notificationModal');
    const successModal = document.getElementById('successModal');
    if (event.target === notificationModal) {
        closeModal();
    }
    if (event.target === successModal) {
        closeSuccessModal();
    }
}

// Mobile Menu Toggle
function toggleMenu() {
    const navLinks = document.querySelector('.nav-links');
    
    if (navLinks.style.display === 'flex') {
        navLinks.style.display = 'none';
    } else {
        navLinks.style.display = 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.top = '70px';
        navLinks.style.left = '0';
        navLinks.style.right = '0';
        navLinks.style.background = 'rgba(15, 15, 30, 0.98)';
        navLinks.style.padding = '20px';
        navLinks.style.gap = '15px';
    }
}

// Smooth Scroll for Navigation Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Close mobile menu if open
            if (window.innerWidth <= 768) {
                const navLinks = document.querySelector('.nav-links');
                if (navLinks) {
                    navLinks.style.display = 'none';
                }
            }
        }
    });
});

// Navbar Background Change on Scroll
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(15, 15, 30, 0.98)';
            navbar.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.5)';
        } else {
            navbar.style.background = 'rgba(15, 15, 30, 0.95)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.3)';
        }
    }
});

// Intersection Observer for Fade-in Animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Apply fade-in animation to sections
document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('.feature-card, .benefit-item, .testimonial-card');
    
    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
});

// Counter Animation for Stats
function animateCounter(element, target, duration) {
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            element.textContent = target + (element.dataset.suffix || '');
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(start) + (element.dataset.suffix || '');
        }
    }, 16);
}

// Trigger counter animation when stats section is visible
const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
            entry.target.classList.add('counted');
            const statNumbers = entry.target.querySelectorAll('.stat-number');
            
            statNumbers.forEach(stat => {
                const text = stat.textContent;
                const match = text.match(/(\d+)/);
                if (match) {
                    const number = parseInt(match[1]);
                    const suffix = text.replace(number.toString(), '');
                    stat.dataset.suffix = suffix;
                    stat.textContent = '0' + suffix;
                    animateCounter(stat, number, 2000);
                }
            });
        }
    });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
    statsObserver.observe(heroStats);
}

// Add parallax effect to hero background
window.addEventListener('scroll', () => {
    const heroBackground = document.querySelector('.hero-background');
    if (heroBackground && window.scrollY < window.innerHeight) {
        heroBackground.style.transform = `translateY(${window.scrollY * 0.5}px)`;
    }
});

// Feature Cards Hover Effect Enhancement
document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / 20;
        const rotateY = (centerX - x) / 20;
        
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
});

// Responsive Menu Handling
window.addEventListener('resize', () => {
    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        if (window.innerWidth > 768) {
            navLinks.style.display = 'flex';
            navLinks.style.flexDirection = 'row';
            navLinks.style.position = 'static';
            navLinks.style.background = 'transparent';
            navLinks.style.padding = '0';
        } else {
            navLinks.style.display = 'none';
        }
    }
});

// Add loading animation
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});

// Easter egg: Konami Code
let konamiCode = [];
const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

document.addEventListener('keydown', (e) => {
    konamiCode.push(e.key);
    konamiCode = konamiCode.slice(-10);
    
    if (konamiCode.join(',') === konamiSequence.join(',')) {
        document.body.style.animation = 'rainbow 2s linear infinite';
        setTimeout(() => {
            document.body.style.animation = '';
            alert('🎉 You found the secret! Enjoy 10% off your next booking! (Just kidding, but you are awesome!)');
        }, 2000);
    }
});

// Add rainbow animation for easter egg
const style = document.createElement('style');
style.textContent = `
    @keyframes rainbow {
        0% { filter: hue-rotate(0deg); }
        100% { filter: hue-rotate(360deg); }
    }
`;
document.head.appendChild(style);
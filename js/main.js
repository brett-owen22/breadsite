// Main JavaScript file for Breadsite

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('Breadsite loaded successfully!');

    // Initialize dropdown functionality
    initializeDropdowns();

    // Initialize welcome screen animation
    initializeWelcomeScreen();

    // Initialize navigation dropdown
    initializeNavDropdown();

    // Initialize gallery tabs
    initializeGalleryTabs();

    // Handle newsletter form submission
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSubmit);
    }

    // Handle contact form submissions
    const generalForm = document.getElementById('general-form');
    if (generalForm) {
        generalForm.addEventListener('submit', handleGeneralFormSubmit);
    }

    const coffeeForm = document.getElementById('coffee-form');
    if (coffeeForm) {
        coffeeForm.addEventListener('submit', handleCoffeeFormSubmit);
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});

// Validate all required fields in a form — returns true if valid
function validateForm(form) {
    let isValid = true;

    // Clear previous errors
    form.querySelectorAll('.field-error').forEach(el => el.remove());
    form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));

    form.querySelectorAll('[required]').forEach(function(field) {
        if (!field.value.trim()) {
            isValid = false;
            field.classList.add('input-error');

            const error = document.createElement('span');
            error.className = 'field-error';
            error.textContent = 'This field is required.';
            field.parentNode.appendChild(error);

            // Remove error on input
            field.addEventListener('input', function() {
                field.classList.remove('input-error');
                const err = field.parentNode.querySelector('.field-error');
                if (err) err.remove();
            }, { once: true });
        }
    });

    return isValid;
}

// Handle general contact form submission
function handleGeneralFormSubmit(e) {
    e.preventDefault();

    if (!validateForm(e.target)) return;

    alert('Thank you for your message! I will get back to you soon.');
    e.target.reset();
}

// Handle coffee chat form submission
function handleCoffeeFormSubmit(e) {
    e.preventDefault();

    if (!validateForm(e.target)) return;

    alert('Coffee chat request sent! I\'ll be in touch to set something up.');
    e.target.reset();
}

// Initialize dropdown menus
function initializeDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');

    // Handle click on dropdown buttons for mobile
    dropdowns.forEach(dropdown => {
        const dropbtn = dropdown.querySelector('.dropbtn');

        if (dropbtn) {
            dropbtn.addEventListener('click', function(e) {
                // On mobile, toggle dropdown on click
                if (window.innerWidth <= 768) {
                    e.preventDefault();

                    // Close all other dropdowns
                    dropdowns.forEach(otherDropdown => {
                        if (otherDropdown !== dropdown) {
                            otherDropdown.classList.remove('active');
                        }
                    });

                    // Toggle current dropdown
                    dropdown.classList.toggle('active');
                }
            });
        }
    });

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.dropdown')) {
            dropdowns.forEach(dropdown => {
                dropdown.classList.remove('active');
            });
        }
    });
}

// Initialize welcome screen animation
function initializeWelcomeScreen() {
    const welcomeScreen = document.getElementById('welcomeScreen');

    if (!welcomeScreen) return;

    let hasScrolled = false;

    // Handle scroll event
    window.addEventListener('scroll', function() {
        const scrollPosition = window.scrollY;

        // Fade out when user scrolls down
        if (scrollPosition > 100 && !hasScrolled) {
            welcomeScreen.classList.add('fade-out');
            hasScrolled = true;
        } else if (scrollPosition <= 100 && hasScrolled) {
            welcomeScreen.classList.remove('fade-out');
            hasScrolled = false;
        }
    });

    // Optional: Click on scroll arrow to scroll to navigation cards
    const scrollArrow = document.querySelector('.scroll-arrow');
    if (scrollArrow) {
        scrollArrow.addEventListener('click', function() {
            const navSection = document.querySelector('.home-navigation');
            if (navSection) {
                navSection.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    }
}

// Initialize navigation dropdown
function initializeNavDropdown() {
    const navToggle = document.getElementById('navToggle');
    const navDropdown = document.getElementById('navDropdown');

    if (!navToggle || !navDropdown) return;

    navToggle.addEventListener('click', function() {
        navToggle.classList.toggle('active');
        navDropdown.classList.toggle('active');
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!navToggle.contains(e.target) && !navDropdown.contains(e.target)) {
            navToggle.classList.remove('active');
            navDropdown.classList.remove('active');
        }
    });

    // Close dropdown when clicking on a nav card
    const navCards = navDropdown.querySelectorAll('.nav-card');
    navCards.forEach(card => {
        card.addEventListener('click', function() {
            navToggle.classList.remove('active');
            navDropdown.classList.remove('active');
        });
    });
}

// Handle newsletter form submission
function handleNewsletterSubmit(e) {
    e.preventDefault();

    const email = document.getElementById('newsletterEmail').value;

    // Play frog ribbit sound
    playFrogRibbit();

    // Show success message
    alert('🐸 RIBBIT! Thanks for subscribing to our newsletter! 🐸');

    // Reset form
    e.target.reset();
}

// Play frog ribbit sound using Web Audio API
function playFrogRibbit() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // Create oscillator for the ribbit sound
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        // Frog ribbit characteristics - low frequency with quick variations
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(100, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(80, audioContext.currentTime + 0.1);
        oscillator.frequency.exponentialRampToValueAtTime(120, audioContext.currentTime + 0.15);
        oscillator.frequency.exponentialRampToValueAtTime(90, audioContext.currentTime + 0.25);

        // Volume envelope for ribbit
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);

    } catch (error) {
        console.log('Could not play sound:', error);
    }
}

// Initialize gallery tabs — scoped per tab group so multiple groups don't conflict
function initializeGalleryTabs() {
    const tabGroups = document.querySelectorAll('.gallery-tabs:not(.music-subtabs)');

    tabGroups.forEach(tabGroup => {
        const buttons = tabGroup.querySelectorAll('.tab-btn');
        // Scope content lookup to the nearest section ancestor
        const scope = tabGroup.closest('section') || tabGroup.parentElement;

        buttons.forEach(button => {
            button.addEventListener('click', function() {
                const tabName = this.getAttribute('data-tab');

                // Deactivate buttons in this group
                buttons.forEach(btn => btn.classList.remove('active'));
                this.classList.add('active');

                // Deactivate tab-content elements within this scope
                scope.querySelectorAll('.gallery-section.tab-content, .content > .tab-content')
                    .forEach(c => c.classList.remove('active'));

                // Activate the matching content within this scope
                const active = scope.querySelector(
                    `.gallery-section.tab-content[data-tab="${tabName}"], .content > .tab-content[data-tab="${tabName}"]`
                );
                if (active) active.classList.add('active');
            });
        });
    });
}

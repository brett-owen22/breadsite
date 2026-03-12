// World Map Module for Breadsite Travel Section
// Handles interactive SVG world map with localStorage persistence

(function() {
    'use strict';

    // Configuration
    const CONFIG = {
        mapSvgPath: 'images/world-map.svg',
        storageKey: 'breadsite_visited_countries',
        countryClass: 'country',
        visitedClass: 'visited'
    };

    // State management
    let visitedCountries = new Set();
    let countryElements = [];
    let totalCountries = 0;

    // DOM elements
    let elements = {};

    // Initialize on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', function() {
        // Check if we're on the portfolio page with travel section
        if (!document.querySelector('[data-tab="travel"]')) {
            return; // Exit if not on correct page
        }

        // Cache DOM elements
        cacheElements();

        // Load visited countries from localStorage
        loadVisitedCountries();

        // Wait for SVG object to load
        const mapObject = document.getElementById('worldMapObject');
        if (mapObject) {
            mapObject.addEventListener('load', function() {
                initializeCountryPaths();
                updateMapState();
            });
        }
    });

    // Cache DOM element references
    function cacheElements() {
        elements = {
            mapWrapper: document.getElementById('mapSvgWrapper'),
            visitedCount: document.getElementById('visitedCount'),
            coveragePercent: document.getElementById('coveragePercent')
        };
    }

    // Load SVG map via fetch API
    function loadMapSvg() {
        if (!elements.mapWrapper) {
            console.error('Map wrapper element not found');
            return;
        }

        fetch(CONFIG.mapSvgPath)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load map SVG');
                }
                return response.text();
            })
            .then(svgContent => {
                elements.mapWrapper.innerHTML = svgContent;
                initializeCountryPaths();
                updateMapState();
            })
            .catch(error => {
                console.error('Error loading map SVG:', error);
                elements.mapWrapper.innerHTML = '<p style="color: #00FF00; text-align: center; padding: 2rem;">Error loading map. Please ensure world-map.svg is in the images folder.</p>';
            });
    }

    // Initialize country path elements
    function initializeCountryPaths() {
        // Get SVG from object element
        const mapObject = document.getElementById('worldMapObject');
        if (!mapObject || !mapObject.contentDocument) {
            console.error('SVG object not loaded yet');
            return;
        }

        const svg = mapObject.contentDocument.querySelector('svg');
        if (!svg) {
            console.error('SVG element not found in loaded content');
            return;
        }

        // Select all path elements (countries)
        const paths = svg.querySelectorAll('path[data-iso]');

        paths.forEach(path => {
            const countryId = path.getAttribute('data-iso');

            if (countryId) {
                // Add country class for styling
                path.classList.add(CONFIG.countryClass);

                // Store country element
                countryElements.push(path);

                // Add click handler
                path.addEventListener('click', function() {
                    handleCountryClick(countryId, path);
                });

                // Add title attribute for tooltip
                path.setAttribute('title', countryId);
            }
        });

        // Update total countries count
        totalCountries = countryElements.length;
        console.log(`Initialized ${totalCountries} countries`);
    }

    // Handle country click
    function handleCountryClick(countryId, pathElement) {
        // Toggle visited status
        if (visitedCountries.has(countryId)) {
            visitedCountries.delete(countryId);
            pathElement.classList.remove(CONFIG.visitedClass);
        } else {
            visitedCountries.add(countryId);
            pathElement.classList.add(CONFIG.visitedClass);
        }

        // Save to localStorage
        saveVisitedCountries();

        // Update UI
        updateStatistics();
    }

    // Update map state based on visited countries
    function updateMapState() {
        countryElements.forEach(path => {
            const countryId = path.getAttribute('data-iso');
            if (visitedCountries.has(countryId)) {
                path.classList.add(CONFIG.visitedClass);
            }
        });

        updateStatistics();
    }

    // Update statistics display
    function updateStatistics() {
        const visitedCount = visitedCountries.size;
        const coveragePercent = totalCountries > 0
            ? Math.round((visitedCount / totalCountries) * 100)
            : 0;

        if (elements.visitedCount) {
            elements.visitedCount.textContent = visitedCount;
        }

        if (elements.coveragePercent) {
            elements.coveragePercent.textContent = coveragePercent + '%';
        }
    }

    // Load visited countries from localStorage
    function loadVisitedCountries() {
        try {
            const stored = localStorage.getItem(CONFIG.storageKey);
            if (stored) {
                const parsed = JSON.parse(stored);
                visitedCountries = new Set(parsed);
                console.log(`Loaded ${visitedCountries.size} visited countries from localStorage`);
            }
        } catch (error) {
            console.error('Error loading visited countries:', error);
            visitedCountries = new Set();
        }
    }

    // Save visited countries to localStorage
    function saveVisitedCountries() {
        try {
            const data = Array.from(visitedCountries);
            localStorage.setItem(CONFIG.storageKey, JSON.stringify(data));
            console.log(`Saved ${data.length} visited countries to localStorage`);
        } catch (error) {
            console.error('Error saving visited countries:', error);
        }
    }

})();

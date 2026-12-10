        const uploadZone = document.getElementById('uploadZone');
        const imageInput = document.getElementById('imageInput');
        const previewContainer = document.getElementById('previewContainer');
        const preview = document.getElementById('preview');
        const analyzeBtn = document.getElementById('analyzeBtn');
        const resultsContainer = document.getElementById('resultsContainer');
        const locationSelect = document.getElementById('locationSelect');

        // File upload handling
        uploadZone.addEventListener('click', () => imageInput.click());
        
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFile(files[0]);
            }
        });

        imageInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                handleFile(e.target.files[0]);
            }
        });

        function handleFile(file) {
            if (!file.type.startsWith('image/')) {
                showError('Please select a valid image file.');
                return;
            }

            // Check for supported image formats
            const supportedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
            if (!supportedFormats.includes(file.type.toLowerCase())) {
                showError('Unsupported image format. Please select a JPG, PNG, or WebP image.');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                preview.src = e.target.result;
                previewContainer.style.display = 'block';
                analyzeBtn.disabled = false;
            };
            reader.readAsDataURL(file);
        }

        analyzeBtn.addEventListener('click', async () => {
            if (!imageInput.files.length) return;

            showLoading();
            
            const formData = new FormData();
            formData.append('image', imageInput.files[0]);
            
            // Add selected location if any
            const selectedLocation = locationSelect.value;
            if (selectedLocation) {
                formData.append('location', selectedLocation);
            }

            try {
                const response = await fetch('/predict', {
                    method: 'POST',
                    body: formData
                });

                if (!response.ok) throw new Error('Analysis failed');
                
                const data = await response.json();
                showResults(data);
            } catch (error) {
                showError('Analysis failed: ' + error.message);
            }
        });

        function showLoading() {
            resultsContainer.style.display = 'block';
            resultsContainer.innerHTML = `
                <div class="result-card">
                    <div class="loading">
                        <div class="spinner"></div>
                        <span>Analyzing your item...</span>
                    </div>
                </div>
            `;
        }

        function showError(message) {
            resultsContainer.style.display = 'block';
            resultsContainer.innerHTML = `
                <div class="result-card">
                    <div class="error">
                        <i class="fas fa-exclamation-triangle"></i> ${message}
                    </div>
                </div>
            `;
        }

        function showResults(data) {
            const { identification, locations, insights, carbon_impact } = data;
            console.log('Received data:', data);
            console.log('Category:', identification.category);
            
            resultsContainer.innerHTML = `
                <!-- Material Identification -->
                <div class="result-card">
                    <div class="result-header">
                        <div class="material-info">
                            <div class="material-icon" style="color: ${identification.color}">
                                ${identification.icon}
                            </div>
                            <div class="material-details">
                                <h3>${identification.material}</h3>
                                <span class="confidence-badge">${identification.confidence} confident</span>
                            </div>
                        </div>
                        <p style="margin-top: 16px; color: var(--airbnb-gray-light);">
                            ${identification.message}
                        </p>
                        
                        <!-- Carbon Footprint Impact -->
                        <div class="carbon-impact-info">
                            <div class="section-title">
                                <i class="fas fa-leaf" style="color: #4CAF50;"></i>
                                Environmental Impact Analysis
                            </div>
                            <div style="margin-bottom: 16px; padding: 12px; background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-radius: 8px; border-left: 4px solid #4CAF50;">
                                <div style="font-size: 0.9rem; color: var(--airbnb-gray-dark); font-weight: 600; margin-bottom: 6px;">
                                    <i class="fas fa-calculator" style="margin-right: 6px; color: #4CAF50;"></i>
                                    How we calculate impact:
                                </div>
                                <div style="font-size: 0.85rem; color: var(--airbnb-gray-light); line-height: 1.4;">
                                    ${carbon_impact.calculation_method}
                                </div>
                            </div>
                            <div class="impact-cards">${
                                carbon_impact.total_impact_kg > 0 ? `
                                <div class="impact-card">
                                    <div class="impact-icon">⚖️</div>
                                    <div class="impact-details">
                                        <h4>${carbon_impact.estimated_weight_kg * 1000}g</h4>
                                        <p>Estimated weight (${carbon_impact.estimated_size})</p>
                                    </div>
                                </div>
                                <div class="impact-card">
                                    <div class="impact-icon">🌍</div>
                                    <div class="impact-details">
                                        <h4>${carbon_impact.total_impact_kg} kg CO₂</h4>
                                        <p>Total environmental benefit</p>
                                    </div>
                                </div>
                                <div class="impact-card">
                                    <div class="impact-icon">🚗</div>
                                    <div class="impact-details">
                                        <h4>${carbon_impact.car_miles_equivalent} miles</h4>
                                        <p>Car travel emissions avoided</p>
                                    </div>
                                </div>
                                <div class="impact-card">
                                    <div class="impact-icon">🌳</div>
                                    <div class="impact-details">
                                        <h4>${carbon_impact.trees_planted_equivalent}</h4>
                                        <p>Tree carbon absorption equivalent</p>
                                    </div>
                                </div>
                                <div class="impact-card">
                                    <div class="impact-icon">⚡</div>
                                    <div class="impact-details">
                                        <h4>${carbon_impact.energy_saved_kwh} kWh</h4>
                                        <p>Energy saved through recycling</p>
                                    </div>
                                </div>
                                <div class="impact-card">
                                    <div class="impact-icon">💧</div>
                                    <div class="impact-details">
                                        <h4>${carbon_impact.water_saved_liters} L</h4>
                                        <p>Water saved through recycling</p>
                                    </div>
                                </div>
                                ` : `
                                <div class="impact-card" style="grid-column: 1 / -1; text-align: center; padding: 24px;">
                                    <div style="color: var(--airbnb-gray-light); font-size: 1rem;">
                                        <i class="fas fa-info-circle" style="font-size: 2rem; margin-bottom: 12px; display: block;"></i>
                                        This item should go to landfill. While recycling isn't possible, proper disposal prevents environmental harm.
                                    </div>
                                </div>
                                `
                            }</div>
                        </div>
                        
                        <!-- Trash Can Type -->
                        <div class="trash-can-info">
                            <div class="section-title">
                                <i class="fas fa-trash-alt"></i>
                                Disposal Method
                            </div>
                            <div class="trash-can-card">
                                <div class="trash-can-icon" style="color: ${getTrashCanColor(identification.category)}">
                                    ${getTrashCanIcon(identification.category)}
                                </div>
                                <div class="trash-can-details">
                                    <h4>${getTrashCanType(identification.category)}</h4>
                                    <p>${getTrashCanInstructions(identification.category)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- User Location -->
                    <div class="location-info">
                        <div class="section-title">
                            <i class="fas fa-location-arrow"></i>
                            Your Location: ${locations.user_location}
                        </div>
                    </div>
                    
                    <!-- Recycling Centers -->
                    <div class="locations-section">
                        <h3 class="section-title">
                            <i class="fas fa-map-marker-alt"></i>
                            Nearby Recycling Centers
                        </h3>
                        ${locations.nearest_centers.map(center => `
                            <div class="center-card">
                                <div class="center-header">
                                    <div>
                                        <div class="center-name">${center.name}</div>
                                        <div class="center-rating">
                                            ${center.distance} miles
                                        </div>
                                    </div>
                                </div>
                                <div class="center-address">
                                    <i class="fas fa-map-marker-alt"></i> ${center.address}
                                </div>
                                <div class="center-details">
                                    <div class="detail-item">
                                        <i class="fas fa-clock"></i>
                                        <span>${center.hours}</span>
                                    </div>
                                    <div class="detail-item">
                                        <i class="fas fa-phone"></i>
                                        <span>${center.phone}</span>
                                    </div>
                                    ${center.refund_rate > 0 ? `
                                        <div class="detail-item">
                                            <i class="fas fa-dollar-sign"></i>
                                            <span class="refund-highlight">$${center.refund_rate.toFixed(2)}/lb</span>
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="center-actions">
                                    <button class="btn-directions" onclick="getDirections('${center.address.replace(/'/g, "\\'")}')">
                                        <i class="fas fa-directions"></i> Get Directions
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <!-- Sustainability Insights -->
                    <div class="insights-section">
                        <h3 class="section-title">
                            <i class="fas fa-lightbulb"></i>
                            Sustainability Tips
                        </h3>
                        
                        <div class="tip-card">
                            <div class="tip-title">💡 Did You Know?</div>
                            <p>${insights.tip}</p>
                        </div>
                        
                        <div class="tip-card">
                            <div class="tip-title">✅ Action Required</div>
                            <p>${insights.action_required}</p>
                        </div>
                        
                        <div class="tip-card">
                            <div class="tip-title">🏆 Best Practice</div>
                            <p>${insights.best_practice}</p>
                        </div>
                    </div>
                </div>
            `;
            
            // Show analytics button after first analysis
            showAnalyticsButton();
        }

        // Trash can type functions
        function getTrashCanIcon(category) {
            console.log('Getting icon for category:', category);
            const icons = {
                'recyclable': '♻️',
                'compostable': '🌱', 
                'hazardous': '⚠️',
                'donation': '💝',
                'landfill': '🗑️'
            };
            return icons[category] || '🗑️';
        }

        function getTrashCanColor(category) {
            console.log('Getting color for category:', category);
            const colors = {
                'recyclable': '#00A699',
                'compostable': '#4CAF50',
                'hazardous': '#FF5722', 
                'donation': '#9C27B0',
                'landfill': '#757575'
            };
            return colors[category] || '#757575';
        }

        function getTrashCanType(category) {
            console.log('Getting type for category:', category);
            const types = {
                'recyclable': 'Blue Recycling Bin',
                'compostable': 'Green Compost Bin',
                'hazardous': 'Hazardous Waste Drop-off',
                'donation': 'Donation Box/Center', 
                'landfill': 'Black/Gray Trash Bin'
            };
            return types[category] || 'General Waste Bin';
        }

        function getTrashCanInstructions(category) {
            console.log('Getting instructions for category:', category);
            const instructions = {
                'recyclable': 'Clean item and place in your blue recycling bin',
                'compostable': 'Add to your green organics/compost bin',
                'hazardous': 'Take to a hazardous waste facility - NEVER put in regular trash!',
                'donation': 'Take to a donation center, thrift store, or clothing drop-off',
                'landfill': 'Place in your regular black or gray trash bin'
            };
            return instructions[category] || 'Check with local waste management for proper disposal instructions';
        }

        // Directions function
        function getDirections(address) {
            const encodedAddress = encodeURIComponent(address);
            
            // Detect if user is on mobile device
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            
            if (isMobile) {
                // Try to open in Apple Maps on iOS, Google Maps on Android
                const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
                
                if (isIOS) {
                    // Apple Maps
                    window.open(`http://maps.apple.com/?daddr=${encodedAddress}`, '_blank');
                } else {
                    // Google Maps mobile
                    window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`, '_blank');
                }
            } else {
                // Desktop - use Google Maps
                window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`, '_blank');
            }
        }

        // Analytics functionality
        const analyticsBtn = document.getElementById('analyticsBtn');
        const analyticsModal = document.getElementById('analyticsModal');
        const analyticsClose = document.getElementById('analyticsClose');
        const analyticsBody = document.getElementById('analyticsBody');

        analyticsBtn.addEventListener('click', showAnalytics);
        analyticsClose.addEventListener('click', hideAnalytics);
        analyticsModal.addEventListener('click', (e) => {
            if (e.target === analyticsModal) hideAnalytics();
        });

        async function showAnalytics() {
            analyticsModal.style.display = 'block';
            analyticsBody.innerHTML = `
                <div class="loading">
                    <div class="spinner"></div>
                    <span>Loading analytics...</span>
                </div>
            `;

            try {
                const response = await fetch('/analytics');
                if (!response.ok) throw new Error('Failed to load analytics');
                
                const data = await response.json();
                displayAnalytics(data);
            } catch (error) {
                analyticsBody.innerHTML = `
                    <div class="error">
                        <i class="fas fa-exclamation-triangle"></i>
                        Failed to load analytics: ${error.message}
                    </div>
                `;
            }
        }

        function hideAnalytics() {
            analyticsModal.style.display = 'none';
        }

        function displayAnalytics(data) {
            const { summary, recent_activity, breakdowns, achievements, projections } = data;
            
            analyticsBody.innerHTML = `
                <!-- Summary Stats -->
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-value">${summary.total_items_recycled}</div>
                        <div class="stat-label">Items Recycled</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${summary.total_environmental_impact_kg}</div>
                        <div class="stat-label">kg CO₂ Impact</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${summary.equivalent_car_miles}</div>
                        <div class="stat-label">Car Miles Equivalent</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-value">${summary.equivalent_trees_planted}</div>
                        <div class="stat-label">Trees Planted Equivalent</div>
                    </div>
                </div>

                <!-- Recent Activity -->
                <div class="section-title">
                    <i class="fas fa-clock"></i>
                    Recent Activity (${recent_activity.last_30_days} items in last 30 days)
                </div>
                <div class="activity-section">
                    ${recent_activity.sessions.length > 0 ? 
                        recent_activity.sessions.map(session => `
                            <div class="activity-item">
                                <div class="activity-icon">${getMaterialIcon(session.material)}</div>
                                <div class="activity-details">
                                    <span class="activity-material">${session.material}</span>
                                    <span class="activity-date">${new Date(session.timestamp).toLocaleDateString()}</span>
                                </div>
                            </div>
                        `).join('') : 
                        `<div class="empty-state">
                            <i class="fas fa-leaf"></i>
                            <p>No recent activity</p>
                            <small>Start recycling to see your activity here!</small>
                        </div>`
                    }
                </div>

                <!-- Categories Breakdown -->
                <div class="section-title">
                    <i class="fas fa-chart-pie"></i>
                    Items by Category
                </div>
                <div class="category-breakdown">
                    ${Object.entries(breakdowns.by_category).map(([category, count]) => `
                        <div class="category-item">
                            <div class="category-info">
                                <span class="category-icon">${getCategoryIcon(category)}</span>
                                <span class="category-name">${category.charAt(0).toUpperCase() + category.slice(1)}</span>
                            </div>
                            <div class="category-count">${count}</div>
                        </div>
                    `).join('')}
                </div>

                <!-- Achievements -->
                ${achievements.length > 0 ? `
                    <div class="achievements-section">
                        <div class="section-title">
                            <i class="fas fa-trophy"></i>
                            Your Achievements
                        </div>
                        <div>
                            ${achievements.map(achievement => `
                                <div class="achievement-badge">
                                    <span>${achievement.icon}</span>
                                    <span>${achievement.name}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <!-- Projections -->
                <div class="section-title">
                    <i class="fas fa-chart-line"></i>
                    Yearly Projection
                </div>
                <div class="tip-card">
                    <p>${projections.message}</p>
                </div>
            `;
        }

        // Show analytics button after first successful analysis
        function showAnalyticsButton() {
            analyticsBtn.style.display = 'block';
        }

        // Helper functions for icons
        function getMaterialIcon(material) {
            const icons = {
                'plastic': '♻️',
                'cardboard': '📦',
                'paper': '📄',
                'glass': '🍾',
                'metal': '🥫',
                'aluminum': '🥤',
                'electronics': '📱',
                'organic': '🍃',
                'fabric': '👕',
                'wood': '🪵'
            };
            return icons[material.toLowerCase()] || '♻️';
        }

        function getCategoryIcon(category) {
            const icons = {
                'plastic': '♻️',
                'cardboard': '📦',
                'paper': '📄',
                'glass': '🍾',
                'metal': '🥫',
                'aluminum': '🥤',
                'electronics': '📱',
                'organic': '🍃',
                'fabric': '👕',
                'wood': '🪵',
                'recyclable': '♻️',
                'compostable': '🌱',
                'hazardous': '⚠️'
            };
            return icons[category.toLowerCase()] || '♻️';
        }

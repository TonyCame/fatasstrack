// FatAssTrack - Nutrition Tracker App
class FatAssTracker {
    constructor() {
        this.api = new USDAFoodAPI();
        this.searchTimeout = null;
        this.selectedFood = null;

        // Food Log pagination state
        this.foodLogPage = 1;
        this.foodLogSort = 'newest';
        this.ITEMS_PER_PAGE = 10;

        // Load data from localStorage
        this.data = this.loadData();

        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupFoodSearch();
        this.setupFoodForm();
        this.setupFoodLogTab();
        this.setupHydration();
        this.setupWeight();
        this.setupWorkouts();
        this.setupSettings();

        // Initial render
        this.updateDashboard();
        this.renderLastEntry();
        this.renderFoodLog();
        this.renderWaterEntries();
        this.renderWorkoutEntries();
        this.loadSettings();

        // Set default time to now
        this.setDefaultTime();
    }

    // Data persistence
    loadData() {
        const stored = localStorage.getItem('fatasstrack_data');
        const defaultData = {
            userProfile: {
                height: null,
                weight: null,
                dietMode: 'standard',
                calorieGoal: 2000,
                waterGoal: 2000,
                targetCarbs: 250,
                targetProtein: 150,
                targetFat: 65
            },
            foodEntries: [],
            waterEntries: [],
            weightEntries: [],
            workoutEntries: []
        };

        if (stored) {
            const parsed = JSON.parse(stored);
            return { ...defaultData, ...parsed };
        }
        return defaultData;
    }

    saveData() {
        localStorage.setItem('fatasstrack_data', JSON.stringify(this.data));
    }

    getDateKey(date = new Date()) {
        return date.toISOString().split('T')[0];
    }

    getTodayEntries(type) {
        const today = this.getDateKey();
        return this.data[type].filter(entry => entry.date === today);
    }

    // Navigation
    setupNavigation() {
        const navBtns = document.querySelectorAll('.nav-btn');
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
                document.getElementById(`${btn.dataset.view}-view`).classList.add('active');

                // Update specific views when switched to
                if (btn.dataset.view === 'dashboard') {
                    this.updateDashboard();
                } else if (btn.dataset.view === 'food-entry') {
                    this.renderLastEntry();
                } else if (btn.dataset.view === 'food-log') {
                    this.renderFoodLog();
                } else if (btn.dataset.view === 'weight') {
                    this.renderWeightChart();
                }
            });
        });
    }

    // Food Search
    setupFoodSearch() {
        const searchInput = document.getElementById('food-search');
        const searchResults = document.getElementById('search-results');

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();

            // Clear previous timeout
            if (this.searchTimeout) {
                clearTimeout(this.searchTimeout);
            }

            if (query.length < 2) {
                searchResults.classList.add('hidden');
                return;
            }

            // Show loading state
            searchResults.innerHTML = '<div class="search-loading">Searching USDA database...</div>';
            searchResults.classList.remove('hidden');

            // Debounce search (400ms)
            this.searchTimeout = setTimeout(async () => {
                try {
                    const results = await this.api.search(query);
                    this.renderSearchResults(results);
                } catch (error) {
                    searchResults.innerHTML = '<div class="search-error">Search failed. Enter nutrition info manually.</div>';
                }
            }, 400);
        });

        // Close results when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                searchResults.classList.add('hidden');
            }
        });
    }

    renderSearchResults(results) {
        const searchResults = document.getElementById('search-results');

        if (results.length === 0) {
            searchResults.innerHTML = '<div class="search-error">No results found. Enter nutrition info manually.</div>';
            return;
        }

        searchResults.innerHTML = results.map((food, index) => `
            <div class="search-result-item" data-index="${index}">
                <div class="search-result-name">${food.name}</div>
                <div class="search-result-nutrition">
                    ${food.calories} kcal | C: ${food.carbs}g | P: ${food.protein}g | F: ${food.fat}g per 100g
                </div>
            </div>
        `).join('');

        // Store results for selection
        this.searchResults = results;

        // Add click handlers
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.selectFood(this.searchResults[index]);
            });
        });
    }

    selectFood(food) {
        this.selectedFood = food;

        // Fill in form
        document.getElementById('food-name').value = food.name;
        document.getElementById('food-calories-per-100').value = food.calories || '';
        document.getElementById('food-carbs-per-100').value = food.carbs || '';
        document.getElementById('food-protein-per-100').value = food.protein || '';
        document.getElementById('food-sugar-per-100').value = food.sugar || '';
        document.getElementById('food-fat-per-100').value = food.fat || '';
        document.getElementById('food-color-category').value = food.colorCategory;

        // Reset weight to 100g and items to 1
        document.getElementById('food-weight').value = 100;
        document.getElementById('food-items').value = 1;
        document.getElementById('food-unit').value = 'g';

        // Update preview
        this.updateNutritionPreview();

        // Hide search results
        document.getElementById('search-results').classList.add('hidden');
        document.getElementById('food-search').value = '';
    }

    // Food Form
    setupFoodForm() {
        const form = document.getElementById('food-entry-form');
        const weightInput = document.getElementById('food-weight');
        const itemsInput = document.getElementById('food-items');
        const unitSelect = document.getElementById('food-unit');

        // Nutrition per 100g inputs
        const caloriesInput = document.getElementById('food-calories-per-100');
        const carbsInput = document.getElementById('food-carbs-per-100');
        const proteinInput = document.getElementById('food-protein-per-100');
        const sugarInput = document.getElementById('food-sugar-per-100');
        const fatInput = document.getElementById('food-fat-per-100');

        // Update preview when any relevant input changes
        const updateHandler = () => this.updateNutritionPreview();

        weightInput.addEventListener('input', updateHandler);
        itemsInput.addEventListener('input', updateHandler);
        unitSelect.addEventListener('change', updateHandler);
        caloriesInput.addEventListener('input', updateHandler);
        carbsInput.addEventListener('input', updateHandler);
        proteinInput.addEventListener('input', updateHandler);
        sugarInput.addEventListener('input', updateHandler);
        fatInput.addEventListener('input', updateHandler);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addFoodEntry();
        });
    }

    updateNutritionPreview() {
        const weight = parseFloat(document.getElementById('food-weight').value) || 0;
        const items = parseFloat(document.getElementById('food-items').value) || 1;
        const unit = document.getElementById('food-unit').value;

        const caloriesPer100 = parseFloat(document.getElementById('food-calories-per-100').value) || 0;
        const carbsPer100 = parseFloat(document.getElementById('food-carbs-per-100').value) || 0;
        const proteinPer100 = parseFloat(document.getElementById('food-protein-per-100').value) || 0;
        const sugarPer100 = parseFloat(document.getElementById('food-sugar-per-100').value) || 0;
        const fatPer100 = parseFloat(document.getElementById('food-fat-per-100').value) || 0;

        // Convert weight to grams equivalent
        let gramsEquivalent = weight;
        if (unit === 'oz') {
            gramsEquivalent = weight * 28.35;
        } else if (unit === 'serving') {
            gramsEquivalent = weight * 100; // Assume 1 serving = 100g
        } else if (unit === 'ml') {
            gramsEquivalent = weight; // Approximate ml to g for liquids
        }

        // Calculate multiplier: (weight / 100) * number of items
        const multiplier = (gramsEquivalent / 100) * items;

        document.getElementById('preview-calories').textContent = Math.round(caloriesPer100 * multiplier);
        document.getElementById('preview-carbs').textContent = Math.round(carbsPer100 * multiplier * 10) / 10;
        document.getElementById('preview-protein').textContent = Math.round(proteinPer100 * multiplier * 10) / 10;
        document.getElementById('preview-sugar').textContent = Math.round(sugarPer100 * multiplier * 10) / 10;
        document.getElementById('preview-fat').textContent = Math.round(fatPer100 * multiplier * 10) / 10;
    }

    setDefaultTime() {
        const now = new Date();
        const timeString = now.toTimeString().slice(0, 5);
        document.getElementById('food-time').value = timeString;
    }

    addFoodEntry() {
        const name = document.getElementById('food-name').value.trim();
        const weight = parseFloat(document.getElementById('food-weight').value) || 0;
        const items = parseFloat(document.getElementById('food-items').value) || 1;
        const unit = document.getElementById('food-unit').value;
        const time = document.getElementById('food-time').value;
        const colorCategory = document.getElementById('food-color-category').value;

        if (!name || weight <= 0) {
            alert('Please enter a food name and weight.');
            return;
        }

        const calories = parseInt(document.getElementById('preview-calories').textContent) || 0;
        const carbs = parseFloat(document.getElementById('preview-carbs').textContent) || 0;
        const protein = parseFloat(document.getElementById('preview-protein').textContent) || 0;
        const sugar = parseFloat(document.getElementById('preview-sugar').textContent) || 0;
        const fat = parseFloat(document.getElementById('preview-fat').textContent) || 0;

        const entry = {
            id: Date.now(),
            date: this.getDateKey(),
            timestamp: time,
            name,
            weight,
            items,
            unit,
            calories,
            carbs,
            protein,
            sugar,
            fat,
            colorCategory
        };

        // Check diet mode warnings
        this.checkDietWarnings(entry);

        this.data.foodEntries.push(entry);
        this.saveData();

        // Reset form
        document.getElementById('food-entry-form').reset();
        document.getElementById('food-weight').value = 100;
        document.getElementById('food-items').value = 1;
        this.selectedFood = null;
        this.setDefaultTime();
        this.updateNutritionPreview();

        // Update displays
        this.renderLastEntry();
        this.renderFoodLog();
        this.updateDashboard();
    }

    checkDietWarnings(entry) {
        const dietMode = this.data.userProfile.dietMode;

        if (dietMode === 'keto' && entry.carbs > 10) {
            alert(`Warning: "${entry.name}" contains ${entry.carbs}g carbs, which may not fit your keto diet.`);
        } else if (dietMode === 'low-calorie' && entry.calories > 300) {
            alert(`Warning: "${entry.name}" contains ${entry.calories} kcal, which is high for a low-calorie diet.`);
        }
    }

    // Render the Last Entry section on Food Entry tab
    renderLastEntry() {
        const display = document.getElementById('last-entry-display');
        const todayEntries = this.getTodayEntries('foodEntries');

        if (todayEntries.length === 0) {
            display.innerHTML = '<div class="empty-state">No entries yet</div>';
            return;
        }

        // Get the most recent entry (by id, which is timestamp-based)
        const lastEntry = todayEntries.reduce((latest, e) => e.id > latest.id ? e : latest);
        const itemsDisplay = lastEntry.items && lastEntry.items > 1 ? `${lastEntry.items}x ` : '';

        display.innerHTML = `
            <div class="last-entry-item">
                <div class="last-entry-header">
                    <span class="last-entry-name">${itemsDisplay}${lastEntry.name}</span>
                    <span class="last-entry-meta">${lastEntry.timestamp} &nbsp; ${lastEntry.weight}${lastEntry.unit}</span>
                </div>
                <div class="last-entry-macros">
                    ${lastEntry.calories} kcal &nbsp;|&nbsp; C: ${lastEntry.carbs}g &nbsp;|&nbsp; P: ${lastEntry.protein}g &nbsp;|&nbsp; F: ${lastEntry.fat}g &nbsp;|&nbsp; S: ${lastEntry.sugar || 0}g
                </div>
            </div>
        `;
    }

    // Setup Food Log tab (sorting and pagination)
    setupFoodLogTab() {
        const sortSelect = document.getElementById('food-sort');
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');

        sortSelect.addEventListener('change', () => {
            this.foodLogSort = sortSelect.value;
            this.foodLogPage = 1; // Reset to first page on sort change
            this.renderFoodLog();
        });

        prevBtn.addEventListener('click', () => {
            if (this.foodLogPage > 1) {
                this.foodLogPage--;
                this.renderFoodLog();
            }
        });

        nextBtn.addEventListener('click', () => {
            const todayEntries = this.getTodayEntries('foodEntries');
            const totalPages = Math.ceil(todayEntries.length / this.ITEMS_PER_PAGE) || 1;
            if (this.foodLogPage < totalPages) {
                this.foodLogPage++;
                this.renderFoodLog();
            }
        });
    }

    // Sort functions for food log
    getSortFunction(sortType) {
        const sortFunctions = {
            newest: (a, b) => b.id - a.id,
            oldest: (a, b) => a.id - b.id,
            calories: (a, b) => b.calories - a.calories,
            carbs: (a, b) => b.carbs - a.carbs,
            protein: (a, b) => b.protein - a.protein,
            fat: (a, b) => b.fat - a.fat,
            sugar: (a, b) => (b.sugar || 0) - (a.sugar || 0),
            weight: (a, b) => b.weight - a.weight
        };
        return sortFunctions[sortType] || sortFunctions.newest;
    }

    // Paginate entries
    paginate(entries, page) {
        const start = (page - 1) * this.ITEMS_PER_PAGE;
        const end = start + this.ITEMS_PER_PAGE;
        return {
            items: entries.slice(start, end),
            currentPage: page,
            totalPages: Math.ceil(entries.length / this.ITEMS_PER_PAGE) || 1
        };
    }

    // Render the Food Log tab with pagination and sorting
    renderFoodLog() {
        const list = document.getElementById('food-log-list');
        const pageInfo = document.getElementById('page-info');
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');

        const todayEntries = this.getTodayEntries('foodEntries');

        if (todayEntries.length === 0) {
            list.innerHTML = '<div class="empty-state">No food entries today</div>';
            pageInfo.textContent = 'Page 1 of 1';
            prevBtn.disabled = true;
            nextBtn.disabled = true;
            return;
        }

        // Sort entries
        const sortedEntries = [...todayEntries].sort(this.getSortFunction(this.foodLogSort));

        // Paginate
        const { items, currentPage, totalPages } = this.paginate(sortedEntries, this.foodLogPage);

        // Render entries
        list.innerHTML = items.map(entry => {
            const itemsDisplay = entry.items && entry.items > 1 ? `${entry.items}x ` : '';
            return `
            <div class="food-log-entry">
                <div class="food-log-entry-row1">
                    <span class="food-log-entry-name">${itemsDisplay}${entry.name}</span>
                    <span class="food-log-entry-meta">
                        <span>${entry.timestamp}</span>
                        <span>${entry.weight}${entry.unit}</span>
                        <span>${entry.calories} kcal</span>
                    </span>
                </div>
                <div class="food-log-entry-row2">
                    <span class="food-log-entry-macros">
                        C: ${entry.carbs}g &nbsp;|&nbsp; P: ${entry.protein}g &nbsp;|&nbsp; F: ${entry.fat}g &nbsp;|&nbsp; S: ${entry.sugar || 0}g
                    </span>
                    <button class="food-log-entry-delete" data-id="${entry.id}">×</button>
                </div>
            </div>
        `}).join('');

        // Update pagination info
        pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
        prevBtn.disabled = currentPage <= 1;
        nextBtn.disabled = currentPage >= totalPages;

        // Add delete handlers
        list.querySelectorAll('.food-log-entry-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                this.deleteFoodEntry(id);
            });
        });
    }

    deleteFoodEntry(id) {
        this.data.foodEntries = this.data.foodEntries.filter(e => e.id !== id);
        this.saveData();
        this.renderLastEntry();
        this.renderFoodLog();
        this.updateDashboard();
    }

    // Dashboard
    updateDashboard() {
        const todayFood = this.getTodayEntries('foodEntries');
        const todayWater = this.getTodayEntries('waterEntries');
        const todayWorkouts = this.getTodayEntries('workoutEntries');

        // Calories
        const caloriesConsumed = todayFood.reduce((sum, e) => sum + e.calories, 0);
        const caloriesBurned = todayWorkouts.reduce((sum, e) => sum + e.caloriesBurned, 0);
        const netCalories = caloriesConsumed - caloriesBurned;
        const calorieGoal = this.data.userProfile.calorieGoal;

        document.getElementById('calories-consumed').textContent = netCalories;
        document.getElementById('calories-goal').textContent = calorieGoal;

        const calorieProgress = Math.min((netCalories / calorieGoal) * 100, 100);
        document.getElementById('calories-progress').style.width = `${calorieProgress}%`;

        const remaining = calorieGoal - netCalories;
        document.getElementById('calories-remaining').textContent =
            remaining >= 0 ? `${remaining} kcal remaining` : `${Math.abs(remaining)} kcal over`;

        // Daily Totals (calories + macros + sugar)
        const totalCarbs = todayFood.reduce((sum, e) => sum + e.carbs, 0);
        const totalProtein = todayFood.reduce((sum, e) => sum + e.protein, 0);
        const totalFat = todayFood.reduce((sum, e) => sum + e.fat, 0);
        const totalSugar = todayFood.reduce((sum, e) => sum + (e.sugar || 0), 0);

        document.getElementById('daily-calories').textContent = netCalories;
        document.getElementById('daily-carbs').textContent = Math.round(totalCarbs);
        document.getElementById('daily-protein').textContent = Math.round(totalProtein);
        document.getElementById('daily-fat').textContent = Math.round(totalFat);
        document.getElementById('daily-sugar').textContent = Math.round(totalSugar);

        // Hydration
        const waterConsumed = todayWater.reduce((sum, e) => sum + e.amount, 0);
        const waterGoal = this.data.userProfile.waterGoal;

        document.getElementById('water-consumed').textContent = waterConsumed;
        document.getElementById('water-goal').textContent = waterGoal;

        const waterProgress = Math.min((waterConsumed / waterGoal) * 100, 100);
        document.getElementById('water-progress').style.width = `${waterProgress}%`;

        // Recent entries
        this.renderRecentEntries();
    }

    renderRecentEntries() {
        const recentList = document.getElementById('recent-entries');
        const todayFood = this.getTodayEntries('foodEntries');
        const todayWater = this.getTodayEntries('waterEntries');

        // Combine and sort by timestamp
        const allEntries = [
            ...todayFood.map(e => ({ ...e, type: 'food' })),
            ...todayWater.map(e => ({ ...e, type: 'water' }))
        ].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 5);

        if (allEntries.length === 0) {
            recentList.innerHTML = '<div class="empty-state">No entries today</div>';
            return;
        }

        recentList.innerHTML = allEntries.map(entry => {
            if (entry.type === 'food') {
                const itemsDisplay = entry.items && entry.items > 1 ? `${entry.items}x ` : '';
                return `
                    <div class="recent-entry food-${entry.colorCategory}">
                        <span>${itemsDisplay}${entry.name}</span>
                        <span>${entry.calories} kcal</span>
                    </div>
                `;
            } else {
                return `
                    <div class="recent-entry food-blue">
                        <span>Water</span>
                        <span>${entry.amount} ml</span>
                    </div>
                `;
            }
        }).join('');
    }

    // Hydration
    setupHydration() {
        // Quick add buttons
        document.querySelectorAll('.water-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const amount = parseInt(btn.dataset.amount);
                this.addWaterEntry(amount);
            });
        });

        // Custom amount
        document.getElementById('add-custom-water').addEventListener('click', () => {
            const amount = parseInt(document.getElementById('custom-water-amount').value);
            if (amount > 0) {
                this.addWaterEntry(amount);
                document.getElementById('custom-water-amount').value = '';
            }
        });

        // Update hydration view displays
        this.updateHydrationDisplay();
    }

    addWaterEntry(amount) {
        const now = new Date();
        const entry = {
            id: Date.now(),
            date: this.getDateKey(),
            timestamp: now.toTimeString().slice(0, 5),
            amount
        };

        this.data.waterEntries.push(entry);
        this.saveData();

        this.renderWaterEntries();
        this.updateHydrationDisplay();
        this.updateDashboard();
    }

    updateHydrationDisplay() {
        const todayWater = this.getTodayEntries('waterEntries');
        const waterConsumed = todayWater.reduce((sum, e) => sum + e.amount, 0);
        const waterGoal = this.data.userProfile.waterGoal;

        document.getElementById('hydration-current').textContent = waterConsumed;
        document.getElementById('hydration-target').textContent = waterGoal;

        const fillPercentage = Math.min((waterConsumed / waterGoal) * 100, 100);
        document.getElementById('water-fill').style.height = `${fillPercentage}%`;
    }

    renderWaterEntries() {
        const list = document.getElementById('water-entries-list');
        const todayEntries = this.getTodayEntries('waterEntries');

        if (todayEntries.length === 0) {
            list.innerHTML = '<div class="empty-state">No water logged today</div>';
            return;
        }

        // Sort by time descending
        todayEntries.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

        list.innerHTML = todayEntries.map(entry => `
            <div class="water-entry-item">
                <span>${entry.timestamp}</span>
                <span>${entry.amount} ml</span>
                <button class="water-entry-delete" data-id="${entry.id}">×</button>
            </div>
        `).join('');

        // Add delete handlers
        list.querySelectorAll('.water-entry-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                this.deleteWaterEntry(id);
            });
        });
    }

    deleteWaterEntry(id) {
        this.data.waterEntries = this.data.waterEntries.filter(e => e.id !== id);
        this.saveData();
        this.renderWaterEntries();
        this.updateHydrationDisplay();
        this.updateDashboard();
    }

    // Weight
    setupWeight() {
        // Set default date to today
        document.getElementById('weight-date').value = this.getDateKey();

        document.getElementById('log-weight-btn').addEventListener('click', () => {
            const weight = parseFloat(document.getElementById('weight-value').value);
            const unit = document.getElementById('weight-unit').value;
            const date = document.getElementById('weight-date').value;

            if (!weight || weight <= 0) {
                alert('Please enter a valid weight.');
                return;
            }

            // Convert to kg if needed
            const weightKg = unit === 'lbs' ? weight / 2.205 : weight;

            const entry = {
                id: Date.now(),
                date,
                weight: Math.round(weightKg * 10) / 10,
                originalWeight: weight,
                unit
            };

            // Remove existing entry for same date
            this.data.weightEntries = this.data.weightEntries.filter(e => e.date !== date);
            this.data.weightEntries.push(entry);
            this.saveData();

            // Update user profile weight
            this.data.userProfile.weight = weightKg;
            this.saveData();

            document.getElementById('weight-value').value = '';
            this.renderWeightChart();
        });
    }

    renderWeightChart() {
        const canvas = document.getElementById('weight-chart');
        const ctx = canvas.getContext('2d');

        // Set canvas size
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = 300 * 2;
        ctx.scale(2, 2);

        const width = canvas.offsetWidth;
        const height = 300;

        ctx.clearRect(0, 0, width, height);

        const entries = [...this.data.weightEntries].sort((a, b) => a.date.localeCompare(b.date));

        if (entries.length === 0) {
            ctx.fillStyle = '#666666';
            ctx.font = '14px Inter';
            ctx.textAlign = 'center';
            ctx.fillText('No weight data yet', width / 2, height / 2);
            return;
        }

        const padding = { left: 50, right: 20, top: 20, bottom: 40 };
        const graphWidth = width - padding.left - padding.right;
        const graphHeight = height - padding.top - padding.bottom;

        // Find min/max
        const weights = entries.map(e => e.weight);
        const minWeight = Math.min(...weights) - 2;
        const maxWeight = Math.max(...weights) + 2;
        const weightRange = maxWeight - minWeight || 1;

        // Draw grid
        ctx.strokeStyle = '#222222';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 5; i++) {
            const y = padding.top + (graphHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(width - padding.right, y);
            ctx.stroke();

            // Y-axis labels
            const weightLabel = (maxWeight - (weightRange / 5) * i).toFixed(1);
            ctx.fillStyle = '#666666';
            ctx.font = '10px JetBrains Mono';
            ctx.textAlign = 'right';
            ctx.fillText(`${weightLabel}kg`, padding.left - 5, y + 4);
        }

        // Draw line
        ctx.strokeStyle = '#c0c0c0';
        ctx.lineWidth = 2;
        ctx.beginPath();

        const pointSpacing = entries.length > 1 ? graphWidth / (entries.length - 1) : graphWidth / 2;

        entries.forEach((entry, i) => {
            const x = padding.left + (entries.length > 1 ? pointSpacing * i : graphWidth / 2);
            const y = padding.top + graphHeight - ((entry.weight - minWeight) / weightRange) * graphHeight;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Draw points
        entries.forEach((entry, i) => {
            const x = padding.left + (entries.length > 1 ? pointSpacing * i : graphWidth / 2);
            const y = padding.top + graphHeight - ((entry.weight - minWeight) / weightRange) * graphHeight;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.strokeStyle = '#c0c0c0';
            ctx.lineWidth = 2;
            ctx.stroke();
        });

        // X-axis labels
        ctx.fillStyle = '#666666';
        ctx.font = '10px JetBrains Mono';
        ctx.textAlign = 'center';

        const labelStep = Math.ceil(entries.length / 7);
        entries.forEach((entry, i) => {
            if (i % labelStep === 0 || i === entries.length - 1) {
                const x = padding.left + (entries.length > 1 ? pointSpacing * i : graphWidth / 2);
                const dateLabel = entry.date.slice(5); // MM-DD
                ctx.fillText(dateLabel, x, height - 10);
            }
        });
    }

    // Workouts
    setupWorkouts() {
        const form = document.getElementById('workout-form');
        const typeSelect = document.getElementById('workout-type');
        const durationInput = document.getElementById('workout-duration');
        const caloriesInput = document.getElementById('workout-calories');

        // Auto-calculate calories when type or duration changes
        const updateCalories = () => {
            const type = typeSelect.value;
            const duration = parseInt(durationInput.value) || 0;

            // MET values (approximate)
            const metValues = {
                walking: 3.5,
                running: 9.8,
                cycling: 7.5,
                swimming: 8,
                strength: 5,
                yoga: 3,
                other: 5
            };

            const met = metValues[type] || 5;
            const weight = this.data.userProfile.weight || 70;

            // Calories = MET × weight(kg) × time(hours)
            const calories = Math.round(met * weight * (duration / 60));
            caloriesInput.value = calories;
        };

        typeSelect.addEventListener('change', updateCalories);
        durationInput.addEventListener('input', updateCalories);

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const type = typeSelect.value;
            const duration = parseInt(durationInput.value) || 0;
            const caloriesBurned = parseInt(caloriesInput.value) || 0;

            if (duration <= 0) {
                alert('Please enter a valid duration.');
                return;
            }

            const now = new Date();
            const entry = {
                id: Date.now(),
                date: this.getDateKey(),
                timestamp: now.toTimeString().slice(0, 5),
                type,
                duration,
                caloriesBurned
            };

            this.data.workoutEntries.push(entry);
            this.saveData();

            form.reset();
            this.renderWorkoutEntries();
            this.updateDashboard();
        });
    }

    renderWorkoutEntries() {
        const list = document.getElementById('workout-entries-list');
        const todayEntries = this.getTodayEntries('workoutEntries');

        if (todayEntries.length === 0) {
            list.innerHTML = '<div class="empty-state">No workouts today</div>';
            document.getElementById('workout-total-calories').textContent = '0';
            return;
        }

        list.innerHTML = todayEntries.map(entry => `
            <div class="workout-entry-item">
                <div class="workout-entry-info">
                    <div class="workout-entry-type">${entry.type}</div>
                    <div class="workout-entry-duration">${entry.duration} min | ${entry.timestamp}</div>
                </div>
                <div class="workout-entry-calories">-${entry.caloriesBurned} kcal</div>
            </div>
        `).join('');

        const totalBurned = todayEntries.reduce((sum, e) => sum + e.caloriesBurned, 0);
        document.getElementById('workout-total-calories').textContent = totalBurned;
    }

    // Settings
    setupSettings() {
        const form = document.getElementById('settings-form');
        const dietModeSelect = document.getElementById('diet-mode');
        const customMacros = document.getElementById('custom-macros');

        // Show/hide custom macros
        dietModeSelect.addEventListener('change', () => {
            if (dietModeSelect.value === 'custom') {
                customMacros.classList.remove('hidden');
            } else {
                customMacros.classList.add('hidden');
            }
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            this.data.userProfile.height = parseFloat(document.getElementById('user-height').value) || null;
            this.data.userProfile.weight = parseFloat(document.getElementById('user-weight').value) || null;
            this.data.userProfile.calorieGoal = parseInt(document.getElementById('calorie-goal').value) || 2000;
            this.data.userProfile.waterGoal = parseInt(document.getElementById('water-goal-setting').value) || 2000;
            this.data.userProfile.dietMode = dietModeSelect.value;

            if (dietModeSelect.value === 'custom') {
                this.data.userProfile.targetCarbs = parseInt(document.getElementById('target-carbs').value) || 250;
                this.data.userProfile.targetProtein = parseInt(document.getElementById('target-protein').value) || 150;
                this.data.userProfile.targetFat = parseInt(document.getElementById('target-fat').value) || 65;
            }

            this.saveData();
            this.updateDashboard();
            this.updateHydrationDisplay();

            alert('Settings saved!');
        });
    }

    loadSettings() {
        const profile = this.data.userProfile;

        if (profile.height) document.getElementById('user-height').value = profile.height;
        if (profile.weight) document.getElementById('user-weight').value = profile.weight;
        document.getElementById('calorie-goal').value = profile.calorieGoal;
        document.getElementById('water-goal-setting').value = profile.waterGoal;
        document.getElementById('diet-mode').value = profile.dietMode;

        if (profile.dietMode === 'custom') {
            document.getElementById('custom-macros').classList.remove('hidden');
            document.getElementById('target-carbs').value = profile.targetCarbs;
            document.getElementById('target-protein').value = profile.targetProtein;
            document.getElementById('target-fat').value = profile.targetFat;
        }
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FatAssTracker();
});

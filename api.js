// USDA FoodData Central API Service
class USDAFoodAPI {
    constructor() {
        this.apiKey = 'yjgeDkEt6KQaxlSemDfvqn0k0yTaVrf0Hzby6g7K';
        this.baseUrl = 'https://api.nal.usda.gov/fdc/v1';
        this.searchTimeout = 5000; // 5 second timeout
    }

    // Determine food color category based on nutritional profile
    categorizeFood(food) {
        const caloriesPer100g = food.calories || 0;
        const fatPer100g = food.fat || 0;

        // Check for processed food indicators in name
        const name = (food.name || '').toLowerCase();
        const processedKeywords = ['pizza', 'burger', 'fries', 'chips', 'candy', 'soda', 'cookie', 'cake', 'ice cream', 'donut', 'hot dog', 'nugget', 'fried', 'fast food'];
        const healthyKeywords = ['salad', 'vegetable', 'fruit', 'fish', 'chicken breast', 'egg', 'yogurt', 'oat', 'broccoli', 'spinach', 'carrot', 'apple', 'banana', 'raw'];

        if (processedKeywords.some(keyword => name.includes(keyword))) {
            return 'red';
        }

        if (healthyKeywords.some(keyword => name.includes(keyword))) {
            return 'green';
        }

        // Calorie density check
        if (caloriesPer100g > 400) {
            return 'red';
        } else if (caloriesPer100g > 200) {
            return 'yellow';
        }

        // Fat ratio check (more than 40% calories from fat)
        const fatCalories = fatPer100g * 9;
        if (caloriesPer100g > 0 && (fatCalories / caloriesPer100g) > 0.4) {
            return 'yellow';
        }

        return 'green';
    }

    // Search for foods by query
    async search(query) {
        if (!query || query.trim().length < 2) {
            return [];
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.searchTimeout);

        try {
            const url = `${this.baseUrl}/foods/search?query=${encodeURIComponent(query.trim())}&api_key=${this.apiKey}&pageSize=15`;

            const response = await fetch(url, {
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();

            if (!data.foods || data.foods.length === 0) {
                return [];
            }

            return data.foods
                .filter(food => food.description)
                .map(food => this.normalizeResult(food));

        } catch (error) {
            clearTimeout(timeoutId);

            if (error.name === 'AbortError') {
                console.log('USDA search timed out');
            } else {
                console.error('USDA search failed:', error.message);
            }

            return [];
        }
    }

    // Extract specific nutrient from USDA response
    getNutrient(food, nutrientName) {
        if (!food.foodNutrients) return null;

        const nutrient = food.foodNutrients.find(n => n.nutrientName === nutrientName);
        return nutrient ? Math.round(nutrient.value * 10) / 10 : null;
    }

    // Get calories (Energy in KCAL)
    getCalories(food) {
        if (!food.foodNutrients) return null;

        const energyNutrient = food.foodNutrients.find(n =>
            n.nutrientName === 'Energy' && n.unitName === 'KCAL'
        );

        return energyNutrient ? Math.round(energyNutrient.value) : null;
    }

    // Normalize USDA result to our format
    normalizeResult(food) {
        const normalized = {
            name: this.formatFoodName(food),
            brand: food.brandName || null,
            calories: this.getCalories(food) || 0,
            protein: this.getNutrient(food, 'Protein') || 0,
            carbs: this.getNutrient(food, 'Carbohydrate, by difference') || 0,
            fat: this.getNutrient(food, 'Total lipid (fat)') || 0,
            sugar: this.getNutrient(food, 'Sugars, total including NLEA') || this.getNutrient(food, 'Total Sugars') || 0,
            fiber: this.getNutrient(food, 'Fiber, total dietary') || 0,
            sodium: this.getNutrient(food, 'Sodium, Na') || 0,
            per: '100g',
            fdcId: food.fdcId,
            source: 'usda'
        };

        normalized.colorCategory = this.categorizeFood(normalized);
        return normalized;
    }

    // Format food name nicely
    formatFoodName(food) {
        let name = food.description || 'Unknown';

        // Capitalize properly (USDA names are often ALL CAPS)
        if (name === name.toUpperCase()) {
            name = name.toLowerCase().split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
        }

        // Add brand if available
        if (food.brandName) {
            const brand = food.brandName.trim();
            if (brand && !name.toLowerCase().includes(brand.toLowerCase())) {
                name = `${name} (${brand})`;
            }
        }

        return name;
    }

    // Get detailed food info by FDC ID
    async getByFdcId(fdcId) {
        try {
            const url = `${this.baseUrl}/food/${fdcId}?api_key=${this.apiKey}`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const food = await response.json();
            return this.normalizeResult(food);

        } catch (error) {
            console.error('USDA food lookup error:', error);
            return null;
        }
    }
}

// Export for use in app.js
window.USDAFoodAPI = USDAFoodAPI;

// Open Food Facts API Service
class OpenFoodFactsAPI {
    constructor() {
        this.baseUrl = 'https://world.openfoodfacts.org';
        this.searchUrl = `${this.baseUrl}/cgi/search.pl`;
        this.userAgent = 'FatAssTrack/1.0 (https://github.com/TonyCame/fatasstrack)';

        // Rate limiting: 10 req/min for search
        this.lastRequestTime = 0;
        this.minRequestInterval = 6000; // 6 seconds between requests to stay under limit

        // Fallback data for common foods when API is unavailable
        this.fallbackFoods = {
            'pasta': { name: 'Pasta (cooked)', calories: 131, carbs: 25, protein: 5, fat: 1.1 },
            'rice': { name: 'White Rice (cooked)', calories: 130, carbs: 28, protein: 2.7, fat: 0.3 },
            'chicken breast': { name: 'Chicken Breast (grilled)', calories: 165, carbs: 0, protein: 31, fat: 3.6 },
            'chicken': { name: 'Chicken Breast (grilled)', calories: 165, carbs: 0, protein: 31, fat: 3.6 },
            'salmon': { name: 'Salmon (baked)', calories: 208, carbs: 0, protein: 20, fat: 13 },
            'egg': { name: 'Egg (large)', calories: 72, carbs: 0.4, protein: 6.3, fat: 5 },
            'eggs': { name: 'Eggs (large)', calories: 72, carbs: 0.4, protein: 6.3, fat: 5 },
            'bread': { name: 'White Bread', calories: 265, carbs: 49, protein: 9, fat: 3.2 },
            'apple': { name: 'Apple', calories: 52, carbs: 14, protein: 0.3, fat: 0.2 },
            'banana': { name: 'Banana', calories: 89, carbs: 23, protein: 1.1, fat: 0.3 },
            'milk': { name: 'Whole Milk', calories: 61, carbs: 4.8, protein: 3.2, fat: 3.3 },
            'cheese': { name: 'Cheddar Cheese', calories: 403, carbs: 1.3, protein: 25, fat: 33 },
            'beef': { name: 'Ground Beef (cooked)', calories: 250, carbs: 0, protein: 26, fat: 15 },
            'potato': { name: 'Potato (boiled)', calories: 87, carbs: 20, protein: 1.9, fat: 0.1 },
            'broccoli': { name: 'Broccoli', calories: 34, carbs: 7, protein: 2.8, fat: 0.4 },
            'carrot': { name: 'Carrot', calories: 41, carbs: 10, protein: 0.9, fat: 0.2 },
            'orange': { name: 'Orange', calories: 47, carbs: 12, protein: 0.9, fat: 0.1 },
            'yogurt': { name: 'Plain Yogurt', calories: 59, carbs: 3.6, protein: 10, fat: 0.7 },
            'oatmeal': { name: 'Oatmeal (cooked)', calories: 68, carbs: 12, protein: 2.4, fat: 1.4 },
            'pizza': { name: 'Pizza (cheese)', calories: 266, carbs: 33, protein: 11, fat: 10 },
            'burger': { name: 'Hamburger', calories: 295, carbs: 24, protein: 17, fat: 14 },
            'salad': { name: 'Mixed Salad', calories: 20, carbs: 4, protein: 1.5, fat: 0.2 },
            'coffee': { name: 'Black Coffee', calories: 2, carbs: 0, protein: 0.3, fat: 0 },
            'orange juice': { name: 'Orange Juice', calories: 45, carbs: 10, protein: 0.7, fat: 0.2 },
            'beer': { name: 'Beer', calories: 43, carbs: 3.6, protein: 0.5, fat: 0 },
            'wine': { name: 'Red Wine', calories: 85, carbs: 2.6, protein: 0.1, fat: 0 },
        };
    }

    // Determine food color category based on nutritional profile
    categorizeFood(food) {
        // Red: Highly processed, fast food (high calories, high fat/sugar ratio)
        // Yellow: Moderate foods, diet warnings
        // Green: Whole foods, nutrient-dense

        const caloriesPer100g = food.calories || 0;
        const fatPer100g = food.fat || 0;
        const carbsPer100g = food.carbs || 0;
        const proteinPer100g = food.protein || 0;

        // Check for processed food indicators in name
        const name = (food.name || '').toLowerCase();
        const processedKeywords = ['pizza', 'burger', 'fries', 'chips', 'candy', 'soda', 'cookie', 'cake', 'ice cream', 'donut', 'hot dog', 'nugget', 'fried'];
        const healthyKeywords = ['salad', 'vegetable', 'fruit', 'fish', 'chicken breast', 'egg', 'yogurt', 'oat', 'broccoli', 'spinach', 'carrot', 'apple', 'banana'];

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

    // Check if we should wait before making a request
    async throttle() {
        const now = Date.now();
        const timeSinceLastRequest = now - this.lastRequestTime;

        if (timeSinceLastRequest < this.minRequestInterval) {
            const waitTime = this.minRequestInterval - timeSinceLastRequest;
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }

        this.lastRequestTime = Date.now();
    }

    // Search for foods by query
    async search(query) {
        if (!query || query.trim().length < 2) {
            return [];
        }

        await this.throttle();

        try {
            const params = new URLSearchParams({
                search_terms: query.trim(),
                search_simple: 1,
                action: 'process',
                json: 1,
                page_size: 10,
                fields: 'product_name,brands,nutriments,serving_size,image_small_url'
            });

            const response = await fetch(`${this.searchUrl}?${params}`, {
                headers: {
                    'User-Agent': this.userAgent
                }
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();

            if (!data.products || data.products.length === 0) {
                // Try fallback data
                return this.searchFallback(query);
            }

            return data.products
                .filter(product => product.product_name)
                .map(product => this.parseProduct(product));

        } catch (error) {
            console.error('Open Food Facts API error:', error);
            // Return fallback data on error
            return this.searchFallback(query);
        }
    }

    // Parse API product response into our format
    parseProduct(product) {
        const nutriments = product.nutriments || {};

        const food = {
            name: this.formatProductName(product),
            calories: Math.round(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || 0),
            carbs: Math.round((nutriments.carbohydrates_100g || 0) * 10) / 10,
            protein: Math.round((nutriments.proteins_100g || 0) * 10) / 10,
            fat: Math.round((nutriments.fat_100g || 0) * 10) / 10,
            servingSize: product.serving_size || '100g',
            image: product.image_small_url || null,
            source: 'openfoodfacts'
        };

        food.colorCategory = this.categorizeFood(food);
        return food;
    }

    // Format product name nicely
    formatProductName(product) {
        let name = product.product_name || 'Unknown';

        // Add brand if available
        if (product.brands) {
            const brand = product.brands.split(',')[0].trim();
            if (brand && !name.toLowerCase().includes(brand.toLowerCase())) {
                name = `${name} (${brand})`;
            }
        }

        // Capitalize first letter of each word
        return name.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    }

    // Search in fallback data
    searchFallback(query) {
        const searchTerm = query.toLowerCase().trim();
        const results = [];

        for (const [key, food] of Object.entries(this.fallbackFoods)) {
            if (key.includes(searchTerm) || food.name.toLowerCase().includes(searchTerm)) {
                results.push({
                    ...food,
                    servingSize: '100g',
                    source: 'fallback',
                    colorCategory: this.categorizeFood(food)
                });
            }
        }

        return results;
    }

    // Get product by barcode
    async getByBarcode(barcode) {
        await this.throttle();

        try {
            const response = await fetch(`${this.baseUrl}/api/v2/product/${barcode}.json`, {
                headers: {
                    'User-Agent': this.userAgent
                }
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();

            if (data.status !== 1 || !data.product) {
                return null;
            }

            return this.parseProduct(data.product);

        } catch (error) {
            console.error('Open Food Facts barcode lookup error:', error);
            return null;
        }
    }
}

// Export for use in app.js
window.OpenFoodFactsAPI = OpenFoodFactsAPI;

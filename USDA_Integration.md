# USDA FoodData Central Integration

## Overview

Add USDA FoodData Central as a fallback API when Open Food Facts fails or returns no results.

---

## API Details

**Endpoint:**
```
https://api.nal.usda.gov/fdc/v1/foods/search
```

**API Key:**
```
yjgeDkEt6KQaxlSemDfvqn0k0yTaVrf0Hzby6g7K
```

**Parameters:**
- `query` — search term
- `api_key` — the key above
- `pageSize` — number of results (use 10-15)

---

## Implementation

### USDA Search Function

```javascript
const USDA_API_KEY = 'yjgeDkEt6KQaxlSemDfvqn0k0yTaVrf0Hzby6g7K';

async function searchUSDA(query) {
  const response = await fetch(
    `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&api_key=${USDA_API_KEY}&pageSize=10`
  );
  const data = await response.json();
  return data.foods;
}
```

### USDA Response Format

Each food item in `data.foods` contains:
```javascript
{
  fdcId: 12345,
  description: "Cheese, blue",
  brandName: "...",           // may be undefined
  foodNutrients: [
    {
      nutrientName: "Energy",
      unitName: "KCAL",
      value: 353
    },
    {
      nutrientName: "Protein",
      unitName: "G",
      value: 21.4
    },
    {
      nutrientName: "Carbohydrate, by difference",
      unitName: "G",
      value: 2.34
    },
    {
      nutrientName: "Total lipid (fat)",
      unitName: "G",
      value: 28.7
    }
    // ... more nutrients
  ]
}
```

### Extract Calories from USDA Response

```javascript
function getCaloriesFromUSDA(food) {
  const energyNutrient = food.foodNutrients.find(n => 
    n.nutrientName === "Energy" && n.unitName === "KCAL"
  );
  return energyNutrient ? energyNutrient.value : null;
}
```

---

## Search Logic with Fallback

```javascript
async function searchFood(query) {
  // Helper: fetch with timeout
  async function fetchWithTimeout(promise, ms) {
    const timeout = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout')), ms)
    );
    return Promise.race([promise, timeout]);
  }

  // Try Open Food Facts first
  try {
    const offResults = await fetchWithTimeout(searchOpenFoodFacts(query), 5000);
    if (offResults && offResults.length > 0) {
      return { source: 'OpenFoodFacts', results: offResults };
    }
  } catch (e) {
    console.log('Open Food Facts failed or timed out:', e.message);
  }

  // Fallback to USDA
  try {
    const usdaResults = await fetchWithTimeout(searchUSDA(query), 5000);
    if (usdaResults && usdaResults.length > 0) {
      return { source: 'USDA', results: usdaResults };
    }
  } catch (e) {
    console.log('USDA failed or timed out:', e.message);
  }

  // Both failed
  return { source: null, results: [] };
}
```

---

## UI Handling

When displaying results:
1. Show which source the results came from (optional, small text)
2. If no results from either API, show: "No results found. Enter nutrition info manually."
3. While searching, show loading indicator
4. After 5 seconds of no response, stop loading and try next source

---

## Normalize Results

Since Open Food Facts and USDA have different response formats, normalize them:

```javascript
function normalizeResult(food, source) {
  if (source === 'USDA') {
    return {
      name: food.description,
      brand: food.brandName || null,
      calories: getCaloriesFromUSDA(food),
      per: '100g',
      source: 'USDA'
    };
  } else {
    // Open Food Facts format
    return {
      name: food.product_name,
      brand: food.brands || null,
      calories: food.nutriments?.['energy-kcal_100g'] || null,
      per: '100g',
      source: 'OpenFoodFacts'
    };
  }
}
```

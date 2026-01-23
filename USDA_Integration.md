# USDA FoodData Central Integration

## Overview

Use USDA FoodData Central as the ONLY food database. Remove Open Food Facts entirely — its data quality is unreliable.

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

## Search Logic

```javascript
async function searchFood(query) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const results = await searchUSDA(query);
    clearTimeout(timeoutId);
    
    if (results && results.length > 0) {
      return results.map(food => normalizeResult(food));
    }
    return [];
  } catch (e) {
    clearTimeout(timeoutId);
    console.log('USDA search failed:', e.message);
    return [];
  }
}
```

---

## UI Handling

1. While searching, show loading indicator
2. After 5 seconds timeout, stop and show error
3. If no results, show: "No results found. Enter nutrition info manually."

---

## Normalize Results

```javascript
function normalizeResult(food) {
  return {
    name: food.description,
    brand: food.brandName || null,
    calories: getCaloriesFromUSDA(food),
    protein: getNutrient(food, 'Protein'),
    carbs: getNutrient(food, 'Carbohydrate, by difference'),
    fat: getNutrient(food, 'Total lipid (fat)'),
    per: '100g'
  };
}

function getNutrient(food, nutrientName) {
  const nutrient = food.foodNutrients.find(n => n.nutrientName === nutrientName);
  return nutrient ? nutrient.value : null;
}
```

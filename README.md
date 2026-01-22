# FatAssTrack

## Product Requirements Document

**Version 1.0 | January 2025**

| Field | Value |
|-------|-------|
| Document Owner | Tony Came |
| Status | Draft |
| Last Updated | January 22, 2025 |

---

## 1. Executive Summary

FatAssTrack is a comprehensive nutrition and fitness tracking application designed to help users monitor their daily caloric intake, hydration levels, physical activity, and body weight. The application provides intelligent suggestions based on food databases, supports multiple diet modes, and offers visual feedback through color-coded indicators and progress tracking.

---

## 2. Product Vision

To provide users with an intuitive, intelligent nutrition tracking tool that simplifies the process of maintaining a healthy lifestyle through automated calorie suggestions, personalized hydration goals, and diet-specific guidance.

---

## 3. Target Users

The primary target audience includes health-conscious individuals seeking to track their nutrition, people following specific diet plans such as keto or calorie restriction, fitness enthusiasts monitoring caloric expenditure, and users wanting to establish better hydration habits.

---

## 4. Core Features

### 4.1 Food Logging

Users can log food entries with timestamps indicating when meals were consumed. Each entry supports manual calorie input for custom foods as well as automatic suggestions from an integrated food database. The system is serving-size aware, allowing users to input quantities such as grams or standard portions, with the application calculating corresponding nutritional values. For example, entering 100g of pasta will suggest approximately 350 kcal, while 100g of whole wheat pasta suggests approximately 280 kcal.

### 4.2 Hydration Tracking

The application calculates personalized daily water intake goals based on user-provided height and weight metrics. Users can log water consumption throughout the day, with a visual progress indicator showing remaining intake needed to meet their daily target.

### 4.3 Weight Tracking

Users can record weight measurements over time, displayed on an interactive graph. Data points form a trend line enabling users to visualize progress toward their goals. The interface supports date-based entries with historical data preservation.

### 4.4 Workout Logging

The workout feature allows users to log physical activities including type, duration, and estimated calories burned. The system provides intelligent suggestions for calorie expenditure based on activity type and duration. For instance, a 30-minute dog walk suggests approximately 150-200 kcal burned depending on pace and user weight.

### 4.5 Diet Modes

FatAssTrack supports configurable diet modes to accommodate various nutritional approaches. When a diet mode is active, the application provides contextual warnings when logged foods conflict with the selected diet protocol.

**Available modes:**
- Standard: No restrictions
- Keto: Flags high-carbohydrate foods
- Low-calorie: Caloric restriction tracking
- Custom: User-defined macronutrient targets

---

## 5. Visual Feedback System

The application employs a consistent color-coding system to provide immediate visual feedback on food choices:

| Color | Meaning |
|-------|---------|
| 🔴 Red | Fast food, highly processed items |
| 🟡 Yellow | Diet mode warnings, moderate foods |
| 🟢 Green | Nutrient-dense, whole foods |
| 🔵 Light Blue | Water and hydration entries |

---

## 6. Technical Architecture

### 6.1 Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (React or Vue.js optional)
- **Data Storage:** Local Storage initially, backend database for future sync
- **Charts:** Chart.js for weight graphs and visualizations
- **APIs:** REST integration with food databases

### 6.2 External Integrations

**Food Database:**
- Primary: Open Food Facts API (free, open source)
- Alternative: Nutritionix API

Both provide comprehensive nutritional data including calories, macronutrients, and serving sizes.

### 6.3 Error Handling and Logging

Given the reliance on third-party APIs for food data, robust error handling is essential.

**Implementation:**
- **Sentry** for runtime error monitoring
- Real-time alerts and detailed stack traces
- Local fallback data for common foods during API outages

```javascript
// Sentry initialization example
Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  tracesSampleRate: 1.0,
});
```

---

## 7. Data Model

### User Profile
- Height
- Weight
- Diet mode preference
- Daily calorie goal
- Daily water goal

### Food Entry
- Timestamp
- Food name
- Quantity
- Unit (g, oz, serving)
- Calories
- Macros (carbs, protein, fat)
- Color category

### Water Entry
- Timestamp
- Volume (ml)

### Weight Entry
- Date
- Measurement (kg/lbs)

### Workout Entry
- Timestamp
- Activity type
- Duration (minutes)
- Calories burned

---

## 8. User Interface Requirements

### Daily Dashboard
- Net caloric balance (intake - expenditure)
- Hydration progress toward daily goal
- Macro breakdown (if applicable)

### Food Entry Form
- Autocomplete suggestions from database
- Time picker for meal timing
- Quantity input with unit selection
- Manual override option

### Workout Panel
- Activity type selection
- Duration input
- Auto-suggested calorie burn

### Weight Graph
- Historical trend visualization
- Goal line indicator

### Settings
- User metrics configuration
- Diet mode selection
- Notification preferences

---

## 9. Success Metrics

| Metric | Description |
|--------|-------------|
| User Retention | Daily active users returning within 7 days |
| Logging Completion | % of users logging at least one entry per day |
| Feature Adoption | Usage of diet modes and workout logging |
| Error Rate | Frequency and severity via Sentry |

---

## 10. Future Considerations

- Barcode scanning for packaged food items
- Meal planning and recipe suggestions
- Integration with fitness wearables (Fitbit, Apple Health)
- Social features for accountability partnerships
- AI-powered nutritional recommendations based on user patterns

---

## 11. Appendix

### 11.1 Calorie Reference Data

| Food Item | Serving | Calories |
|-----------|---------|----------|
| Regular Pasta (cooked) | 100g | ~350 kcal |
| Whole Wheat Pasta (cooked) | 100g | ~280 kcal |
| Chicken Breast (grilled) | 100g | ~165 kcal |
| White Rice (cooked) | 100g | ~130 kcal |
| Salmon (baked) | 100g | ~208 kcal |
| Egg (large) | 1 | ~72 kcal |
| Walking (moderate pace) | 30 min | ~150 kcal |
| Running (6 mph) | 30 min | ~300 kcal |
| Cycling (moderate) | 30 min | ~250 kcal |

### 11.2 Hydration Formula

```
Daily water goal (ml) = Weight (kg) × 30-35ml
```

Example: 70kg person → 2,100 - 2,450 ml/day

### 11.3 API Endpoints Reference

**Open Food Facts:**
```
GET https://world.openfoodfacts.org/api/v0/product/{barcode}.json
GET https://world.openfoodfacts.org/cgi/search.pl?search_terms={query}&json=1
```

---

## Revision History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Jan 22, 2025 | Initial draft |

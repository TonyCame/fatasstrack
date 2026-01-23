# FatAssTrack UI Spec - Layout Update

## Overview

Restructure the food logging UI into separate tabs for cleaner UX. Add daily macro totals to dashboard. Improve food log with sorting and pagination.

---

## Tab Structure

```
[ Dashboard ] [ Food Entry ] [ Food Log ] [ Water ] [ Weight ] [ Workouts ]
```

**Food Entry** = NEW tab (renamed from old "Food Log" which was form + sidebar)
**Food Log** = NEW tab (dedicated to viewing all entries)

---

## Dashboard Tab

### Keep existing:
- Daily calorie summary box (no changes)

### Add new: Daily Totals Box

Position: Below the existing calorie box

**Different color from calorie box** — use chrome border to differentiate

Content:
```
┌─────────────────────────────────────────────────────────────┐
│                    DAILY TOTALS                             │
├─────────────────────────────────────────────────────────────┤
│   CARBS        PROTEIN        FAT          SUGAR            │
│   124g         87g            45g          38g              │
└─────────────────────────────────────────────────────────────┘
```

- Shows sum of all macros from today's logged food entries
- Updates automatically when entries are added/deleted
- Style: Same sharp aesthetic, but different border color or background to distinguish from calorie box

---

## Food Entry Tab

Clean, spacious form for adding food. No sidebar. No clutter.

### Layout

```
ROW 1: [Search for food...        ] [Food Name                    ]

ROW 2: [Items] [Weight] [Unit] [Time]

ROW 3: NUTRITION PER 100G
       [KCAL] [CARBS] [PROTEIN] [SUGAR] [FAT]
       ←── stretched full width ──→

┌─────────────────────────────────────────────────────────────┐
│                    TOTAL NUTRITION                          │
│   CALORIES    CARBS     PROTEIN     SUGAR      FAT          │
│   0 kcal      0g        0g          0g         0g           │
└─────────────────────────────────────────────────────────────┘

[                    ADD FOOD ENTRY                           ]


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

LAST ENTRY
┌─────────────────────────────────────────────────────────────┐
│ Chicken Breast                              18:45    250g   │
│ 412 kcal  |  C: 0g  |  P: 78g  |  F: 9g  |  S: 0g          │
└─────────────────────────────────────────────────────────────┘
```

### Time Input Spec

- **Width:** Small, just enough for "23:59" format (~80px max)
- **Format:** 24-hour (00:00 - 23:59)
- **No AM/PM**

### Last Entry Section

- Shows the most recently logged food entry
- Acts as confirmation that entry was saved
- Replaces with new entry when user logs another food
- If no entries today, show: "No entries yet"
- Positioned at bottom of the tab

---

## Food Log Tab

Dedicated tab for viewing, sorting, and managing all food entries.

### Layout

```
FOOD LOG                                    [Sort: Newest ▼]

┌─────────────────────────────────────────────────────────────┐
│ Chicken Breast                    18:45    250g    412 kcal │
│ C: 0g  |  P: 78g  |  F: 9g  |  S: 0g                   [X]  │
├─────────────────────────────────────────────────────────────┤
│ Blue Cheese                       18:06    120g    180 kcal │
│ C: 13g  |  P: 2g  |  F: 5g  |  S: 4g                   [X]  │
├─────────────────────────────────────────────────────────────┤
│ Rice                              12:30    200g    260 kcal │
│ C: 56g  |  P: 5g  |  F: 1g  |  S: 0g                   [X]  │
├─────────────────────────────────────────────────────────────┤
│ Banana                            09:15    120g    106 kcal │
│ C: 27g  |  P: 1g  |  F: 0g  |  S: 14g                  [X]  │
├─────────────────────────────────────────────────────────────┤
│ Eggs                              08:00    100g    155 kcal │
│ C: 1g  |  P: 13g  |  F: 11g  |  S: 1g                  [X]  │
└─────────────────────────────────────────────────────────────┘

                    [ < ]  Page 1 of 4  [ > ]
```

### Pagination

- **10 entries per page**
- Previous / Next arrows
- Show current page and total pages
- Default sort: Newest first (by time)

### Sorting Options

Dropdown or button group to sort by:
- **Newest** (default) — most recent entry first
- **Oldest** — oldest entry first
- **Calories** — highest to lowest
- **Carbs** — highest to lowest
- **Protein** — highest to lowest
- **Fat** — highest to lowest
- **Sugar** — highest to lowest
- **Weight** — highest to lowest

### Delete Functionality

- Each entry has a delete button [X]
- Click to delete (confirm with small prompt or instant delete with undo option)
- Deleting updates:
  - Food Log list
  - Dashboard Daily Totals
  - Dashboard Calorie box
  - Last Entry on Food Entry tab (if it was the deleted one)

---

## Water Tab

### Add delete functionality

- Each water entry should have a delete button [X]
- Same behavior as food entry deletion
- Updates daily water total on dashboard

---

## Summary of Changes

| Area | Change |
|------|--------|
| Tabs | Rename "Food Log" → "Food Entry", Add new "Food Log" tab |
| Dashboard | Add Daily Totals box (carbs, protein, fat, sugar) below calorie box |
| Food Entry tab | Clean form only, last entry preview at bottom |
| Food Log tab | New tab with all entries, pagination (10/page), sorting |
| Time input | Smaller width, 24h format, no AM/PM |
| Water tab | Add delete button to water entries |
| Food entries | Add delete button, updates all totals when deleted |

---

## Sorting Implementation Notes

```javascript
// Sort functions for food log
const sortFunctions = {
  newest: (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
  oldest: (a, b) => new Date(a.timestamp) - new Date(b.timestamp),
  calories: (a, b) => b.calories - a.calories,
  carbs: (a, b) => b.carbs - a.carbs,
  protein: (a, b) => b.protein - a.protein,
  fat: (a, b) => b.fat - a.fat,
  sugar: (a, b) => b.sugar - a.sugar,
  weight: (a, b) => b.weight - a.weight
};
```

---

## Pagination Implementation Notes

```javascript
const ITEMS_PER_PAGE = 10;

function paginate(entries, page) {
  const start = (page - 1) * ITEMS_PER_PAGE;
  const end = start + ITEMS_PER_PAGE;
  return {
    items: entries.slice(start, end),
    currentPage: page,
    totalPages: Math.ceil(entries.length / ITEMS_PER_PAGE)
  };
}
```

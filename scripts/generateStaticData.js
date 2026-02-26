const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
fs.writeFileSync(path.join(__dirname, 'test_run.txt'), 'Running');

function parseCSV(content) {
    const lines = content.split(/\r?\n/).filter(l => l.trim().length > 0);
    const headers = lines[0].split(',').map(h => h.trim());
    const result = [];

    for (let i = 1; i < lines.length; i++) {
        const row = [];
        let inQuote = false;
        let current = '';
        const line = lines[i];

        for (let j = 0; j < line.length; j++) {
            const char = line[j];
            if (char === '"') {
                inQuote = !inQuote;
            } else if (char === ',' && !inQuote) {
                row.push(current.trim());
                current = '';
            } else {
                current += char;
            }
        }
        row.push(current.trim());

        if (row.length === headers.length) {
            const obj = {};
            headers.forEach((h, idx) => obj[h] = row[idx].replace(/^"|"$/g, ''));
            result.push(obj);
        }
    }
    return result;
}

async function loadCSV(filePath) {
    if (!fs.existsSync(filePath)) return [];
    const content = fs.readFileSync(filePath, 'utf8');
    return parseCSV(content);
}

async function generateStaticData() {
    console.log("Starting static data generation...");
    const baseDir = path.join(__dirname, '../../dataset_csvs/dataset_csvs');
    const restaurants = await loadCSV(path.join(baseDir, 'restaurants.csv'));
    const restCuisine = await loadCSV(path.join(baseDir, 'restaurant_cuisine.csv'));
    const cuisines = await loadCSV(path.join(baseDir, 'cuisines.csv'));
    const restBudget = await loadCSV(path.join(baseDir, 'restaurant_budget.csv'));
    const budgets = await loadCSV(path.join(baseDir, 'budgets.csv'));
    const restCategory = await loadCSV(path.join(baseDir, 'restaurant_category.csv'));
    const categories = await loadCSV(path.join(baseDir, 'categories.csv'));

    const cuisineMap = Object.fromEntries(cuisines.map(c => [c.id, c.cuisine]));
    const budgetMap = Object.fromEntries(budgets.map(b => [b.id, b.budget]));
    const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.category]));

    // Optimize lookups by grouping relationships first
    const restCuisineMap = {};
    restCuisine.forEach(rc => {
        if (!restCuisineMap[rc.restaurant_id]) restCuisineMap[rc.restaurant_id] = [];
        restCuisineMap[rc.restaurant_id].push(cuisineMap[rc.cuisine_id]);
    });

    const restBudgetMap = {};
    restBudget.forEach(rb => {
        if (!restBudgetMap[rb.restaurant_id]) restBudgetMap[rb.restaurant_id] = [];
        restBudgetMap[rb.restaurant_id].push(budgetMap[rb.budget_id]);
    });

    const restCategoryMap = {};
    restCategory.forEach(rc => {
        if (!restCategoryMap[rc.restaurant_id]) restCategoryMap[rc.restaurant_id] = [];
        restCategoryMap[rc.restaurant_id].push(categoryMap[rc.category_id]);
    });

    const items = restaurants.slice(0, 100).map(r => {
        const id = r.id;
        const rCuisines = restCuisineMap[id] || [];
        const rBudgets = restBudgetMap[id] || [];
        const rCategories = restCategoryMap[id] || [];

        return {
            id: r.id,
            name: r.name,
            cuisine: rCuisines[0] || "General",
            rating: parseFloat(r.rating) || 0,
            reviews: parseInt(r.reviews) || 0,
            price: rBudgets[0] || "$$",
            location: r.address,
            lat: parseFloat(r.lat),
            lng: parseFloat(r.lng),
            image: r.image ? (r.image.startsWith('http') ? r.image : `/${r.image}`) : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
            tags: rCategories.slice(0, 3)
        };
    });

    const fileContent = `export const RESTAURANTS = ${JSON.stringify(items, null, 4)};`;
    const targetPath = path.join(__dirname, '../../frontend/src/data/restaurants.js');
    fs.writeFileSync(targetPath, fileContent);
    console.log(`Successfully generated 100 restaurants in ${targetPath}`);
}

generateStaticData().catch(console.error);

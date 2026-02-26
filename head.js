const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '..', '..', 'dataset_csvs', 'dataset_csvs', 'restaurants.csv');
const content = fs.readFileSync(file, 'utf8');
console.log(content.split('\n').slice(0, 5).join('\n'));

const fs = require('fs');
const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
if (app.expo.name !== 'Ping' || !pkg.dependencies.expo) process.exit(1);
console.log('Project configuration is valid.');

// Environment check script
console.log('=== Conference App Environment Check ===');
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Architecture:', process.arch);
console.log('Current directory:', process.cwd());

// Check if package.json exists
const fs = require('fs');
const path = require('path');

try {
    const packagePath = path.join(process.cwd(), 'package.json');
    if (fs.existsSync(packagePath)) {
        const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
        console.log('Package name:', pkg.name);
        console.log('Package version:', pkg.version);
        console.log('Scripts available:', Object.keys(pkg.scripts || {}));
    } else {
        console.log('ERROR: package.json not found');
    }
} catch (error) {
    console.log('ERROR reading package.json:', error.message);
}

// Check node_modules
const nodeModulesPath = path.join(process.cwd(), 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
    console.log('node_modules exists');
} else {
    console.log('node_modules NOT found - need to run npm install');
}

console.log('=== Environment check complete ===');

const fs = require('fs');
const path = require('path');
const pngToIco = require('png-to-ico');

const inputFile = path.join(__dirname, 'assets', 'icon.png');
const outputFile = path.join(__dirname, 'assets', 'icon.ico');

console.log(`Generating .ico from ${inputFile}...`);

if (!fs.existsSync(inputFile)) {
    console.error('Error: icon.png not found!');
    process.exit(1);
}

pngToIco(inputFile)
    .then(buf => {
        fs.writeFileSync(outputFile, buf);
        console.log(`Successfully generated ${outputFile}`);
        console.log('Size:', (buf.length / 1024).toFixed(2), 'KB');
    })
    .catch(err => {
        console.error('Error converting png to ico:', err);
        process.exit(1);
    });

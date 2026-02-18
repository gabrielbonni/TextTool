const fs = require('fs');
const path = require('path');
const Jimp = require('jimp');
const pngToIco = require('png-to-ico');

const inputFile = path.join(__dirname, 'assets', 'icon.png');
const outputFile = path.join(__dirname, 'assets', 'icon.ico');

const sizes = [16, 32, 48, 64, 128, 256];

async function generate() {
    console.log(`Reading ${inputFile}...`);


    const image = await Jimp.read(inputFile);
    const buffers = [];

    for (const size of sizes) {
        console.log(`Resizing to ${size}x${size}...`);

        const resized = image.clone().resize(size, size);
        const buf = await resized.getBufferAsync(Jimp.MIME_PNG);
        buffers.push(buf);
    }


    console.log('Packing into .ico...');
    try {
        const icoBuf = await pngToIco(buffers);
        fs.writeFileSync(outputFile, icoBuf);
        console.log(`Successfully generated ${outputFile}`);
        console.log('Final Size:', (icoBuf.length / 1024).toFixed(2), 'KB');
    } catch (err) {
        console.error('Error packing ICO:', err);
        process.exit(1);
    }
}

generate().catch(err => {
    console.error('Fatal Error:', err);
    process.exit(1);
});

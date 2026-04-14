const { promises: fs } = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const releaseDir = path.join(__dirname, '..', 'release');
const winUnpacked = path.join(releaseDir, 'win-unpacked');
const outputZip = path.join(releaseDir, `TodoList-${require('../package.json').version}-win.zip`);

async function zipWin() {
  // Remove old zip if exists
  try {
    await fs.unlink(outputZip);
    console.log(`Removed old: ${path.basename(outputZip)}`);
  } catch {}

  // Check if win-unpacked exists
  try {
    await fs.access(winUnpacked);
  } catch {
    console.error('win-unpacked not found, skipping zip');
    return;
  }

  // Get size before
  const { stdout: sizeBefore } = require('child_process').spawnSync(
    'du', ['-sh', winUnpacked], { encoding: 'utf8' }
  );
  console.log(`win-unpacked size: ${sizeBefore.trim()}`);

  // Create zip using native zip command
  const relativeFrom = path.dirname(winUnpacked);
  const folderName = path.basename(winUnpacked);

  try {
    execSync(`cd "${relativeFrom}" && zip -r "${outputZip}" "${folderName}"`, {
      stdio: 'inherit'
    });
    console.log(`Created: ${path.basename(outputZip)}`);

    // Show new zip size
    const { stdout: zipSize } = require('child_process').spawnSync(
      'du', ['-sh', outputZip], { encoding: 'utf8' }
    );
    console.log(`zip size: ${zipSize.trim()}`);
  } catch (err) {
    console.error('zip failed:', err.message);
  }
}

zipWin();

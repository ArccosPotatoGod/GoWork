const { promises: fs } = require('fs');
const path = require('path');

exports.default = async function afterPack(context) {
  const { appOutDir, packager } = context;
  const platform = packager.platform.name;

  if (platform !== 'windows') return;

  const localesDir = path.join(appOutDir, 'locales');
  const keepLocale = 'en-US.pak';

  try {
    // Remove unnecessary locale files, keep only en-US
    const files = await fs.readdir(localesDir);
    for (const file of files) {
      if (file !== keepLocale && file.endsWith('.pak')) {
        await fs.unlink(path.join(localesDir, file));
        console.log(`Removed locale: ${file}`);
      }
    }

    // Remove license files
    const toRemove = ['LICENSE.electron.txt', 'LICENSES.chromium.html'];
    for (const file of toRemove) {
      const filePath = path.join(appOutDir, file);
      try {
        await fs.unlink(filePath);
        console.log(`Removed: ${file}`);
      } catch {}
    }
  } catch (err) {
    console.error('Error in afterPack:', err);
  }
};

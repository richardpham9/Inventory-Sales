const fs = require('fs-extra');

const readJSON = async (filePath, defaultValue = []) => {
  try {
    const exists = await fs.pathExists(filePath);
    if (!exists) {
      await fs.outputJSON(filePath, defaultValue, { spaces: 2 });
      return defaultValue;
    }
    return await fs.readJSON(filePath);
  } catch (err) {
    throw new Error(`ReadJSON failed: ${err.message}`);
  }
};

const writeJSON = async (filePath, data) => {
  try {
    await fs.outputJSON(filePath, data, { spaces: 2 });
  } catch (err) {
    throw new Error(`WriteJSON failed: ${err.message}`);
  }
};

module.exports = { readJSON, writeJSON };

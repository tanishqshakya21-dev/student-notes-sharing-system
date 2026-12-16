// Module 7: one place for every file operation.
const fileHelper = require('../utils/fileHelper');
module.exports = {
  pathOf: fileHelper.fullPath,
  exists: fileHelper.exists,
  remove: fileHelper.remove,
};

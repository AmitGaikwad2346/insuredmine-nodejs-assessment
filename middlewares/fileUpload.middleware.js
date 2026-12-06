const fileUpload = require("express-fileupload");

const uploadMiddleware = fileUpload({
  useTempFiles: true,
  tempFileDir: "./uploads/tmp",
  createParentPath: true,

  limits: {
    fileSize: 20 * 1024 * 1024,
  },

  abortOnLimit: false,
  safeFileNames: false,
});

module.exports = uploadMiddleware;

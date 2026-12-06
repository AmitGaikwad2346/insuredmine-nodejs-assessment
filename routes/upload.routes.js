const express = require("express");

const uploadMiddleware = require("../middlewares/fileUpload.middleware");
const { uploadFile } = require("../controllers/upload.controller");

const router = express.Router();

router.post("/", uploadMiddleware, uploadFile);

module.exports = router;

// const express = require("express");

// const uploadMiddleware = require("../middlewares/fileUpload.middleware");

// const router = express.Router();

// router.post("/", uploadMiddleware, (req, res) => {
//   res.json({
//     success: true,
//     message: "Upload middleware is working",
//   });
// });

// module.exports = router;

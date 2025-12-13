const express = require("express");
const router = express.Router();
const dotenv = require("dotenv");
dotenv.config();
const app = express();
const cors = require("cors");
app.use(express.json());
app.use(cors());

router.use(express.json());

const shortenedUrlsContoller =
  new (require("../controllers/shortenedUrlController"))();

router.post("/shorten-url", shortenedUrlsContoller.shortenUrl);

router.get("/:code", shortenedUrlsContoller.getShortedUrl);

router.delete("/expired-urls", shortenedUrlsContoller.deleteExpiredUrls);

module.exports = router;

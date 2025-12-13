const express = require("express");
const router = express.Router();
const dotenv = require("dotenv");
dotenv.config();
const app = express();
const { Pool } = require("pg");
const cors = require("cors");
const crypto = require("crypto");
app.use(express.json());
app.use(cors());
const port = process.env.PORT || 3000;

const pool = new Pool({
  user: process.env.POSTGRES_USER,
  host: process.env.HOST_DB || "localhost",
  database: process.env.DATABASE_NAME,
  password: process.env.POSTGRES_PASSWORD,
  port: process.env.PORT_DB || 5432,
});

router.use(express.json());

const shortenedUrlsContoller =
  new (require("../controllers/shortenedUrlController"))();

router.post("/shorten-url", shortenedUrlsContoller.shortenUrl);

router.get("/:code", shortenedUrlsContoller.getShortedUrl);

router.delete("/expired-urls", shortenedUrlsContoller.deleteExpiredUrls);

module.exports = router;

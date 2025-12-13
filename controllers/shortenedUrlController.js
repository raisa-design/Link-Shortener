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

class UrlsShortened {
  shortenUrl = async (req, res) => {
    try {
      const urlOriginal = req.body.url;

      if (!urlOriginal) {
        return res.status(400).json({ mensagem: "URL é obrigatória" });
      }

      function gerarHash(url) {
        return crypto
          .createHash("sha256")
          .update(url)
          .digest("base64url")
          .slice(0, 8);
      }
      const code = gerarHash(urlOriginal);

      const checkQuery = "SELECT * FROM url WHERE code = $1";
      const checkResult = await pool.query(checkQuery, [code]);

      if (checkResult.rows.length > 0) {
        return res.json(checkResult.rows[0]);
      }

      const urlShortened = `http://localhost:${port}/${code}`;

      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 10);

      const queryText = `
      INSERT INTO url (url_original, code, url_shortened, created_at, expires_at)
      VALUES ($1, $2, $3, $4, $5) RETURNING *
    `;

      const queryValues = [
        urlOriginal,
        code,
        urlShortened,
        new Date(),
        expiresAt,
      ];
      const result = await pool.query(queryText, queryValues);

      const savedUrl = result.rows[0];

      return res.json(savedUrl);
    } catch (error) {
      return res.status(500).json({
        mensagem: "Erro ao encurtar URL",
      });
    }
  };

  getShortedUrl = async (req, res) => {
    try {
      const code = req.params.code;

      const queryText = `
      SELECT * FROM url WHERE code = $1
    `;

      const queryValues = [code];

      const result = await pool.query(queryText, queryValues);

      const url = result.rows[0];

      if (url) {
        if (url.expires_at && new Date(url.expires_at) < new Date()) {
          return res.status(410).json({ mensagem: "URL expirada" });
        }
        return res.redirect(url.url_original);
      } else {
        return res.status(404).json({ mensagem: "URL não encontrada" });
      }
    } catch (error) {
      return res.status(500).json({
        mensagem: "Erro ao buscar URL",
      });
    }
  };

  deleteExpiredUrls = async (req, res) => {
    try {
      const result = await pool.query(
        "DELETE FROM url WHERE expires_at IS NOT NULL AND expires_at < NOW() RETURNING *"
      );

      return res.json({
        mensagem: "URLs expiradas deletadas com sucesso",
        quantidade: result.rowCount,
      });
    } catch (error) {
      return res.status(500).json({
        mensagem: "Erro ao deletar URLs expiradas",
      });
    }
  };
}

module.exports = UrlsShortened;

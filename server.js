
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const db = new sqlite3.Database("./database.db");

app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(express.static(path.join(__dirname, "public")));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    preco REAL,
    imagem TEXT,
    ativo INTEGER DEFAULT 1
  )`);
});

app.get("/produtos", (req, res) => {
  db.all("SELECT * FROM produtos", [], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});

app.post("/produtos", (req, res) => {
  const { nome, preco, imagem } = req.body;
  db.run(
    "INSERT INTO produtos (nome, preco, imagem, ativo) VALUES (?, ?, ?, 1)",
    [nome, preco, imagem || ""],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ id: this.lastID });
    }
  );
});

app.put("/produtos/:id", (req, res) => {
  const { nome, preco, imagem, ativo } = req.body;
  db.run(
    "UPDATE produtos SET nome=?, preco=?, imagem=?, ativo=? WHERE id=?",
    [nome, preco, imagem || "", ativo, req.params.id],
    function (err) {
      if (err) return res.status(500).json(err);
      res.json({ updated: this.changes });
    }
  );
});

app.delete("/produtos/:id", (req, res) => {
  db.run("DELETE FROM produtos WHERE id=?", [req.params.id], function (err) {
    if (err) return res.status(500).json(err);
    res.json({ deleted: this.changes });
  });
});

app.listen(3000, () => console.log("Servidor rodando em http://localhost:3000"));

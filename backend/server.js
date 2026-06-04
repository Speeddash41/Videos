// backend/server.js
import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// upload de vídeo
app.post("/upload", upload.single("video"), (req, res) => {
  res.json({ file: req.file.filename });
});

// listar vídeos
app.get("/videos", (req, res) => {
  const files = fs.readdirSync("./uploads");
  res.json(files);
});

// streaming de vídeo
app.get("/video/:name", (req, res) => {
  const path = `./uploads/${req.params.name}`;
  const stat = fs.statSync(path);
  const fileSize = stat.size;
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

    const chunkSize = end - start + 1;
    const file = fs.createReadStream(path, { start, end });

    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Accept-Ranges": "bytes",
      "Content-Length": chunkSize,
      "Content-Type": "video/mp4"
    });

    file.pipe(res);
  } else {
    res.writeHead(200, {
      "Content-Length": fileSize,
      "Content-Type": "video/mp4"
    });

    fs.createReadStream(path).pipe(res);
  }
});

app.listen(3001, () => console.log("Backend rodando"));

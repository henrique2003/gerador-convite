const fs = require("fs");
const path = require("path");
const { PDFDocument, StandardFonts, rgb } = require("pdf-lib");

async function gerarPDFs() {
  const modeloPath = path.join(__dirname, "modelo.pdf");
  const nomesPath = path.join(__dirname, "nomes.txt");
  const outputDir = path.join(__dirname, "output");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  const modeloBytes = fs.readFileSync(modeloPath);
  const nomes = fs
    .readFileSync(nomesPath, "utf-8")
    .split("\n")
    .map((n) => n.trim())
    .filter((n) => n.length > 0);

  for (const nome of nomes) {
    const pdfDoc = await PDFDocument.load(modeloBytes);
    const page = pdfDoc.getPages()[0];
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    page.drawText(nome + ",", {
      x: 459.70753234551864,
      y: 2762.4503443978997,
      size: 30,
      font,
      color: rgb(0, 0, 0, 0.8),
    });

    const pdfBytes = await pdfDoc.save();

    const nomeArquivo = `convite_${nome.replace(/\s+/g, "_")}.pdf`;
    fs.writeFileSync(path.join(outputDir, nomeArquivo), pdfBytes);

    console.log(`Gerado: ${nomeArquivo}`);
  }
}

gerarPDFs();

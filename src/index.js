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
    const font = await pdfDoc.embedFont(StandardFonts.Courier);

    const texto = nome + ",";
    let fontSize = 40;

    const { width } = page.getSize();

    // Ajuste automático caso nome seja muito grande
    let textWidth = font.widthOfTextAtSize(texto, fontSize);
    const maxWidth = width * 0.8;

    while (textWidth > maxWidth) {
      fontSize -= 1;
      textWidth = font.widthOfTextAtSize(texto, fontSize);
    }

    // Centraliza horizontalmente
    const xCentralizado = (width - textWidth) / 2;
    const y = 2762.4503443978997;

    // Desenha texto
    page.drawText(texto, {
      x: xCentralizado,
      y,
      size: fontSize,
      font,
      color: rgb(0.133, 0.133, 0.133), // Equivalent to #222222 in RGB
    });

    // 🔥 Underline manual
    page.drawLine({
      start: { x: xCentralizado, y: y - 5 },
      end: { x: xCentralizado + textWidth, y: y - 5 },
      thickness: 2,
      color: rgb(0, 0, 0),
    });

    const pdfBytes = await pdfDoc.save();

    const nomeArquivo = `convite_${nome.replace(/\s+/g, "_")}.pdf`;
    fs.writeFileSync(path.join(outputDir, nomeArquivo), pdfBytes);

    console.log(`Gerado: ${nomeArquivo}`);
  }
}

gerarPDFs();

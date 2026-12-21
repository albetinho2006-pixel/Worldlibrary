// ROBÔ WORLD LIBRARY - REAL - Alberto Betinho
const fs = require('fs');
const path = require('path');

async function main() {
  const key = process.env.GEMINI_API_KEY_1;
  if (!key) { console.log("FALTA GEMINI_API_KEY_1"); return; }

  const temas = ["Como Ganhar Dinheiro Online","Como Ter Uma Vida Saudável","História de Angola","Como Aprender Inglês Rápido","Segredos do Sucesso","Como Cuidar da Tua Saúde Mental","Guia de Empreendedorismo","Como Economizar Dinheiro"];
  const tema = temas[Math.floor(Math.random() * temas.length)];
  console.log("Tema escolhido: " + tema);

  // Chama Gemini de verdade
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: `Escreve um livro completo e original, sem copyright, com 10 capítulos, sobre: ${tema}. Escreve em Português, com título, introdução e 10 capítulos detalhados.` }] }] })
  });
  const data = await res.json();
  const texto = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Erro: sem texto do Gemini - " + JSON.stringify(data).slice(0,500);
  console.log("Texto recebido: " + texto.slice(0,200));

  // Cria pasta e salva o livro
  if (!fs.existsSync('books')) fs.mkdirSync('books');
  const slug = tema.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const nome = `${Date.now()}-${slug}.md`;
  const conteudo = `# ${tema}\n\nAutor: Alberto Betinho\nSite: https://worldlibrary-nu.vercel.app\n\n${texto}\n`;
  fs.writeFileSync(path.join('books', nome), conteudo);
  console.log("LIVRO CRIADO: books/" + nome);
}
main();

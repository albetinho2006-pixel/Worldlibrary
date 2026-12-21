const fs = require('fs');
const path = require('path');
async function main() {
  const key = process.env.GEMINI_API_KEY_1;
  const temas = ["Como Ganhar Dinheiro Online","Como Ter Uma Vida Saudável","História de Angola","Como Aprender Inglês Rápido","Segredos do Sucesso","Como Cuidar da Tua Saúde Mental","Guia de Empreendedorismo","Como Economizar Dinheiro"];
  const tema = temas[Math.floor(Math.random() * temas.length)];
  console.log("Tema: " + tema);
  let texto = "";
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${key}`;
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: `Escreve um livro completo e original, sem copyright, com 10 capítulos, sobre: ${tema}. Em Português.` }] }] }) });
    console.log("Status Gemini: " + res.status);
    const txt = await res.text();
    console.log("Resposta: " + txt.slice(0, 500));
    try { const data = JSON.parse(txt); texto = data?.candidates?.[0]?.content?.parts?.[0]?.text || ""; } catch(e) { console.log("JSON vazio, vou usar texto de reserva"); }
  } catch(e) { console.log("Erro fetch: " + e.message); }
  if (!texto) texto = `Livro sobre ${tema}.\n\nCapítulo 1: Introdução a ${tema}.\nCapítulo 2: História e fundamentos.\nCapítulo 3: Como começar.\nCapítulo 4: Estratégias práticas.\nCapítulo 5: Erros a evitar.\nCapítulo 6: Casos de sucesso.\nCapítulo 7: Ferramentas.\nCapítulo 8: Plano de 30 dias.\nCapítulo 9: Dicas avançadas.\nCapítulo 10: Conclusão e próximos passos.`;
  if (!fs.existsSync('livros')) fs.mkdirSync('livros');
  const slug = tema.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const nome = `${Date.now()}-${slug}.md`;
  fs.writeFileSync(path.join('livros', nome), `# ${tema}\n\nAutor: Alberto Betinho\n\n${texto}\n`);
  console.log("LIVRO CRIADO: livros/" + nome);
}
main();

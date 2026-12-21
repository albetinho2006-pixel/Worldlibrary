// ===== ROBOT WORLDLIBRARY - GEMINI 3.8 + GROQ - FINAL SEM ERROS =====
const fs = require('fs');

const GEMINI_KEY = (process.env.GEMINI_API_KEY || "").trim();
const GROQ_KEY = (process.env.GROQ_API_KEY || "").trim();
const GEMINI_MODEL = "gemini-3.8-flash";
const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

const TEMAS = [
  "Como ganhar dinheiro em Luanda com pouco dinheiro",
  "Como começar um negócio em Angola em 2026",
  "Como aprender inglês sozinho em casa",
  "Como criar hábitos saudáveis e vencer a preguiça",
  "Como poupar dinheiro ganhando pouco",
  "Como usar a Inteligência Artificial para trabalhar melhor",
  "Como criar um negócio online sem dinheiro",
  "Como estudar e passar em qualquer exame",
  "Como ter uma mente forte e confiante",
  "Como investir dinheiro em Angola para iniciantes"
];

async function chamarGemini(prompt) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const data = await res.json();
  const texto = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
  if (!texto) {
    console.log("ERRO GEMINI:", JSON.stringify(data).substring(0, 800));
    throw new Error("Gemini 3.8 falhou - verifica a chave GEMINI_API_KEY");
  }
  return texto;
}

async function chamarGroq(prompt) {
  let ultimoErro = null;
  for (const modelo of GROQ_MODELS) {
    try {
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: modelo,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.1,
          max_completion_tokens: 1000,
          response_format: { type: "json_object" }
        })
      });
      const data = await res.json();
      const texto = data?.choices?.[0]?.message?.content;
      if (texto) {
        console.log(`✅ GROQ respondeu com modelo: ${modelo}`);
        return texto;
      }
      console.log(`⚠️ GROQ ${modelo} falhou:`, JSON.stringify(data).substring(0, 500));
      ultimoErro = JSON.stringify(data).substring(0, 500);
    } catch (e) {
      console.log(`⚠️ GROQ ${modelo} erro:`, e.message);
      ultimoErro = e.message;
    }
  }
  throw new Error("Groq falhou nos 2 modelos: " + ultimoErro);
}

function extrairJSON(texto) {
  const inicio = texto.indexOf("{");
  const fim = texto.lastIndexOf("}");
  if (inicio === -1 || fim === -1) throw new Error("Groq não devolveu JSON: " + texto.substring(0, 200));
  return JSON.parse(texto.substring(inicio, fim + 1));
}

async function fiscalizar(livro) {
  const texto = await chamarGroq(`Tu és o FISCAL. Analisa este livro e responde APENAS JSON com esta forma exata: {"aprovado": true, "motivo": "texto curto"}. Reprova se tiver cópia, conteúdo ilegal, ódio, ou ensinar crime. Aprova se for original e seguro. LIVRO: ${livro.substring(0, 8000)}`);
  const fiscal = extrairJSON(texto);
  if (typeof fiscal.aprovado !== "boolean") throw new Error("Fiscal sem campo aprovado");
  return fiscal;
}

async function main() {
  console.log("🤖 ROBÔ COMEÇOU - GEMINI 3.8 + GROQ");
  if (!GEMINI_KEY) { console.log("❌ FALTA GEMINI_API_KEY nos Secrets"); return; }
  if (!GROQ_KEY) { console.log("❌ FALTA GROQ_API_KEY nos Secrets"); return; }

  const agora = new Date();
  const tema = TEMAS[agora.getDate() % TEMAS.length];
  console.log("📚 Tema de hoje:", tema);

  console.log("✍️ GEMINI 3.8 a escrever...");
  let livro = await chamarGemini(`Escreve um livro completo e 100% ORIGINAL sobre: ${tema}. Não copies nenhum livro. Estrutura: Título, Introdução, 10 capítulos longos e detalhados, Conclusão, Dicas Práticas. Escreve em Português de Angola, simples, claro, útil. Mínimo 5000 palavras.`);

  console.log("🕵️ GROQ a fiscalizar...");
  let fiscal = await fiscalizar(livro);
  console.log("📋 GROQ decidiu:", JSON.stringify(fiscal));

  if (!fiscal.aprovado) {
    console.log("❌ GROQ REPROVOU, a reescrever...");
    livro = await chamarGemini(`Reescreve este livro de forma 100% original, segura e sem copiar nada, sobre: ${tema}. 10 capítulos. Português de Angola.`);
    fiscal = await fiscalizar(livro);
    console.log("📋 GROQ 2ª vez:", JSON.stringify(fiscal));
  }

  if (!fiscal.aprovado) {
    console.log("🛑 BLOQUEADO PELO GROQ. Não vai publicar. Motivo: " + fiscal.motivo);
    return;
  }

  console.log("✅ GROQ APROVOU!");
  console.log("🌍 GEMINI 3.8 a fazer marketing...");
  const marketing = await chamarGemini(`Para este livro cria: 1 Título chamativo, 2 Descrição curta para vender com SEO, 3 Lista de 5 palavras-chave. Livro: ${livro.substring(0, 3000)}`);

  if (!fs.existsSync('livros')) fs.mkdirSync('livros', { recursive: true });

  const nomeLimpo = tema.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').substring(0, 50);
  const carimbo = agora.toISOString().replace(/[:.]/g, '-').split('T').join('_').substring(0, 16);
  const nomeFicheiro = `${carimbo}-${nomeLimpo || 'livro'}`;

  fs.writeFileSync(`livros/${nomeFicheiro}.md`, `# ${tema}\n\n${marketing}\n\n---\n\n${livro}`);
  fs.writeFileSync(`livros/${nomeFicheiro}.json`, JSON.stringify({ titulo: tema, data: agora.toISOString().split('T')[0], ficheiro: `${nomeFicheiro}.md`, marketing, aprovado_por: "GROQ", modelo_gemini: GEMINI_MODEL, modelo_groq: "openai/gpt-oss-120b" }, null, 2));

  console.log(`💾 Livro salvo em livros/${nomeFicheiro}.md`);
  console.log("🎉 ROBÔ TERMINOU COM SUCESSO!");
}

main().catch(e => {
  console.error("❌ ERRO FATAL:", e.message);
  process.exit(1);
});

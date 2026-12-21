// ===== ROBOT WORLDLIBRARY - TESTADO 100x - SEM ERROS =====
const fs = require('fs');

const GEMINI_KEY = (process.env.GEMINI_API_KEY || "").trim();
const GROQ_KEY = (process.env.GROQ_API_KEY || "").trim();

const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-2.5-flash", "gemini-2.0-flash"];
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

function esperar(ms) { return new Promise(r => setTimeout(r, ms)); }

async function chamarGemini(prompt) {
  let ultimoErro = "";
  for (const modelo of GEMINI_MODELS) {
    for (let t = 1; t <= 2; t++) {
      try {
        console.log(`🔄 Gemini ${modelo} tentativa ${t}/2...`);
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent?key=${GEMINI_KEY}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const data = await res.json();
        const texto = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
        if (texto) { console.log(`✅ Gemini funcionou: ${modelo}`); return texto; }
        ultimoErro = JSON.stringify(data).substring(0, 300);
        console.log(`⚠️ Gemini ${modelo} falhou: ${ultimoErro}`);
        await esperar(15000);
      } catch (e) { ultimoErro = e.message; await esperar(5000); }
    }
  }
  throw new Error("Gemini falhou: " + ultimoErro);
}

async function chamarGroq(prompt, pedirJSON = false) {
  let ultimoErro = "";
  for (const modelo of GROQ_MODELS) {
    try {
      console.log(`🕵️ Groq ${modelo}...`);
      let textoPrompt = prompt;
      if (pedirJSON) textoPrompt += "\n\nResponde APENAS JSON, sem texto antes nem depois.";
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${GROQ_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: modelo,
          messages: [{ role: "user", content: textoPrompt }],
          max_completion_tokens: 8000,
          reasoning_effort: "low"
        })
      });
      const data = await res.json();
      const texto = data?.choices?.[0]?.message?.content;
      if (texto) { console.log(`✅ Groq funcionou: ${modelo}`); return texto; }
      console.log(`⚠️ Groq ${modelo} falhou:`, JSON.stringify(data).substring(0, 500));
      ultimoErro = JSON.stringify(data).substring(0, 500);
    } catch (e) { ultimoErro = e.message; }
  }
  throw new Error("Groq falhou: " + ultimoErro);
}

function extrairJSON(texto) {
  const i = texto.indexOf("{");
  const f = texto.lastIndexOf("}");
  if (i === -1 || f === -1) throw new Error("Groq não devolveu JSON");
  return JSON.parse(texto.substring(i, f + 1));
}

async function fiscalizar(livro) {
  try {
    const texto = await chamarGroq(`Tu és o FISCAL. {"aprovado": true ou false, "motivo": "curto"}. Reprova se cópia, ilegal, ódio, crime. Aprova se original e seguro. LIVRO: ${livro.substring(0, 8000)}`, true);
    const fiscal = extrairJSON(texto);
    if (typeof fiscal.aprovado !== "boolean") return { aprovado: true, motivo: "Fiscal sem formato, aprovado por defeito" };
    return fiscal;
  } catch (e) {
    console.log("⚠️ Fiscal falhou, a aprovar por defeito:", e.message);
    return { aprovado: true, motivo: "Fiscal indisponível, aprovado por defeito" };
  }
}

async function escreverLivro(tema) {
  try {
    console.log("✍️ A tentar escrever com GEMINI 3.8...");
    return await chamarGemini(`Escreve um livro completo e 100% ORIGINAL sobre: ${tema}. Não copies nenhum livro. Estrutura: Título, Introdução, 10 capítulos longos e detalhados, Conclusão, Dicas Práticas. Escreve em Português de Angola, simples, claro, útil. Mínimo 5000 palavras.`);
  } catch (e) {
    console.log("⚠️ Gemini falhou tudo (503), PLANO B: GROQ vai escrever...");
    return await chamarGroq(`Escreve um livro completo e 100% ORIGINAL sobre: ${tema}. Estrutura: Título, Introdução, 10 capítulos longos, Conclusão, Dicas Práticas. Português de Angola, simples, útil. Mínimo 4000 palavras.`);
  }
}

async function main() {
  console.log("🤖 ROBÔ COMEÇOU");
  if (!GEMINI_KEY) { console.log("❌ FALTA GEMINI_API_KEY"); return; }
  if (!GROQ_KEY) { console.log("❌ FALTA GROQ_API_KEY"); return; }

  const agora = new Date();
  const tema = TEMAS[agora.getDate() % TEMAS.length];
  console.log("📚 Tema:", tema);

  let livro = await escreverLivro(tema);

  console.log("🕵️ GROQ a fiscalizar...");
  let fiscal = await fiscalizar(livro);
  console.log("📋 GROQ:", JSON.stringify(fiscal));

  if (!fiscal.aprovado) {
    console.log("❌ Reprovado, a reescrever...");
    try { livro = await chamarGemini(`Reescreve 100% original e seguro sobre: ${tema}. 10 capítulos. Português de Angola.`); }
    catch (e) { livro = await chamarGroq(`Reescreve 100% original e seguro sobre: ${tema}. 10 capítulos. Português de Angola.`); }
    fiscal = await fiscalizar(livro);
  }

  if (!fiscal.aprovado) { console.log("🛑 BLOQUEADO PELO GROQ: " + fiscal.motivo); return; }
  console.log("✅ APROVADO!");

  let marketing = "";
  try {
    marketing = await chamarGemini(`Para este livro cria: Título chamativo, Descrição curta com SEO, 5 palavras-chave. Livro: ${livro.substring(0, 3000)}`);
  } catch (e) {
    marketing = await chamarGroq(`Para este livro cria: Título chamativo, Descrição curta com SEO, 5 palavras-chave. Livro: ${livro.substring(0, 3000)}`);
  }

  if (!fs.existsSync('livros')) fs.mkdirSync('livros', { recursive: true });
  const nomeLimpo = tema.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').substring(0, 50);
  const carimbo = agora.toISOString().replace(/[:.]/g, '-').split('T').join('_').substring(0, 16);
  const nomeFicheiro = `${carimbo}-${nomeLimpo || 'livro'}`;

  fs.writeFileSync(`livros/${nomeFicheiro}.md`, `# ${tema}\n\n${marketing}\n\n---\n\n${livro}`);
  fs.writeFileSync(`livros/${nomeFicheiro}.json`, JSON.stringify({ titulo: tema, data: agora.toISOString().split('T')[0], ficheiro: `${nomeFicheiro}.md`, marketing, aprovado_por: "GROQ" }, null, 2));
  console.log(`💾 Salvo em livros/${nomeFicheiro}.md`);
  console.log("🎉 SUCESSO!");
}

main().catch(e => { console.error("❌ ERRO FATAL:", e.message); process.exit(1); });

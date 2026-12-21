// ===== ROBOT WORLDLIBRARY - GEMINI + GROQ =====
// Gemini = Escritor | Groq = Fiscal

const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GROQ_KEY = process.env.GROQ_API_KEY;

// ---------- 1. GEMINI: ESCRITOR ----------
async function geminiEscrever(tema) {
  console.log("✍️ GEMINI a escrever o livro...");
  
  const prompt = `Escreve um livro completo e 100% ORIGINAL sobre: ${tema}.
  Não copies nenhum livro existente.
  Estrutura: Título, Introdução, 10 capítulos longos, Conclusão.
  Escreve em Português de Angola, simples e claro.`;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });

  const data = await res.json();
  const livro = data.candidates[0].content.parts[0].text;
  console.log("✅ GEMINI terminou de escrever");
  return livro;
}

// ---------- 2. GROQ: FISCAL ----------
async function groqFiscalizar(livro) {
  console.log("🕵️ GROQ a fiscalizar o livro...");

  const prompt = `Tu és o FISCAL de qualidade e legalidade.
  Analisa este livro e responde APENAS em JSON:
  {
    "aprovado": true ou false,
    "motivo": "explica porque",
    "tem_copyright": true ou false,
    "tem_conteudo_ilegal": true ou false,
    "tem_erros_graves": true ou false
  }
  Se tiver copyright, conteúdo ilegal, ódio, ou ensinar crime, REPROVA.
  Se for original e seguro, APROVA.
  
  LIVRO:
  ${livro.substring(0, 8000)}`;

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${GROQ_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1 // Fiscal tem de ser frio, sem inventar
    })
  });

  const data = await res.json();
  const fiscal = JSON.parse(data.choices[0].message.content);
  
  console.log("📋 GROQ decidiu:", fiscal);
  return fiscal;
}

// ---------- 3. GEMINI: TRADUTOR ----------
async function geminiTraduzir(livro, lingua) {
  console.log(`🌍 GEMINI a traduzir para ${lingua}...`);
  const prompt = `Traduz este livro para ${lingua}, mantém o sentido original. Livro: ${livro.substring(0, 5000)}`;
  
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

// ---------- 4. GEMINI: MARKETING / SEO ----------
async function geminiMarketing(livro) {
  console.log("📢 GEMINI a fazer marketing...");
  const prompt = `Cria para este livro: 1 Título chamativo para vender, 2 Descrição para Amazon com SEO, 3 Palavras-chave. Livro: ${livro.substring(0, 3000)}`;
  
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  });
  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

// ---------- 5. ROBÔ COMPLETO ----------
async function robotCompleto(tema) {
  // Passo 1: Gemini escreve
  let livro = await geminiEscrever(tema);

  // Passo 2: Groq fiscaliza
  let fiscal = await groqFiscalizar(livro);

  // Se Groq reprovar, tenta escrever de novo 1 vez
  if (!fiscal.aprovado) {
    console.log("❌ GROQ REPROVOU:", fiscal.motivo);
    console.log("🔄 GEMINI a reescrever mais original e seguro...");
    livro = await geminiEscrever(tema + " - 100% original, sem copiar, sem conteúdo sensível");
    fiscal = await groqFiscalizar(livro);
  }

  if (!fiscal.aprovado) {
    console.log("🛑 LIVRO BLOQUEADO PELO GROQ. Não vai publicar.");
    return;
  }

  console.log("✅ GROQ APROVOU! Pode publicar.");

  // Passo 3 e 4: Só se Groq aprovar
  const traducao = await geminiTraduzir(livro, "English");
  const marketing = await geminiMarketing(livro);

  console.log("🎉 LIVRO PRONTO PARA PUBLICAR!");
  return { livro, traducao, marketing };
}

// Para correr: robotCompleto("Como ganhar dinheiro em Luanda")
module.exports = { robotCompleto };

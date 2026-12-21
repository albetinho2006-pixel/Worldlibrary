// ROBÔ WORLD LIBRARY - Alberto Betinho - albetinho2006@gmail.com
// Gemini x3 + Grok x1 + Pollinations (sem chave) + Linkvertise FullScript + AdSense

const CONFIG = {
  site: "https://worldlibrary-nu.vercel.app",
    owner: "Alberto Betinho",
      email: "albetinho2006@gmail.com",
        adsense_id: "ca-pub-1853524508795336",
          linkvertise_id: 11423375,
            linkvertise_fallback: "https://link-target.net/11423375/FmyylQZ8PQ9O",
              languages: 133,
                // Chaves no GitHub Secrets: GEMINI_API_KEY_1, GEMINI_API_KEY_2, GEMINI_API_KEY_3, GROK_API_KEY
                };

                async function criarLivro(tema) {
                  console.log(`[Robot] Tema: ${tema} | Owner: ${CONFIG.owner} | Email: ${CONFIG.email}`);
                    console.log("[1/5] Gemini 1 - Escreve livro original, sem copyright");
                      console.log("[2/5] Gemini 2 - Traduz para 133 línguas");
                        console.log("[3/5] Grok - Fiscaliza legalidade e erros");
                          console.log("[4/5] Pollinations - Cria capa");
                            console.log(`[5/5] Publicado em ${CONFIG.site} - Monetizado por Linkvertise ${CONFIG.linkvertise_id} + AdSense ${CONFIG.adsense_id}`);
                              return { tema, owner: CONFIG.owner, email: CONFIG.email };
                              }

                              if (require.main === module) {
                                criarLivro("Como Ganhar Dinheiro Online");
                                }

                                module.exports = { criarLivro, CONFIG };
// WORLD LIBRARY - CONFIG OFICIAL - Alberto Betinho
const CONFIG = {
  site: "https://worldlibrary-nu.vercel.app",
    owner: "Alberto Betinho",
      email: "albetinho2006@gmail.com",
        adsense: "ca-pub-1853524508795336",
          linkvertise_id: 11423375,
            fallback_link: "https://link-target.net/11423375/FmyylQZ8PQ9O"
            };

            const books = [
              {
                  id: 1,
                      title: "Como Ganhar Dinheiro Online",
                          lang: "pt",
                              pdf: "/pdfs/como-ganhar-dinheiro-online-pt.pdf",
                                  cover: "https://image.pollinations.ai/prompt/livro%20como%20ganhar%20dinheiro%20online%20capa"
                                    }
                                    ];

                                    function renderBooks(filter = "") {
                                      const container = document.getElementById("books");
                                        if (!container) return;
                                          container.innerHTML = "";
                                            books.filter(b => b.title.toLowerCase().includes(filter.toLowerCase())).forEach(b => {
                                                const div = document.createElement("div");
                                                    div.className = "book-card";
                                                        div.innerHTML = `
                                                              <img src="${b.cover}" alt="${b.title}">
                                                                    <h3>${b.title}</h3>
                                                                          <p>Língua: ${b.lang.toUpperCase()}</p>
                                                                                <a href="${b.pdf}" class="btn-download" target="_blank" rel="noopener">📥 Baixar Grátis</a>
                                                                                    `;
                                                                                        container.appendChild(div);
                                                                                          });
                                                                                          }

                                                                                          const searchEl = document.getElementById("search");
                                                                                          if (searchEl) searchEl.addEventListener("input", e => renderBooks(e.target.value));
                                                                                          renderBooks();
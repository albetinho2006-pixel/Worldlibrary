/* WorldLibrary: catálogo integrado - V2 com página do livro + Exe.io */
const BOOKS_URL = "./books.json";
let allBooks = [];
let activeCategory = "all";

const $ = (selector) => document.querySelector(selector);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function bookCard(book) {
  const id = String(book.id).padStart(3, "0");
  return `
    <article class="card">
      <a href="livro.html?id=${book.id}" style="text-decoration:none;color:inherit">
        <div class="cover"><span>${escapeHTML(book.category)}</span></div>
        <h3>${escapeHTML(book.title)}</h3>
        <p>Livro ${id} · Português · Grátis</p>
      </a>
      <p><a class="button download" href="livro.html?id=${book.id}">📥 Ler + Baixar PDF</a></p>
    </article>`;
}

function visibleBooks() {
  const query = ($("#search")?.value || "").trim().toLocaleLowerCase("pt");
  return allBooks.filter((book) => {
    const matchesQuery = `${book.title} ${book.category}`.toLocaleLowerCase("pt").includes(query);
    const matchesCategory = activeCategory === "all" || book.category === activeCategory;
    return matchesQuery && matchesCategory;
  });
}

function renderBooks() {
  const grid = $("#grid");
  const trending = $("#trending");
  const empty = $("#empty");
  if (!grid) return;
  const filtered = visibleBooks();
  grid.innerHTML = filtered.map(bookCard).join("");
  if (trending) trending.innerHTML = allBooks.slice(0, 4).map(bookCard).join("");
  if (empty) empty.hidden = filtered.length !== 0;
}

async function initWorldLibrary() {
  const grid = $("#grid");
  if (!grid) return;
  try {
    const response = await fetch(BOOKS_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`books.json: HTTP ${response.status}`);
    allBooks = await response.json();
    renderBooks();
  } catch (error) {
    console.error("Não foi possível carregar o catálogo:", error);
    grid.innerHTML = "<p>Não foi possível carregar os livros. Tenta atualizar a página.</p>";
  }
}

$("#search")?.addEventListener("input", renderBooks);
document.querySelectorAll(".filters button").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.cat || "all";
    document.querySelectorAll(".filters button").forEach((item) => item.classList.toggle("active", item === button));
    renderBooks();
  });
});

$("#themeBtn")?.addEventListener("click", () => document.body.classList.toggle("dark"));
$("#lang")?.addEventListener("change", (event) => {
  if (event.target.value !== "pt") {
    event.target.value = "pt";
    alert("O catálogo disponível neste momento está em português.");
  }
});

initWorldLibrary();

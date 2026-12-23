/* WorldLibrary: catálogo integrado */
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
  return `
    <article class="card">
      <div class="cover"><span>${escapeHTML(book.category)}</span></div>
      <h3>${escapeHTML(book.title)}</h3>
      <p>Livro ${String(book.id).padStart(3, "0")} · Português</p>
      <p><a class="button primary" href="${encodeURI(book.pdf)}" target="_blank" rel="noopener">Abrir PDF</a></p>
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

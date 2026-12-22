# WorldLibrary V3 — publicação automática no Vercel

## Arquitetura
- **GitHub** guarda o código e executa o robô através do GitHub Actions.
- **Vercel** aloja o site público. Depois de cada push, o workflow chama automaticamente o Deploy Hook do Vercel para publicar a branch de produção.
- O robô corre diariamente às **08:00 UTC**, escolhe um tema, gera, fiscaliza, valida e publica um livro. Se falhar duas gerações ou a fiscalização, não publica conteúdo incompleto e termina com erro para o próximo ciclo diário.

## Os únicos passos iniciais (uma vez)

1. **GitHub Actions Secrets:** adicionar `GEMINI_API_KEY`, `GROQ_API_KEY` e `SITE_URL`. `SITE_URL` pode começar como `https://worldlibrary.vercel.app`; o robô usa-o durante a geração.
2. **Linkvertise:** adicionar o URL HTTPS oficial da tua conta como secret `LINKVERTISE_EMBED`. Não é preciso editar `book.js` nem colar código no HTML.
3. **Vercel + GitHub:** ligar o repositório ao projeto Vercel, definir a branch de produção, configurar `SITE_URL` nas variáveis de ambiente do Vercel e criar um Deploy Hook para essa branch. Guardar o URL do hook no GitHub Actions como secret `VERCEL_DEPLOY_HOOK_URL`. O workflow faz push com `GITHUB_TOKEN` e chama o hook automaticamente. O `build.js` usa o `SITE_URL` do Vercel para corrigir canonical, sitemap e robots em cada deploy.

Depois destes passos únicos, não há tarefas diárias manuais.

## Automação diária
- Cron GitHub Actions: `0 8 * * *` (UTC).
- Fontes: Google Trends RSS, Bing, Wikipedia Most Read, Reddit e temas evergreen de reserva.
- Geração: Gemini com fallback Groq.
- Auditoria editorial/segurança: Groq. Se o auditor não responder ou devolver JSON inválido, a publicação é bloqueada.
- Validação: Quick Answer 30–100 palavras; corpo 8.000–10.000 palavras; 20 secções; 5 FAQs; categoria permitida; tema/conteúdo passam o filtro local; auditor aprova.
- Duas tentativas de geração. Se ambas falharem, não cria nem publica o novo livro; o workflow regista o erro e o cron volta a tentar no dia seguinte.
- Saídas: `books/slug.md`, `books/slug.json`, `books/slug.html`, `books.json`, `sitemap.xml`, `robots.txt` e `linkvertise-config.js`.
- O workflow faz commit e push e chama o Deploy Hook do Vercel. O hook é acionado automaticamente após cada publicação válida.

## Vercel e SEO
`vercel.json` executa `npm run build`, inclui rewrite de compatibilidade `/book/slug` e headers de segurança/cache. O `build.js` aplica o domínio configurado no Vercel aos metadados, sitemap e robots. O robô escreve canonical, Open Graph, Twitter Cards e JSON-LD únicos em cada livro. Também atualiza `robots.txt` e o sitemap com `SITE_URL`.

## PDF e Linkvertise
O leitor gera PDF no browser com 20 páginas: capa/Quick Answer, 18 páginas de conteúdo e página final de notas. A paginação verifica overflow e interrompe o download se o conteúdo não couber, em vez de cortar texto silenciosamente. O modal aguarda 15 segundos com base em `Date.now()` e desbloqueia mesmo se o anúncio não carregar. O temporizador não comprova uma impressão publicitária; respeita as regras e os formatos oficiais da Linkvertise.

## Limites honestos
A automação depende da disponibilidade das APIs Gemini/Groq e das fontes externas, dos limites de utilização, do acesso de escrita do token e da integração GitHub-Vercel. Um cron do GitHub Actions não é garantia matemática de execução exata ao minuto. O Google decide autonomamente quando e como indexa páginas; sitemap e metadados não garantem indexação nem ranking. O conteúdo de saúde, finanças e direito é educativo e precisa de revisão humana antes de ser tratado como aconselhamento individual.

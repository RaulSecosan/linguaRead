# LinguaRead

Aplicație web responsive pentru învățarea limbii engleze prin citirea cărților digitale (PDF, EPUB, TXT).

## Funcționalități

- **Bibliotecă digitală** — încărcare PDF, EPUB, TXT + copertă opțională
- **Reader inteligent** — Light/Dark, font, mărime text, lățime pagină, bookmark, progres automat
- **Selectare cuvânt** — traducere contextuală AI, pronunție audio, salvare vocabular
- **Highlight automat** — toate aparițiile cuvintelor salvate sunt evidențiate
- **Vocabular** — căutare, organizare pe carte, export CSV
- **Learning Mode** — flashcards în grupuri de 20
- **Rezumat capitol** — AI generează rezumat și idei principale
- **Difficulty Analyzer** — nivel CEFR (A1–C1), timp citire, cuvinte dificile
- **AI Reading Coach** — recomandări personalizate
- **Statistici** — dashboard cu progres citire și vocabular

## Motoare AI

| Motor | Descriere |
|-------|-----------|
| **GPT (OpenAI)** | Default — necesită `OPENAI_API_KEY` |
| **Mistral 7B (Ollama)** | Local — rulează `ollama run mistral:7b` |

## Stack

```
linguaRead/
├── frontend/     React + Vite + TypeScript + Tailwind CSS
└── backend/      Node.js + Express + SQLite
```

## Instalare

```bash
# Instalare dependențe
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cp .env.example .env && cd ..

# Configurare API OpenAI (opțional)
# Editează backend/.env și adaugă OPENAI_API_KEY
```

## Rulare

```bash
# Din rădăcina proiectului — pornește frontend (5173) + backend (3001)
npm run dev
```

Sau separat:

```bash
cd backend && npm run dev   # http://localhost:3001
cd frontend && npm run dev  # http://localhost:5173
```

Deschide **http://localhost:5173** în browser.

## API Endpoints

| Metodă | Endpoint | Descriere |
|--------|----------|-----------|
| GET | `/api/books` | Lista cărți |
| POST | `/api/books/upload` | Încărcare carte |
| GET | `/api/books/:id/text` | Text extras |
| PUT | `/api/books/:id/progress` | Salvare progres |
| POST | `/api/ai/translate` | Traducere contextuală |
| POST | `/api/ai/summarize` | Rezumat capitol |
| POST | `/api/ai/coach` | Reading Coach |
| GET | `/api/vocabulary` | Vocabular |
| GET | `/api/vocabulary/export/csv` | Export CSV |
| GET | `/api/learning/flashcards` | Flashcards |
| GET | `/api/stats` | Statistici |

## Variabile de mediu (backend/.env)

```
PORT=3001
OPENAI_API_KEY=sk-...
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=mistral:7b
DEFAULT_AI_PROVIDER=openai
```

## Licență

MIT

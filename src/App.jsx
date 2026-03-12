import { useState, useRef, useCallback, useEffect } from "react";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500&family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0f1117;
    --surface: #1a1d27;
    --card: #222638;
    --border: #2e3347;
    --accent: #7c6ff7;
    --accent2: #f7a356;
    --green: #56c596;
    --red: #f76f6f;
    --text: #e8eaf0;
    --muted: #7b82a0;
    --gold: #f7c56f;
    --shadow: rgba(0,0,0,0.4);
  }
  body { background: var(--bg); color: var(--text); font-family: 'Inter', sans-serif; }
  .app { min-height: 100vh; max-width: 920px; margin: 0 auto; padding: 0 16px 80px; }

  .header { padding: 28px 0 20px; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; border-bottom: 1px solid var(--border); margin-bottom: 24px; }
  .header h1 { font-family: 'Lora', serif; font-size: clamp(24px,5vw,36px); background: linear-gradient(135deg, var(--accent), var(--accent2)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  .header .sub { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: var(--muted); letter-spacing: 2px; text-transform: uppercase; }
  .chip { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 5px 14px; font-size: 12px; font-family: 'JetBrains Mono', monospace; color: var(--muted); margin-left: auto; }

  .nav { display: flex; gap: 3px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 4px; margin-bottom: 24px; overflow-x: auto; }
  .nav button { flex: 1; min-width: 72px; padding: 9px 6px; border: none; border-radius: 10px; background: transparent; cursor: pointer; font-size: 12px; font-weight: 600; font-family: 'Inter', sans-serif; color: var(--muted); transition: all 0.2s; white-space: nowrap; }
  .nav button.active { background: var(--accent); color: #fff; box-shadow: 0 2px 12px rgba(124,111,247,0.4); }
  .nav button:hover:not(.active) { color: var(--text); background: var(--card); }

  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 22px; margin-bottom: 16px; }
  .panel-title { font-family: 'Lora', serif; font-size: 18px; margin-bottom: 16px; display: flex; align-items: center; gap: 10px; color: var(--text); }

  .upload-zone { border: 2px dashed var(--border); border-radius: 14px; padding: 36px 20px; text-align: center; cursor: pointer; transition: all 0.2s; background: rgba(124,111,247,0.03); position: relative; }
  .upload-zone:hover, .upload-zone.drag { border-color: var(--accent); background: rgba(124,111,247,0.08); }
  .upload-zone input { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
  .upload-zone p { color: var(--muted); font-size: 13px; line-height: 1.7; }
  .upload-zone strong { color: var(--text); }
  .img-preview { margin-top: 14px; border-radius: 10px; overflow: hidden; border: 1px solid var(--border); max-height: 260px; display: flex; align-items: center; justify-content: center; }
  .img-preview img { max-width: 100%; max-height: 260px; object-fit: contain; }

  .btn { display: inline-flex; align-items: center; gap: 7px; padding: 11px 22px; border-radius: 10px; border: none; cursor: pointer; font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 700; transition: all 0.18s; }
  .btn-primary { background: var(--accent); color: #fff; }
  .btn-primary:hover { background: #6a5ee0; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(124,111,247,0.35); }
  .btn-secondary { background: var(--card); color: var(--text); border: 1px solid var(--border); }
  .btn-secondary:hover { border-color: var(--accent); color: var(--accent); }
  .btn-green { background: var(--green); color: #0f1117; }
  .btn-red { background: var(--red); color: #fff; }
  .btn-sm { padding: 7px 14px; font-size: 12px; border-radius: 8px; }
  .btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none !important; }

  .input-field { width: 100%; padding: 10px 14px; background: var(--card); border: 1px solid var(--border); border-radius: 10px; font-family: 'Inter', sans-serif; font-size: 14px; color: var(--text); transition: border-color 0.2s; }
  .input-field:focus { outline: none; border-color: var(--accent); }
  .input-row { display: flex; gap: 10px; margin-bottom: 10px; flex-wrap: wrap; }
  .input-row .input-field { flex: 1; min-width: 130px; }

  @keyframes spin { to { transform: rotate(360deg); } }
  .spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.2); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; display: inline-block; }

  .ocr-words { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0; }
  .ocr-word { padding: 6px 14px; border-radius: 20px; border: 1px solid var(--border); background: var(--card); font-size: 14px; cursor: pointer; transition: all 0.15s; }
  .ocr-word.selected { background: var(--accent); border-color: var(--accent); color: #fff; }
  .ocr-word:hover:not(.selected) { border-color: var(--accent); color: var(--accent); }

  .word-list { display: flex; flex-direction: column; gap: 10px; }
  .word-item { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px 16px; transition: border-color 0.2s; }
  .word-item:hover { box-shadow: 0 2px 12px var(--shadow); }
  .word-item-top { display: flex; align-items: center; gap: 10px; }
  .word-en { font-family: 'Lora', serif; font-size: 20px; }
  .word-ru { font-size: 13px; color: var(--muted); font-style: italic; }
  .word-pos { font-size: 11px; font-family: 'JetBrains Mono', monospace; background: var(--surface); border: 1px solid var(--border); border-radius: 6px; padding: 2px 8px; color: var(--accent2); }
  .word-ipa { font-size: 12px; font-family: 'JetBrains Mono', monospace; color: var(--accent); }
  .word-example { margin-top: 10px; font-size: 13px; color: var(--muted); font-style: italic; border-left: 2px solid var(--accent); padding-left: 10px; line-height: 1.6; }
  .word-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }
  .tag { font-size: 11px; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 2px 9px; color: var(--muted); }
  .word-actions { display: flex; gap: 8px; margin-left: auto; align-items: center; }
  .icon-btn { background: none; border: none; cursor: pointer; font-size: 16px; opacity: 0.5; transition: opacity 0.15s; padding: 4px; border-radius: 6px; }
  .icon-btn:hover { opacity: 1; }
  .known-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }

  .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 12px; margin-bottom: 20px; }
  .stat-card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 18px 16px; text-align: center; }
  .stat-num { font-family: 'Lora', serif; font-size: 36px; font-weight: 600; }
  .stat-label { font-size: 12px; color: var(--muted); margin-top: 4px; }
  .stat-num.accent { color: var(--accent); }
  .stat-num.green { color: var(--green); }
  .stat-num.gold { color: var(--gold); }
  .progress-bar { width: 100%; height: 6px; background: var(--card); border-radius: 3px; overflow: hidden; margin: 8px 0; }
  .progress-fill { height: 100%; border-radius: 3px; transition: width 0.5s ease; }

  .mode-bar { display: flex; gap: 6px; margin-bottom: 18px; flex-wrap: wrap; }
  .mode-btn { padding: 8px 16px; border-radius: 20px; border: 1px solid var(--border); background: transparent; cursor: pointer; font-size: 12px; font-weight: 600; font-family: 'Inter', sans-serif; color: var(--muted); transition: all 0.15s; }
  .mode-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); box-shadow: 0 2px 10px rgba(124,111,247,0.3); }

  .train-card { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 40px 28px; text-align: center; min-height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; margin-bottom: 18px; cursor: pointer; transition: transform 0.15s, border-color 0.2s; }
  .train-card:hover { transform: translateY(-2px); }
  .train-card.revealed { border-color: var(--accent); }
  .train-word { font-family: 'Lora', serif; font-size: clamp(28px,6vw,48px); }
  .train-hint { font-size: 12px; font-family: 'JetBrains Mono', monospace; color: var(--muted); letter-spacing: 1px; }
  .train-ipa { font-size: 14px; color: var(--accent); font-family: 'JetBrains Mono', monospace; }
  .train-trans { font-size: 22px; color: var(--accent2); font-weight: 600; }
  .train-example { font-size: 13px; color: var(--muted); font-style: italic; max-width: 420px; line-height: 1.7; }
  .train-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
  .train-progress { font-size: 12px; font-family: 'JetBrains Mono', monospace; color: var(--muted); text-align: center; margin-bottom: 10px; }

  .timer-ring { position: relative; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 8px; }
  .timer-text { position: absolute; font-family: 'JetBrains Mono', monospace; font-size: 18px; font-weight: 600; }
  .timer-text.urgent { color: var(--red); }

  .quiz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 100%; max-width: 480px; }
  .quiz-opt { padding: 14px; border: 1px solid var(--border); border-radius: 12px; background: var(--card); cursor: pointer; font-size: 14px; font-weight: 500; transition: all 0.15s; text-align: center; color: var(--text); }
  .quiz-opt:hover:not(:disabled) { border-color: var(--accent); }
  .quiz-opt.correct { background: var(--green); border-color: var(--green); color: #0f1117; }
  .quiz-opt.wrong { background: var(--red); border-color: var(--red); color: #fff; }
  .quiz-opt:disabled { cursor: default; }

  .sentence-area { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 14px; min-height: 70px; font-size: 15px; line-height: 1.8; margin: 12px 0; }
  .sentence-feedback { font-size: 13px; padding: 10px 14px; border-radius: 10px; margin-top: 8px; line-height: 1.6; }
  .sentence-feedback.good { background: rgba(86,197,150,0.12); border: 1px solid var(--green); color: var(--green); }
  .sentence-feedback.bad { background: rgba(247,111,111,0.1); border: 1px solid var(--red); color: var(--red); }

  .context-sentence { font-size: 18px; line-height: 1.8; text-align: center; max-width: 480px; color: var(--text); }

  .filter-bar { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; align-items: center; }
  .search-input { flex: 1; min-width: 160px; padding: 9px 14px; background: var(--card); border: 1px solid var(--border); border-radius: 10px; font-size: 13px; color: var(--text); font-family: 'Inter', sans-serif; }
  .search-input:focus { outline: none; border-color: var(--accent); }

  .cat-chip { padding: 5px 12px; border-radius: 14px; border: 1px solid var(--border); background: transparent; cursor: pointer; font-size: 12px; font-weight: 600; color: var(--muted); transition: all 0.15s; font-family: 'Inter', sans-serif; }
  .cat-chip.active { background: var(--accent); color: #fff; border-color: var(--accent); }

  .srs-badge { font-size: 10px; font-family: 'JetBrains Mono', monospace; padding: 2px 8px; border-radius: 8px; }
  .srs-0 { background: rgba(247,111,111,0.15); color: var(--red); }
  .srs-1 { background: rgba(247,163,86,0.15); color: var(--accent2); }
  .srs-2 { background: rgba(247,197,111,0.15); color: var(--gold); }
  .srs-3 { background: rgba(86,197,150,0.15); color: var(--green); }

  .empty { text-align: center; padding: 56px 24px; color: var(--muted); }
  .empty-icon { font-size: 52px; margin-bottom: 14px; }

  @keyframes fadeUp { from { opacity:0; transform:translateX(-50%) translateY(12px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
  .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); padding: 12px 24px; border-radius: 20px; font-size: 14px; font-weight: 600; z-index: 9999; animation: fadeUp 0.3s ease; white-space: nowrap; pointer-events: none; }
  .toast.info { background: var(--accent); color: #fff; }
  .toast.success { background: var(--green); color: #0f1117; }
  .toast.error { background: var(--red); color: #fff; }
`;

async function callClaude(messages, system = "") {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system, messages }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "";
}

async function enrichWord(word) {
  const text = await callClaude(
    [{ role: "user", content: `For the English word "${word}", return ONLY valid JSON (no markdown):
{"russian":"перевод","ipa":"/trænsˈkrɪpʃən/","pos":"noun/verb/adj/etc","example":"A simple example sentence using the word.","example_ru":"Перевод примера на русский","tags":["category1","category2"]}` }],
    "You are an English dictionary API. Return only valid JSON, no markdown, no extra text."
  );
  try { return JSON.parse(text.replace(/```json|```/g, "").trim()); }
  catch { return { russian: "—", ipa: "", pos: "", example: "", example_ru: "", tags: [] }; }
}

async function extractWordsFromImage(base64, mediaType) {
  const text = await callClaude([{
    role: "user",
    content: [
      { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
      { type: "text", text: 'Extract ALL English words from this image. Return ONLY a JSON array of strings. Example: ["apple","run"]. No markdown.' }
    ]
  }]);
  try { return JSON.parse(text.replace(/```json|```/g, "").trim()); }
  catch { return []; }
}

async function checkSentence(word, sentence) {
  const text = await callClaude(
    [{ role: "user", content: `The user tried to use the word "${word}" in this sentence: "${sentence}". Is it grammatically correct and natural? Reply in JSON: {"ok":true/false,"feedback":"Brief feedback in Russian (1-2 sentences)","corrected":"corrected sentence if needed, else same"}` }],
    "You are an English teacher. Return only JSON."
  );
  try { return JSON.parse(text.replace(/```json|```/g, "").trim()); }
  catch { return { ok: false, feedback: "Не удалось проверить", corrected: sentence }; }
}

export default function App() {
  const [tab, setTab] = useState("scan");
  const [words, setWords] = useState([]);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  }, []);

  const addWords = useCallback((newWords) => {
    setWords(prev => {
      const existing = new Set(prev.map(w => w.english.toLowerCase()));
      const toAdd = newWords.filter(w => !existing.has(w.english.toLowerCase()));
      return [...prev, ...toAdd];
    });
  }, []);

  const updateWord = useCallback((id, patch) => {
    setWords(prev => prev.map(w => w.id === id ? { ...w, ...patch } : w));
  }, []);

  const deleteWord = useCallback((id) => setWords(prev => prev.filter(w => w.id !== id)), []);

  const tabs = [
    { id: "scan", icon: "📷", label: "Фото" },
    { id: "add", icon: "✏️", label: "Добавить" },
    { id: "list", icon: "📚", label: "Слова" },
    { id: "train", icon: "🎯", label: "Тренировка" },
    { id: "stats", icon: "📊", label: "Статистика" },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <header className="header">
          <h1>Словарик</h1>
          <span className="sub">English → Русский</span>
          <span className="chip">{words.length} слов · {words.filter(w => w.known).length} знаю</span>
        </header>
        <nav className="nav">
          {tabs.map(t => (
            <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </nav>
        {tab === "scan" && <ScanTab addWords={addWords} showToast={showToast} />}
        {tab === "add" && <AddTab addWords={addWords} showToast={showToast} />}
        {tab === "list" && <ListTab words={words} updateWord={updateWord} deleteWord={deleteWord} showToast={showToast} />}
        {tab === "train" && <TrainTab words={words} updateWord={updateWord} showToast={showToast} />}
        {tab === "stats" && <StatsTab words={words} />}
      </div>
      {toast && <div className={`toast ${toast.type}`}>{toast.msg}</div>}
    </>
  );
}

function ScanTab({ addWords, showToast }) {
  const [imgSrc, setImgSrc] = useState(null);
  const [base64, setBase64] = useState(null);
  const [mediaType, setMediaType] = useState(null);
  const [loading, setLoading] = useState(false);
  const [ocrWords, setOcrWords] = useState([]);
  const [selected, setSelected] = useState(new Set());
  const [enriching, setEnriching] = useState(false);
  const [drag, setDrag] = useState(false);

  const handleFile = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const d = e.target.result;
      setImgSrc(d); setBase64(d.split(",")[1]); setMediaType(file.type);
      setOcrWords([]); setSelected(new Set());
    };
    reader.readAsDataURL(file);
  };

  const scan = async () => {
    setLoading(true);
    const found = await extractWordsFromImage(base64, mediaType);
    const filtered = [...new Set(found.filter(w => w?.length > 1))];
    setOcrWords(filtered); setSelected(new Set(filtered));
    if (!filtered.length) showToast("Слова не найдены", "error");
    else showToast(`Найдено ${filtered.length} слов`, "success");
    setLoading(false);
  };

  const toggle = (w) => setSelected(prev => { const n = new Set(prev); n.has(w) ? n.delete(w) : n.add(w); return n; });

  const addSelected = async () => {
    const sel = [...selected];
    setEnriching(true);
    showToast("Перевожу и генерирую примеры…");
    const enriched = await Promise.all(sel.map(async (w) => {
      const info = await enrichWord(w);
      return { id: Date.now() + Math.random(), english: w, srsLevel: 0, known: false, reviewCount: 0, ...info };
    }));
    addWords(enriched);
    showToast(`Добавлено ${enriched.length} слов`, "success");
    setOcrWords([]); setSelected(new Set()); setImgSrc(null);
    setEnriching(false);
  };

  return (
    <div>
      <div className="panel">
        <div className="panel-title">📷 Сфотографируй тетрадь</div>
        <div className={`upload-zone ${drag ? "drag" : ""}`}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}>
          <input type="file" accept="image/*" capture="environment" onChange={e => handleFile(e.target.files[0])} />
          <div style={{ fontSize: 38, marginBottom: 10 }}>📸</div>
          <p><strong>Нажми или перетащи фото</strong><br />Поддерживаются JPG, PNG · С телефона откроется камера</p>
        </div>
        {imgSrc && <div className="img-preview"><img src={imgSrc} alt="preview" /></div>}
        {imgSrc && <div style={{ marginTop: 14 }}>
          <button className="btn btn-primary" onClick={scan} disabled={loading}>
            {loading ? <><span className="spinner" /> Распознаю…</> : "🔍 Найти слова"}
          </button>
        </div>}
      </div>
      {ocrWords.length > 0 && (
        <div className="panel">
          <div className="panel-title">✅ Выбери слова</div>
          <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 10 }}>Нажми чтобы снять/добавить выбор</p>
          <div className="ocr-words">
            {ocrWords.map(w => <span key={w} className={`ocr-word ${selected.has(w) ? "selected" : ""}`} onClick={() => toggle(w)}>{w}</span>)}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
            <button className="btn btn-primary" onClick={addSelected} disabled={enriching || !selected.size}>
              {enriching ? <><span className="spinner" /> Обогащаю данные…</> : `➕ Добавить (${selected.size})`}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelected(new Set(ocrWords))}>Все</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelected(new Set())}>Снять</button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddTab({ addWords, showToast }) {
  const [word, setWord] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);

  const lookup = async () => {
    if (!word.trim()) return;
    setLoading(true);
    const info = await enrichWord(word.trim());
    setPreview({ english: word.trim(), ...info });
    setLoading(false);
  };

  const confirm = () => {
    if (!preview) return;
    addWords([{ id: Date.now() + Math.random(), srsLevel: 0, known: false, reviewCount: 0, ...preview }]);
    showToast(`"${preview.english}" добавлено`, "success");
    setWord(""); setPreview(null);
  };

  return (
    <div className="panel">
      <div className="panel-title">✏️ Добавить слово</div>
      <div className="input-row">
        <input className="input-field" placeholder="Введи английское слово…"
          value={word} onChange={e => setWord(e.target.value)}
          onKeyDown={e => e.key === "Enter" && lookup()} autoFocus />
        <button className="btn btn-primary" onClick={lookup} disabled={loading || !word.trim()}>
          {loading ? <span className="spinner" /> : "🔍 Найти"}
        </button>
      </div>
      {preview && (
        <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 14, padding: 18, marginTop: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
            <span className="word-en">{preview.english}</span>
            {preview.ipa && <span className="word-ipa">{preview.ipa}</span>}
            {preview.pos && <span className="word-pos">{preview.pos}</span>}
          </div>
          <div style={{ fontSize: 16, color: "var(--accent2)", marginBottom: 10 }}>{preview.russian}</div>
          {preview.example && (
            <div className="word-example">
              {preview.example}<br />
              <span style={{ color: "var(--muted)", fontSize: 12 }}>{preview.example_ru}</span>
            </div>
          )}
          {preview.tags?.length > 0 && (
            <div className="word-tags" style={{ marginTop: 10 }}>
              {preview.tags.map(t => <span key={t} className="tag">{t}</span>)}
            </div>
          )}
          <div style={{ marginTop: 14 }}>
            <button className="btn btn-primary" onClick={confirm}>➕ Добавить в словарь</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ListTab({ words, updateWord, deleteWord, showToast }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("все");
  const [expanded, setExpanded] = useState(new Set());

  const allTags = ["все", ...new Set(words.flatMap(w => w.tags || []))];

  const filtered = words.filter(w => {
    const q = search.toLowerCase();
    const match = w.english.toLowerCase().includes(q) || (w.russian || "").toLowerCase().includes(q);
    const tagMatch = catFilter === "все" || (w.tags || []).includes(catFilter);
    return match && tagMatch;
  });

  const srsColors = ["#f76f6f", "#f7a356", "#f7c56f", "#56c596"];
  const srsLabels = ["Новое", "Знакомо", "Хорошо", "Отлично"];

  return (
    <div>
      <div className="filter-bar">
        <input className="search-input" placeholder="🔍 Поиск…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="filter-bar" style={{ marginBottom: 16 }}>
        {allTags.slice(0, 8).map(t => (
          <button key={t} className={`cat-chip ${catFilter === t ? "active" : ""}`} onClick={() => setCatFilter(t)}>{t}</button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="empty"><div className="empty-icon">📭</div>
          <p>{words.length === 0 ? "Пока нет слов." : "Ничего не найдено"}</p>
        </div>
      ) : (
        <div className="word-list">
          {filtered.map(w => {
            const isOpen = expanded.has(w.id);
            const lvl = Math.min(w.srsLevel || 0, 3);
            return (
              <div key={w.id} className="word-item">
                <div className="word-item-top">
                  <div className="known-dot" style={{ background: srsColors[lvl] }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                      <span className="word-en">{w.english}</span>
                      {w.ipa && <span className="word-ipa">{w.ipa}</span>}
                      {w.pos && <span className="word-pos">{w.pos}</span>}
                      <span className={`srs-badge srs-${lvl}`}>{srsLabels[lvl]}</span>
                    </div>
                    <div className="word-ru">{w.russian}</div>
                  </div>
                  <div className="word-actions">
                    <button className="icon-btn" onClick={() => setExpanded(prev => { const n = new Set(prev); n.has(w.id) ? n.delete(w.id) : n.add(w.id); return n; })}>{isOpen ? "▲" : "▼"}</button>
                    <button className="icon-btn" onClick={() => deleteWord(w.id)}>🗑</button>
                  </div>
                </div>
                {isOpen && (
                  <div style={{ marginTop: 12 }}>
                    {w.example && (
                      <div className="word-example">
                        {w.example}
                        {w.example_ru && <><br /><span style={{ fontSize: 12 }}>{w.example_ru}</span></>}
                      </div>
                    )}
                    {w.tags?.length > 0 && <div className="word-tags">{w.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>}
                    <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 8 }}>Повторений: {w.reviewCount || 0}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function StatsTab({ words }) {
  const total = words.length;
  const known = words.filter(w => (w.srsLevel || 0) >= 3).length;
  const learning = words.filter(w => (w.srsLevel || 0) > 0 && (w.srsLevel || 0) < 3).length;
  const fresh = words.filter(w => !w.srsLevel).length;
  const reviews = words.reduce((s, w) => s + (w.reviewCount || 0), 0);
  const pct = total ? Math.round(known / total * 100) : 0;
  const byTag = {};
  words.forEach(w => (w.tags || []).forEach(t => { byTag[t] = (byTag[t] || 0) + 1; }));
  const topTags = Object.entries(byTag).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-num accent">{total}</div><div className="stat-label">Всего слов</div></div>
        <div className="stat-card"><div className="stat-num green">{known}</div><div className="stat-label">Знаю отлично</div></div>
        <div className="stat-card"><div className="stat-num gold">{learning}</div><div className="stat-label">Учу сейчас</div></div>
        <div className="stat-card"><div className="stat-num" style={{ color: "var(--muted)" }}>{fresh}</div><div className="stat-label">Новые</div></div>
        <div className="stat-card"><div className="stat-num accent">{reviews}</div><div className="stat-label">Повторений</div></div>
        <div className="stat-card"><div className="stat-num gold">{pct}%</div><div className="stat-label">Прогресс</div></div>
      </div>
      <div className="panel">
        <div className="panel-title">🏆 Прогресс</div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-fill" style={{ width: `${pct}%`, background: "linear-gradient(90deg, var(--accent), var(--green))" }} />
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 14, flexWrap: "wrap" }}>
          {[["Новые", fresh, "var(--red)"], ["Учу", learning, "var(--gold)"], ["Знаю", known, "var(--green)"]].map(([label, val, color]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: color }} />
              <span style={{ fontSize: 13, color: "var(--muted)" }}>{label}: <strong style={{ color: "var(--text)" }}>{val}</strong></span>
            </div>
          ))}
        </div>
      </div>
      {topTags.length > 0 && (
        <div className="panel">
          <div className="panel-title">🏷️ Категории</div>
          {topTags.map(([tag, count]) => (
            <div key={tag} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <span style={{ width: 100, fontSize: 13, color: "var(--muted)" }}>{tag}</span>
              <div className="progress-bar" style={{ flex: 1, height: 6 }}>
                <div className="progress-fill" style={{ width: `${count / total * 100}%`, background: "var(--accent)" }} />
              </div>
              <span style={{ fontSize: 12, color: "var(--muted)", width: 24 }}>{count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TrainTab({ words, updateWord, showToast }) {
  const [mode, setMode] = useState("flashcard");
  const due = words.filter(w => !w.known || (w.srsLevel || 0) < 3);
  const modes = [
    { id: "flashcard", label: "🃏 Карточки" },
    { id: "quiz", label: "🧠 Тест" },
    { id: "typing", label: "⌨️ Напиши" },
    { id: "sentence", label: "📝 Предложение" },
    { id: "context", label: "👁 Угадай" },
    { id: "timed", label: "⏱ На время" },
  ];
  return (
    <div>
      <div className="mode-bar">
        {modes.map(m => <button key={m.id} className={`mode-btn ${mode === m.id ? "active" : ""}`} onClick={() => setMode(m.id)}>{m.label}</button>)}
      </div>
      {due.length < 2 ? (
        <div className="empty"><div className="empty-icon">{words.length === 0 ? "📚" : "🎉"}</div>
          <p>{words.length === 0 ? "Сначала добавь слова!" : "Ты знаешь все слова!"}</p></div>
      ) : mode === "flashcard" ? <Flashcard words={due} updateWord={updateWord} />
        : mode === "quiz" ? <Quiz words={due} allWords={words} updateWord={updateWord} />
        : mode === "typing" ? <Typing words={due} updateWord={updateWord} showToast={showToast} />
        : mode === "sentence" ? <SentenceBuilder words={due} updateWord={updateWord} showToast={showToast} />
        : mode === "context" ? <ContextGuess words={due} allWords={words} updateWord={updateWord} />
        : <TimedQuiz words={due} allWords={words} updateWord={updateWord} showToast={showToast} />
      }
    </div>
  );
}

function Flashcard({ words, updateWord }) {
  const [deck] = useState(() => shuffle([...words]));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  if (idx >= deck.length) return <Done />;
  const card = deck[idx];
  const next = (good) => {
    const lvl = Math.min((card.srsLevel || 0) + (good ? 1 : 0), 3);
    updateWord(card.id, { srsLevel: good ? lvl : Math.max(0, lvl - 1), reviewCount: (card.reviewCount || 0) + 1, known: lvl >= 3 });
    setIdx(i => i + 1); setFlipped(false);
  };
  return (
    <>
      <div className="train-progress">{idx + 1} / {deck.length}</div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${idx / deck.length * 100}%`, background: "var(--accent)" }} /></div>
      <div className={`train-card ${flipped ? "revealed" : ""}`} onClick={() => setFlipped(f => !f)}>
        {!flipped ? (
          <><div className="train-hint">tap to reveal</div><div className="train-word">{card.english}</div>{card.ipa && <div className="train-ipa">{card.ipa}</div>}</>
        ) : (
          <><div className="train-word">{card.english}</div><div className="train-trans">{card.russian}</div>{card.example && <div className="train-example">"{card.example}"</div>}</>
        )}
      </div>
      {flipped && (
        <div className="train-actions">
          <button className="btn btn-red" onClick={() => next(false)}>😅 Не знаю</button>
          <button className="btn btn-secondary" onClick={() => next(true)}>😊 Знакомо</button>
          <button className="btn btn-green" onClick={() => { updateWord(card.id, { srsLevel: 3, known: true, reviewCount: (card.reviewCount || 0) + 1 }); setIdx(i => i + 1); setFlipped(false); }}>✅ Знаю!</button>
        </div>
      )}
    </>
  );
}

function Quiz({ words, allWords, updateWord }) {
  const [deck] = useState(() => shuffle([...words]));
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [score, setScore] = useState(0);
  if (idx >= deck.length) return <Done score={score} total={deck.length} />;
  const card = deck[idx];
  const opts = buildOptions(card, allWords);
  const pick = (opt) => {
    if (chosen) return;
    setChosen(opt);
    const ok = opt === card.russian;
    if (ok) setScore(s => s + 1);
    updateWord(card.id, { srsLevel: Math.max(0, Math.min(3, (card.srsLevel || 0) + (ok ? 1 : -1))), reviewCount: (card.reviewCount || 0) + 1 });
    setTimeout(() => { setIdx(i => i + 1); setChosen(null); }, 1000);
  };
  return (
    <>
      <div className="train-progress">{idx + 1} / {deck.length} · Счёт: {score}</div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${idx / deck.length * 100}%`, background: "var(--accent)" }} /></div>
      <div className="train-card" style={{ cursor: "default" }}>
        <div className="train-hint">переведи слово</div>
        <div className="train-word">{card.english}</div>
        {card.ipa && <div className="train-ipa">{card.ipa}</div>}
        <div className="quiz-grid">
          {opts.map(o => <button key={o} className={`quiz-opt ${!chosen ? "" : o === card.russian ? "correct" : o === chosen ? "wrong" : ""}`} onClick={() => pick(o)} disabled={!!chosen}>{o}</button>)}
        </div>
      </div>
    </>
  );
}

function Typing({ words, updateWord, showToast }) {
  const [deck] = useState(() => shuffle([...words]));
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);
  if (idx >= deck.length) return <Done />;
  const card = deck[idx];
  const check = () => {
    const ok = input.trim().toLowerCase() === card.english.toLowerCase();
    setResult(ok ? "correct" : "wrong");
    updateWord(card.id, { srsLevel: Math.max(0, Math.min(3, (card.srsLevel || 0) + (ok ? 1 : -1))), reviewCount: (card.reviewCount || 0) + 1 });
    setTimeout(() => { setIdx(i => i + 1); setInput(""); setResult(null); }, 1300);
  };
  return (
    <>
      <div className="train-progress">{idx + 1} / {deck.length}</div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${idx / deck.length * 100}%`, background: "var(--accent)" }} /></div>
      <div className="train-card" style={{ cursor: "default" }}>
        <div className="train-hint">напиши по-английски</div>
        <div className="train-word" style={{ color: result === "correct" ? "var(--green)" : result === "wrong" ? "var(--red)" : "var(--text)" }}>{card.russian}</div>
        {result === "wrong" && <div style={{ fontSize: 14, color: "var(--red)" }}>Правильно: <strong>{card.english}</strong></div>}
        {card.example_ru && !result && <div className="train-example">"{card.example_ru}"</div>}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <input className="input-field" placeholder="Type in English…" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && check()} disabled={!!result} autoFocus />
        <button className="btn btn-primary" onClick={check} disabled={!input.trim() || !!result}>✓</button>
      </div>
    </>
  );
}

function SentenceBuilder({ words, updateWord, showToast }) {
  const [deck] = useState(() => shuffle([...words]));
  const [idx, setIdx] = useState(0);
  const [sentence, setSentence] = useState("");
  const [checking, setChecking] = useState(false);
  const [feedback, setFeedback] = useState(null);
  if (idx >= deck.length) return <Done />;
  const card = deck[idx];
  const check = async () => {
    if (!sentence.trim()) return;
    setChecking(true);
    const res = await checkSentence(card.english, sentence.trim());
    setFeedback(res);
    updateWord(card.id, { reviewCount: (card.reviewCount || 0) + 1, srsLevel: Math.min(3, (card.srsLevel || 0) + (res.ok ? 1 : 0)) });
    setChecking(false);
  };
  const next = () => { setIdx(i => i + 1); setSentence(""); setFeedback(null); };
  return (
    <>
      <div className="train-progress">{idx + 1} / {deck.length}</div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${idx / deck.length * 100}%`, background: "var(--accent)" }} /></div>
      <div className="train-card" style={{ cursor: "default", minHeight: 180 }}>
        <div className="train-hint">составь предложение с этим словом</div>
        <div className="train-word">{card.english}</div>
        <div className="train-trans">{card.russian}</div>
        {card.example && <div className="train-example">Пример: "{card.example}"</div>}
      </div>
      <textarea className="input-field" rows={3} placeholder={`Напиши предложение с "${card.english}"…`} value={sentence} onChange={e => setSentence(e.target.value)} style={{ resize: "vertical", fontFamily: "inherit" }} />
      {feedback && (
        <div className={`sentence-feedback ${feedback.ok ? "good" : "bad"}`}>
          {feedback.ok ? "✅ " : "❌ "}{feedback.feedback}
          {!feedback.ok && feedback.corrected !== sentence && <div style={{ marginTop: 6, fontStyle: "italic" }}>Лучше: {feedback.corrected}</div>}
        </div>
      )}
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        {!feedback
          ? <button className="btn btn-primary" onClick={check} disabled={checking || !sentence.trim()}>{checking ? <><span className="spinner" /> Проверяю…</> : "✓ Проверить"}</button>
          : <button className="btn btn-secondary" onClick={next}>Следующее →</button>
        }
      </div>
    </>
  );
}

function ContextGuess({ words, allWords, updateWord }) {
  const [deck] = useState(() => shuffle([...words.filter(w => w.example)]));
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  if (!deck.length) return <div className="empty"><div className="empty-icon">💡</div><p>Нет слов с примерами.</p></div>;
  if (idx >= deck.length) return <Done />;
  const card = deck[idx];
  const blanked = (card.example || "").replace(new RegExp(`\\b${card.english}\\b`, "gi"), "______");
  const opts = buildOptions(card, allWords);
  const pick = (opt) => {
    if (chosen) return;
    setChosen(opt);
    const ok = opt === card.russian;
    updateWord(card.id, { srsLevel: Math.max(0, Math.min(3, (card.srsLevel || 0) + (ok ? 1 : -1))), reviewCount: (card.reviewCount || 0) + 1 });
    setTimeout(() => { setIdx(i => i + 1); setChosen(null); }, 1100);
  };
  return (
    <>
      <div className="train-progress">{idx + 1} / {deck.length}</div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${idx / deck.length * 100}%`, background: "var(--accent)" }} /></div>
      <div className="train-card" style={{ cursor: "default" }}>
        <div className="train-hint">угадай слово по контексту</div>
        <div className="context-sentence">{blanked}</div>
        <div className="quiz-grid" style={{ marginTop: 8 }}>
          {opts.map(o => <button key={o} className={`quiz-opt ${!chosen ? "" : o === card.russian ? "correct" : o === chosen ? "wrong" : ""}`} onClick={() => pick(o)} disabled={!!chosen}>{o}</button>)}
        </div>
      </div>
    </>
  );
}

function TimedQuiz({ words, allWords, updateWord, showToast }) {
  const [deck] = useState(() => shuffle([...words]));
  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(8);
  const [expired, setExpired] = useState(false);
  const timerRef = useRef(null);
  const card = idx < deck.length ? deck[idx] : null;
  const opts = card ? buildOptions(card, allWords) : [];

  useEffect(() => {
    if (!card || chosen || expired) return;
    setTimeLeft(8);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setExpired(true);
          updateWord(card.id, { srsLevel: Math.max(0, (card.srsLevel || 0) - 1), reviewCount: (card.reviewCount || 0) + 1 });
          setTimeout(() => { setIdx(i => i + 1); setChosen(null); setExpired(false); }, 1200);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [idx]);

  if (idx >= deck.length) return <Done score={score} total={deck.length} />;

  const pick = (opt) => {
    if (chosen || expired) return;
    clearInterval(timerRef.current);
    setChosen(opt);
    const ok = opt === card.russian;
    if (ok) setScore(s => s + 1);
    updateWord(card.id, { srsLevel: Math.max(0, Math.min(3, (card.srsLevel || 0) + (ok ? 1 : -1))), reviewCount: (card.reviewCount || 0) + 1 });
    setTimeout(() => { setIdx(i => i + 1); setChosen(null); }, 900);
  };

  const radius = 22, circ = 2 * Math.PI * radius;
  const dash = (timeLeft / 8) * circ;

  return (
    <>
      <div className="train-progress">{idx + 1} / {deck.length} · Счёт: {score}</div>
      <div className="progress-bar"><div className="progress-fill" style={{ width: `${idx / deck.length * 100}%`, background: "var(--accent)" }} /></div>
      <div className="train-card" style={{ cursor: "default" }}>
        <div className="timer-ring">
          <svg width="56" height="56">
            <circle cx="28" cy="28" r={radius} fill="none" stroke="var(--border)" strokeWidth="4" />
            <circle cx="28" cy="28" r={radius} fill="none" stroke={timeLeft <= 3 ? "var(--red)" : "var(--accent)"} strokeWidth="4"
              strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 28 28)" style={{ transition: "stroke-dasharray 0.9s linear" }} />
          </svg>
          <div className={`timer-text ${timeLeft <= 3 ? "urgent" : ""}`}>{timeLeft}</div>
        </div>
        <div className="train-word">{expired ? <span style={{ color: "var(--red)" }}>Время вышло!</span> : card.english}</div>
        {expired && <div className="train-trans">{card.russian}</div>}
        {!expired && (
          <div className="quiz-grid">
            {opts.map(o => <button key={o} className={`quiz-opt ${!chosen ? "" : o === card.russian ? "correct" : o === chosen ? "wrong" : ""}`} onClick={() => pick(o)} disabled={!!chosen}>{o}</button>)}
          </div>
        )}
      </div>
    </>
  );
}

function Done({ score, total }) {
  return (
    <div className="empty">
      <div className="empty-icon">{score === total && total ? "🏆" : "✅"}</div>
      <p style={{ fontSize: 16, fontWeight: 700, color: "var(--text)" }}>{total ? `Результат: ${score}/${total}` : "Раунд завершён!"}</p>
      <p style={{ marginTop: 8 }}>{score === total && total ? "Идеально! 🎉" : "Продолжай в том же духе!"}</p>
    </div>
  );
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
}

function buildOptions(card, allWords) {
  const others = allWords.filter(w => w.id !== card.id && w.russian && w.russian !== card.russian);
  return shuffle([card.russian, ...shuffle(others).slice(0, 3).map(w => w.russian)]);
}
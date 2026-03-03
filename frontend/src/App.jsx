import { useState, useEffect, useRef } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:ital,wght@0,400;0,500;1,400&display=swap');`;

const styles = `
  ${FONTS}
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --ink: #0a0a0f; --paper: #f5f0e8; --cream: #ede8dc;
    --accent: #e8461a; --accent2: #2563f4; --muted: #8a8478;
    --border: #d4cfc3; --success: #1a8a4a; --fail: #c41c1c;
  }
  body { font-family: 'DM Mono', monospace; background: var(--paper); color: var(--ink); min-height: 100vh; }
  .app { max-width: 860px; margin: 0 auto; padding: 40px 24px 80px; }

  .header { display: flex; align-items: baseline; gap: 16px; margin-bottom: 56px; border-bottom: 3px solid var(--ink); padding-bottom: 20px; }
  .header-title { font-family: 'Syne', sans-serif; font-size: clamp(28px,5vw,48px); font-weight: 800; letter-spacing: -1.5px; line-height: 1; }
  .header-title span { color: var(--accent); }
  .header-sub { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: var(--muted); font-style: italic; }

  .setup-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  @media(max-width:600px) { .setup-grid { grid-template-columns: 1fr; } }
  .field-card { background: var(--cream); border: 2px solid var(--border); padding: 22px; transition: border-color 0.15s; }
  .field-card:hover { border-color: var(--ink); }
  .field-card.full { grid-column: 1 / -1; }
  .field-label { font-size: 10px; text-transform: uppercase; letter-spacing: 2.5px; color: var(--muted); margin-bottom: 14px; display: block; }

  .tab-row { display: flex; margin-bottom: 18px; border: 2px solid var(--border); }
  .tab-btn { flex: 1; padding: 10px; background: transparent; border: none; font-family: 'DM Mono', monospace; font-size: 12px; cursor: pointer; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; transition: all 0.15s; }
  .tab-btn + .tab-btn { border-left: 2px solid var(--border); }
  .tab-btn.active { background: var(--ink); color: var(--paper); }

  .field-input { width: 100%; background: transparent; border: none; border-bottom: 2px solid var(--border); font-family: 'DM Mono', monospace; font-size: 15px; color: var(--ink); padding: 8px 0; outline: none; transition: border-color 0.15s; }
  .field-input:focus { border-color: var(--accent); }
  .field-input::placeholder { color: var(--muted); }

  .upload-zone { border: 2px dashed var(--border); padding: 28px 20px; text-align: center; cursor: pointer; transition: all 0.15s; position: relative; }
  .upload-zone:hover, .upload-zone.drag { border-color: var(--accent2); background: rgba(37,99,244,0.04); }
  .upload-zone input[type=file] { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; height: 100%; }
  .upload-icon { font-size: 28px; margin-bottom: 8px; }
  .upload-text { font-size: 13px; color: var(--muted); line-height: 1.6; }
  .upload-text strong { color: var(--ink); display: block; font-size: 14px; margin-bottom: 4px; }

  .file-selected { display: flex; align-items: center; gap: 10px; padding: 12px 16px; background: rgba(37,99,244,0.08); border: 2px solid var(--accent2); font-size: 13px; }
  .file-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .file-clear { background: none; border: none; cursor: pointer; color: var(--fail); font-size: 16px; padding: 0 4px; }

  .slider-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
  .slider-val { font-family: 'Syne', sans-serif; font-size: 26px; font-weight: 800; letter-spacing: -1px; }
  .slider-val span { font-size: 11px; font-family: 'DM Mono', monospace; color: var(--muted); font-weight: 400; letter-spacing: 1px; margin-left: 6px; }

  input[type=range] { width: 100%; -webkit-appearance: none; appearance: none; height: 4px; outline: none; cursor: pointer; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; background: var(--ink); border: 3px solid var(--paper); box-shadow: 0 0 0 2px var(--ink); cursor: pointer; border-radius: 0; }
  input[type=range]::-moz-range-thumb { width: 18px; height: 18px; background: var(--ink); border: 3px solid var(--paper); box-shadow: 0 0 0 2px var(--ink); cursor: pointer; border-radius: 0; }

  .track-labels { display: flex; justify-content: space-between; font-size: 10px; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; margin-top: 6px; }

  .diff-badge { display: inline-block; padding: 3px 10px; font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; border: 2px solid; }
  .diff-badge.easy { border-color: var(--success); color: var(--success); }
  .diff-badge.medium { border-color: var(--accent2); color: var(--accent2); }
  .diff-badge.hard { border-color: var(--accent); color: var(--accent); }

  .generate-btn { grid-column: 1 / -1; padding: 18px 32px; background: var(--ink); color: var(--paper); border: 3px solid var(--ink); font-family: 'Syne', sans-serif; font-size: 17px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; cursor: pointer; transition: all 0.15s; width: 100%; }
  .generate-btn:hover:not(:disabled) { background: var(--accent); border-color: var(--accent); }
  .generate-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .error-msg { background: rgba(196,28,28,0.08); border: 2px solid var(--fail); padding: 14px 18px; font-size: 13px; color: var(--fail); grid-column: 1 / -1; }

  .loading-state { text-align: center; padding: 80px 24px; }
  .loader-track { width: 200px; height: 4px; background: var(--border); margin: 24px auto; overflow: hidden; position: relative; }
  .loader-bar { height: 100%; background: var(--accent); width: 40%; position: absolute; animation: slide 1.2s ease-in-out infinite; }
  @keyframes slide { 0%{left:-40%} 100%{left:140%} }
  .loading-title { font-family: 'Syne', sans-serif; font-size: 24px; font-weight: 700; margin-bottom: 8px; }
  .loading-sub { color: var(--muted); font-size: 13px; font-style: italic; }

  .test-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; padding-bottom: 16px; border-bottom: 2px solid var(--border); flex-wrap: wrap; gap: 12px; }
  .test-topic { font-family: 'Syne', sans-serif; font-size: 20px; font-weight: 700; letter-spacing: -0.5px; }
  .test-meta { display: flex; gap: 20px; align-items: center; }
  .timer { font-size: 15px; font-weight: 500; color: var(--accent2); letter-spacing: 1px; }
  .timer.warning { color: var(--accent); animation: pulse 1s infinite; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
  .q-counter { font-size: 12px; color: var(--muted); letter-spacing: 1px; }

  .progress-bar-wrap { margin-bottom: 32px; }
  .progress-label { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); letter-spacing: 1px; text-transform: uppercase; margin-bottom: 6px; }
  .progress-track { height: 6px; background: var(--border); overflow: hidden; }
  .progress-fill { height: 100%; background: var(--accent2); transition: width 0.3s ease; }

  .question-card { background: var(--cream); border: 2px solid var(--border); padding: 32px; margin-bottom: 24px; }
  .q-number { font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: var(--muted); margin-bottom: 12px; }
  .q-text { font-family: 'Syne', sans-serif; font-size: 19px; font-weight: 600; line-height: 1.4; letter-spacing: -0.3px; margin-bottom: 28px; }
  .options-list { display: flex; flex-direction: column; gap: 10px; }
  .option-btn { display: flex; align-items: center; gap: 14px; padding: 14px 18px; border: 2px solid var(--border); background: var(--paper); cursor: pointer; text-align: left; font-family: 'DM Mono', monospace; font-size: 14px; color: var(--ink); transition: all 0.15s; line-height: 1.4; }
  .option-btn:hover { border-color: var(--accent2); background: rgba(37,99,244,0.05); }
  .option-btn.selected { border-color: var(--accent2); background: rgba(37,99,244,0.08); }
  .option-letter { width: 28px; height: 28px; border: 2px solid currentColor; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex-shrink: 0; }

  .dot-nav { display: flex; gap: 6px; flex-wrap: wrap; justify-content: center; margin-bottom: 24px; }
  .dot { width: 10px; height: 10px; border: 2px solid var(--border); cursor: pointer; transition: all 0.15s; background: transparent; }
  .dot.answered { background: var(--accent2); border-color: var(--accent2); }
  .dot.current { border-color: var(--ink); transform: scale(1.4); }

  .nav-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
  .nav-btn { padding: 12px 24px; border: 2px solid var(--ink); background: transparent; font-family: 'DM Mono', monospace; font-size: 13px; cursor: pointer; color: var(--ink); transition: all 0.15s; letter-spacing: 0.5px; }
  .nav-btn:hover:not(:disabled) { background: var(--ink); color: var(--paper); }
  .nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }
  .nav-btn.submit-btn { background: var(--accent); border-color: var(--accent); color: #fff; font-family: 'Syne', sans-serif; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
  .nav-btn.submit-btn:hover { background: #c63510; border-color: #c63510; }

  .results-banner { background: var(--ink); color: var(--paper); padding: 40px 32px; margin-bottom: 32px; position: relative; overflow: hidden; }
  .results-banner::before { content: attr(data-emoji); position: absolute; right: 24px; top: 50%; transform: translateY(-50%); font-size: 80px; opacity: 0.15; }
  .results-label { font-size: 11px; text-transform: uppercase; letter-spacing: 3px; color: #aaa; margin-bottom: 8px; }
  .results-score { font-family: 'Syne', sans-serif; font-size: clamp(48px,10vw,80px); font-weight: 800; letter-spacing: -3px; line-height: 1; }
  .results-score span { color: var(--accent); }
  .results-pct { font-size: 14px; color: #aaa; margin-top: 6px; }

  .results-stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; margin-bottom: 32px; }
  @media(max-width:500px) { .results-stats { grid-template-columns: 1fr; } }
  .stat-card { background: var(--cream); border: 2px solid var(--border); padding: 20px; text-align: center; }
  .stat-value { font-family: 'Syne', sans-serif; font-size: 32px; font-weight: 800; letter-spacing: -1px; display: block; }
  .stat-value.green { color: var(--success); }
  .stat-value.red { color: var(--fail); }
  .stat-key { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 1.5px; margin-top: 4px; display: block; }

  .results-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 40px; }
  .action-btn { flex: 1; min-width: 140px; padding: 14px 20px; border: 2px solid var(--ink); background: transparent; font-family: 'DM Mono', monospace; font-size: 13px; cursor: pointer; text-align: center; color: var(--ink); transition: all 0.15s; letter-spacing: 0.5px; }
  .action-btn:hover { background: var(--ink); color: var(--paper); }
  .action-btn.primary { background: var(--accent2); border-color: var(--accent2); color: #fff; font-family: 'Syne', sans-serif; font-weight: 700; text-transform: uppercase; }
  .action-btn.primary:hover { background: #1a52d4; border-color: #1a52d4; }

  .review-title { font-family: 'Syne', sans-serif; font-size: 18px; font-weight: 700; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid var(--border); text-transform: uppercase; letter-spacing: 1px; }
  .review-item { border: 2px solid var(--border); padding: 20px; margin-bottom: 12px; background: var(--cream); }
  .review-item.r-correct { border-color: var(--success); }
  .review-item.r-wrong { border-color: var(--fail); }
  .review-qnum { font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: var(--muted); margin-bottom: 6px; }
  .review-q { font-family: 'Syne', sans-serif; font-size: 15px; font-weight: 600; margin-bottom: 12px; line-height: 1.35; }
  .review-answers { font-size: 13px; line-height: 1.8; }
  .ans-correct { color: var(--success); }
  .ans-wrong { color: var(--fail); }
  .explanation-box { margin-top: 10px; padding: 12px 16px; border-left: 4px solid var(--success); background: rgba(26,138,74,0.06); font-size: 13px; line-height: 1.6; color: #1a4a2a; }
  .explanation-box strong { font-family: 'Syne', sans-serif; display: block; margin-bottom: 4px; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; }
`;

const LETTERS = ['A','B','C','D'];
function formatTime(s) { return `${Math.floor(s/60).toString().padStart(2,'0')}:${(s%60).toString().padStart(2,'0')}`; }
function gradeEmoji(p) { return p>=90?'🏆':p>=70?'🎉':p>=50?'📚':'💪'; }
function diffLabel(v) { return v<=33?'Easy':v<=66?'Medium':'Hard'; }
function diffClass(v) { return v<=33?'easy':v<=66?'medium':'hard'; }

export default function App() {
  const [page, setPage] = useState('setup');
  const [inputMode, setInputMode] = useState('topic');
  const [topic, setTopic] = useState('');
  const [file, setFile] = useState(null);
  const [fileText, setFileText] = useState('');
  const [isDrag, setIsDrag] = useState(false);
  const [numQ, setNumQ] = useState(10);
  const [diffVal, setDiffVal] = useState(50);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timeTaken, setTimeTaken] = useState(0);
  const [error, setError] = useState('');
  const timerRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    const s = document.createElement('style');
    s.textContent = styles;
    document.head.appendChild(s);
    return () => document.head.removeChild(s);
  }, []);

  useEffect(() => {
    if (page === 'test' && !submitted) {
      startRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setTimeTaken(Math.floor((Date.now() - startRef.current) / 1000));
            setSubmitted(true);
            setTimeout(() => setPage('results'), 400);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [page, submitted]);

  function handleFileSelect(f) {
    if (!f) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = e => setFileText((e.target.result || '').slice(0, 12000));
    reader.onerror = () => setFileText('');
    reader.readAsText(f);
  }

  async function generateQuestions() {
    const difficulty = diffLabel(diffVal);
    if (inputMode === 'topic' && !topic.trim()) { setError('Please enter a topic.'); return; }
    if (inputMode === 'file' && !file) { setError('Please upload a file.'); return; }
    setError('');
    setPage('loading');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: inputMode === 'topic' ? topic : null,
          document_text: inputMode === 'file' ? fileText : null,
          num_questions: numQ,
          difficulty
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Request failed');
      const qs = data.questions;
      if (!Array.isArray(qs) || !qs.length) throw new Error('No questions returned');
      setQuestions(qs);
      setAnswers({});
      setCurrent(0);
      setSubmitted(false);
      setTimeLeft(numQ * 90);
      setPage('test');
    } catch(e) {
      setError('Generation failed: ' + e.message);
      setPage('setup');
    }
  }

  function handleAnswer(idx) { setAnswers(p => ({ ...p, [current]: idx })); }
  function handleSubmit() {
    clearInterval(timerRef.current);
    setTimeTaken(Math.floor((Date.now() - startRef.current) / 1000));
    setSubmitted(true);
    setTimeout(() => setPage('results'), 200);
  }
  function calcScore() { return questions.filter((q,i) => answers[i] === q.correct).length; }
  function restart() { setPage('setup'); setQuestions([]); setAnswers({}); setSubmitted(false); }
  function retryTest() { setAnswers({}); setCurrent(0); setSubmitted(false); setTimeLeft(questions.length*90); setPage('test'); }

  const difficulty = diffLabel(diffVal);
  const testLabel = inputMode === 'file' ? (file?.name || 'Document') : topic;
  const qFill = `${((numQ-1)/49)*100}%`;
  const dFill = `${diffVal}%`;

  if (page === 'loading') return (
    <div className="app">
      <header className="header"><h1 className="header-title">MCQ<span>.</span>AI</h1><span className="header-sub">Test Generator</span></header>
      <div className="loading-state">
        <div className="loading-title">Crafting your test...</div>
        <div className="loader-track"><div className="loader-bar"/></div>
        <div className="loading-sub">Generating {numQ} {difficulty.toLowerCase()} questions{inputMode==='file'?` from "${file?.name}"`:` on "${topic}"`}</div>
      </div>
    </div>
  );

  if (page === 'test') {
    const q = questions[current];
    const answeredCount = Object.keys(answers).length;
    const warn = timeLeft < 60;
    return (
      <div className="app">
        <header className="header"><h1 className="header-title">MCQ<span>.</span>AI</h1><span className="header-sub">In Progress</span></header>
        <div className="test-header">
          <div className="test-topic">{testLabel}</div>
          <div className="test-meta">
            <span className={`timer${warn?' warning':''}`}>{formatTime(timeLeft)}</span>
            <span className="q-counter">{current+1} / {questions.length}</span>
          </div>
        </div>
        <div className="progress-bar-wrap">
          <div className="progress-label"><span>Progress</span><span>{answeredCount}/{questions.length} answered</span></div>
          <div className="progress-track"><div className="progress-fill" style={{width:`${Math.round(answeredCount/questions.length*100)}%`}}/></div>
        </div>
        <div className="question-card">
          <div className="q-number">Question {current+1} · {difficulty}</div>
          <div className="q-text">{q.question}</div>
          <div className="options-list">
            {q.options.map((opt,i) => (
              <button key={i} className={`option-btn${answers[current]===i?' selected':''}`} onClick={() => handleAnswer(i)}>
                <span className="option-letter">{LETTERS[i]}</span>{opt}
              </button>
            ))}
          </div>
        </div>
        <div className="dot-nav">
          {questions.map((_,i) => (
            <div key={i} className={`dot${answers[i]!==undefined?' answered':''}${i===current?' current':''}`} onClick={() => setCurrent(i)} title={`Q${i+1}`}/>
          ))}
        </div>
        <div className="nav-bar">
          <button className="nav-btn" onClick={() => setCurrent(c=>c-1)} disabled={current===0}>← Prev</button>
          {current < questions.length-1
            ? <button className="nav-btn" onClick={() => setCurrent(c=>c+1)}>Next →</button>
            : <button className="nav-btn submit-btn" onClick={handleSubmit}>Submit Test</button>
          }
        </div>
      </div>
    );
  }

  if (page === 'results') {
    const score = calcScore();
    const pct = Math.round(score/questions.length*100);
    return (
      <div className="app">
        <header className="header"><h1 className="header-title">MCQ<span>.</span>AI</h1><span className="header-sub">Results</span></header>
        <div className="results-banner" data-emoji={gradeEmoji(pct)}>
          <div className="results-label">Your Score</div>
          <div className="results-score">{score}<span>/{questions.length}</span></div>
          <div className="results-pct">{pct}% · {testLabel} · {difficulty}</div>
        </div>
        <div className="results-stats">
          <div className="stat-card"><span className="stat-value green">{score}</span><span className="stat-key">Correct</span></div>
          <div className="stat-card"><span className="stat-value red">{questions.length-score}</span><span className="stat-key">Wrong</span></div>
          <div className="stat-card"><span className="stat-value">{formatTime(timeTaken)}</span><span className="stat-key">Time</span></div>
        </div>
        <div className="results-actions">
          <button className="action-btn primary" onClick={retryTest}>↩ Retry Test</button>
          <button className="action-btn" onClick={restart}>＋ New Topic</button>
        </div>
        <div className="review-title">Answer Review</div>
        {questions.map((q,i) => {
          const ua = answers[i]; const ok = ua === q.correct;
          return (
            <div key={i} className={`review-item ${ok?'r-correct':'r-wrong'}`}>
              <div className="review-qnum">{ok?'✓':'✗'} Question {i+1}</div>
              <div className="review-q">{q.question}</div>
              <div className="review-answers">
                {ua !== undefined && !ok && <div className="ans-wrong">Your answer: {LETTERS[ua]}. {q.options[ua]}</div>}
                {ua === undefined && <div className="ans-wrong">Not answered</div>}
                <div className="ans-correct">Correct: {LETTERS[q.correct]}. {q.options[q.correct]}</div>
                {q.explanation && <div className="explanation-box"><strong>Explanation</strong>{q.explanation}</div>}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1 className="header-title">MCQ<span>.</span>AI</h1>
        <span className="header-sub">AI-Powered Test Generator</span>
      </header>
      <div className="setup-grid">
        <div className="field-card full">
          <span className="field-label">Input Source</span>
          <div className="tab-row">
            <button className={`tab-btn${inputMode==='topic'?' active':''}`} onClick={() => setInputMode('topic')}>✏ Topic Name</button>
            <button className={`tab-btn${inputMode==='file'?' active':''}`} onClick={() => setInputMode('file')}>📄 Upload Document</button>
          </div>
          {inputMode === 'topic' ? (
            <input className="field-input" placeholder="e.g. Java OOP, World War II, Organic Chemistry..." value={topic} onChange={e => setTopic(e.target.value)} onKeyDown={e => e.key==='Enter' && generateQuestions()} />
          ) : file ? (
            <div className="file-selected">
              <span>📄</span>
              <span className="file-name">{file.name}</span>
              <span style={{fontSize:'11px',color:'var(--muted)',whiteSpace:'nowrap'}}>{(file.size/1024).toFixed(0)} KB</span>
              <button className="file-clear" onClick={() => { setFile(null); setFileText(''); }}>✕</button>
            </div>
          ) : (
            <div className={`upload-zone${isDrag?' drag':''}`} onDragOver={e=>{e.preventDefault();setIsDrag(true)}} onDragLeave={()=>setIsDrag(false)} onDrop={e=>{e.preventDefault();setIsDrag(false);handleFileSelect(e.dataTransfer.files[0])}}>
              <input type="file" accept=".txt,.md,.csv,.json,.html,.js,.py,.java,.ts,.jsx,.tsx" onChange={e=>handleFileSelect(e.target.files[0])} />
              <div className="upload-icon">⬆</div>
              <div className="upload-text"><strong>Click to browse or drag & drop</strong>.txt, .md, .py, .java, .js, .csv, .html and more</div>
            </div>
          )}
        </div>

        <div className="field-card">
          <span className="field-label">Number of Questions</span>
          <div className="slider-row"><div className="slider-val">{numQ}<span>questions</span></div></div>
          <input type="range" min="1" max="50" value={numQ} style={{background:`linear-gradient(to right,var(--ink) ${qFill},var(--border) ${qFill})`}} onChange={e=>setNumQ(+e.target.value)} />
          <div className="track-labels"><span>1</span><span>25</span><span>50</span></div>
        </div>

        <div className="field-card">
          <span className="field-label">Difficulty Level</span>
          <div className="slider-row"><span className={`diff-badge ${diffClass(diffVal)}`}>{difficulty}</span></div>
          <input type="range" min="0" max="100" value={diffVal} style={{background:`linear-gradient(to right,var(--ink) ${dFill},var(--border) ${dFill})`}} onChange={e=>setDiffVal(+e.target.value)} />
          <div className="track-labels"><span>Easy</span><span>Medium</span><span>Hard</span></div>
        </div>

        <button className="generate-btn" onClick={generateQuestions} disabled={inputMode==='topic'?!topic.trim():!file}>
          Generate Test →
        </button>
        {error && <div className="error-msg">{error}</div>}
      </div>
    </div>
  );
}

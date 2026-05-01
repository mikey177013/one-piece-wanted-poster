import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  generatePoster,
  ensureFontsLoaded,
  HorizontalAlignment,
  VerticalAlignment,
  CaptureCondition,
  Effect,
  Stamp,
  canvasToBlobUrl,
} from './lib/wantedPoster.js';
import {
  IconUser,
  IconMoney,
  IconImage,
  IconUpload,
  IconDownload,
  IconStamp,
  IconSparkle,
  IconAlign,
  IconSkull,
  IconRefresh,
  IconGitHub,
  IconX,
  IconChevronDown,
} from './components/Icons.jsx';

const GITHUB_URL = 'https://github.com/mikey177013';

const CAPTURE_OPTIONS = [
  { value: CaptureCondition.DEAD_OR_ALIVE, label: 'Dead or Alive' },
  { value: CaptureCondition.ONLY_DEAD, label: 'Only Dead' },
  { value: CaptureCondition.ONLY_ALIVE, label: 'Only Alive' },
];

const STAMP_OPTIONS = [
  { value: null, label: 'None' },
  { value: Stamp.WARLORD, label: 'Warlord' },
  { value: Stamp.DO_NOT_ENGAGE, label: 'Do Not Engage' },
  { value: Stamp.FLEE_ON_SIGHT, label: 'Flee on Sight' },
];

const EFFECT_OPTIONS = [
  { value: Effect.FROST, label: 'Frost' },
  { value: Effect.LIGHTNING, label: 'Lightning' },
];

const H_ALIGN_OPTIONS = [
  { value: HorizontalAlignment.LEFT, label: 'Left' },
  { value: HorizontalAlignment.CENTER, label: 'Center' },
  { value: HorizontalAlignment.RIGHT, label: 'Right' },
];

const V_ALIGN_OPTIONS = [
  { value: VerticalAlignment.TOP, label: 'Top' },
  { value: VerticalAlignment.CENTER, label: 'Center' },
  { value: VerticalAlignment.BOTTOM, label: 'Bottom' },
];

export default function App() {
  const [firstName, setFirstName] = useState('Luffy');
  const [lastName, setLastName] = useState('Monkey D.');
  const [bounty, setBounty] = useState(3000000000);
  const [portraitFile, setPortraitFile] = useState(null);
  const [portraitUrl, setPortraitUrl] = useState(null);
  const [hAlign, setHAlign] = useState(HorizontalAlignment.CENTER);
  const [vAlign, setVAlign] = useState(VerticalAlignment.CENTER);
  const [captureCondition, setCaptureCondition] = useState(CaptureCondition.DEAD_OR_ALIVE);
  const [stamp, setStamp] = useState(null);
  const [effects, setEffects] = useState([]);
  const [transparent, setTransparent] = useState(false);

  const [posterUrl, setPosterUrl] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const lastCanvasRef = useRef(null);

  // Preload fonts on mount
  useEffect(() => {
    ensureFontsLoaded().catch(() => {});
  }, []);

  // Cleanup object URLs
  useEffect(() => {
    return () => {
      if (portraitUrl) URL.revokeObjectURL(portraitUrl);
      if (posterUrl) URL.revokeObjectURL(posterUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (portraitUrl) URL.revokeObjectURL(portraitUrl);
    const url = URL.createObjectURL(f);
    setPortraitFile(f);
    setPortraitUrl(url);
  }

  function clearFile() {
    if (portraitUrl) URL.revokeObjectURL(portraitUrl);
    setPortraitFile(null);
    setPortraitUrl(null);
  }

  function toggleEffect(eff) {
    setEffects((prev) => (prev.includes(eff) ? prev.filter((x) => x !== eff) : [...prev, eff]));
  }

  async function handleGenerate() {
    setError(null);
    setGenerating(true);
    try {
      const canvas = await generatePoster({
        portrait: portraitUrl || null,
        firstName,
        lastName,
        bounty: Number(bounty) || 0,
        portraitHorizontalAlign: hAlign,
        portraitVerticalAlign: vAlign,
        shouldMakePortraitTransparent: transparent,
        captureCondition,
        stamp,
        effects,
      });
      lastCanvasRef.current = canvas;
      const url = await canvasToBlobUrl(canvas, 'image/jpeg', 0.95);
      if (posterUrl) URL.revokeObjectURL(posterUrl);
      setPosterUrl(url);
    } catch (err) {
      console.error(err);
      setError('Could not generate the poster. Please try again.');
    } finally {
      setGenerating(false);
    }
  }

  function handleDownload() {
    if (!posterUrl) return;
    const a = document.createElement('a');
    a.href = posterUrl;
    const name = `${(firstName || 'wanted').toLowerCase().replace(/\s+/g, '-')}-wanted-poster.jpg`;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const formattedBounty = useMemo(() => {
    const n = Number(bounty);
    if (!isFinite(n)) return '0';
    return n.toLocaleString('en-US');
  }, [bounty]);

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark">
              <IconStamp width={16} height={16} />
            </span>
            Wanted Poster Studio
          </div>
          <div className="header-actions">
            <a className="icon-link" href={GITHUB_URL} target="_blank" rel="noreferrer">
              <IconGitHub width={16} height={16} />
              GitHub
            </a>
          </div>
        </div>
      </header>

      <section className="hero">
        <span className="eyebrow">
          <IconSparkle width={12} height={12} /> Pirate Era
        </span>
        <h1>
          Forge your own <em>wanted</em> poster.
        </h1>
        <p>Fill in the details, drop a portrait, set a bounty. Done.</p>
      </section>

      <main className="main">
        <div className="studio">
          {/* ----- Form panel ----- */}
          <section className="panel">
            <div className="panel-header">
              <IconUser width={18} height={18} />
              <h3>Details</h3>
            </div>
            <div className="panel-body">
              <div className="field-row">
                <div className="field">
                  <label htmlFor="firstName">First name</label>
                  <input
                    id="firstName"
                    className="input"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Luffy"
                    maxLength={40}
                  />
                </div>
                <div className="field">
                  <label htmlFor="lastName">Last name</label>
                  <input
                    id="lastName"
                    className="input"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Monkey D."
                    maxLength={40}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="bounty">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IconMoney width={13} height={13} /> Bounty (Berries)
                  </span>
                </label>
                <input
                  id="bounty"
                  className="input"
                  type="number"
                  min={0}
                  value={bounty}
                  onChange={(e) => setBounty(e.target.value)}
                  placeholder="3000000000"
                />
                <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                  {formattedBounty} berries
                </span>
              </div>

              <div className="field">
                <label>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IconImage width={13} height={13} /> Portrait
                  </span>
                </label>

                {!portraitUrl && (
                  <label className="upload">
                    <input type="file" accept="image/*" onChange={handleFile} />
                    <span className="upload-icon">
                      <IconUpload width={18} height={18} />
                    </span>
                    <span className="upload-title">Upload an image</span>
                    <span className="upload-hint">PNG or JPG · square works best</span>
                  </label>
                )}

                {portraitUrl && (
                  <div className="preview-thumb">
                    <img src={portraitUrl} alt="portrait" />
                    <div className="meta">
                      <strong>{portraitFile?.name || 'Selected image'}</strong>
                      <span>
                        {portraitFile
                          ? `${Math.round((portraitFile.size || 0) / 1024)} KB`
                          : 'Ready'}
                      </span>
                    </div>
                    <button type="button" onClick={clearFile} aria-label="Remove image">
                      <IconX width={16} height={16} />
                    </button>
                  </div>
                )}
              </div>

              <div className="field">
                <label>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <IconSkull width={13} height={13} /> Capture condition
                  </span>
                </label>
                <div className="chips">
                  {CAPTURE_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      className={`chip ${captureCondition === o.value ? 'active accent' : ''}`}
                      onClick={() => setCaptureCondition(o.value)}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <details className="disclosure">
                <summary>
                  Advanced options <IconChevronDown width={14} height={14} />
                </summary>
                <div className="disclosure-body">
                  <div>
                    <p className="section-title">
                      <IconAlign width={11} height={11} style={{ verticalAlign: -2, marginRight: 6 }} />
                      Portrait alignment
                    </p>
                    <div className="field-row">
                      <div className="field">
                        <label>Horizontal</label>
                        <select
                          className="select"
                          value={hAlign}
                          onChange={(e) => setHAlign(e.target.value)}
                        >
                          {H_ALIGN_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Vertical</label>
                        <select
                          className="select"
                          value={vAlign}
                          onChange={(e) => setVAlign(e.target.value)}
                        >
                          {V_ALIGN_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="section-title">
                      <IconStamp width={11} height={11} style={{ verticalAlign: -2, marginRight: 6 }} />
                      Stamp
                    </p>
                    <div className="chips">
                      {STAMP_OPTIONS.map((o) => (
                        <button
                          key={String(o.value)}
                          type="button"
                          className={`chip ${stamp === o.value ? 'active' : ''}`}
                          onClick={() => setStamp(o.value)}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="section-title">
                      <IconSparkle width={11} height={11} style={{ verticalAlign: -2, marginRight: 6 }} />
                      Effects
                    </p>
                    <div className="chips">
                      {EFFECT_OPTIONS.map((o) => (
                        <button
                          key={o.value}
                          type="button"
                          className={`chip ${effects.includes(o.value) ? 'active' : ''}`}
                          onClick={() => toggleEffect(o.value)}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {portraitUrl && (
                    <label className="chip" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={transparent}
                        onChange={(e) => setTransparent(e.target.checked)}
                        style={{ marginRight: 6 }}
                      />
                      Translucent portrait
                    </label>
                  )}
                </div>
              </details>

              <div className="action-row">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleGenerate}
                  disabled={generating}
                >
                  {generating ? (
                    <>
                      <span className="spinner" /> Generating
                    </>
                  ) : (
                    <>
                      <IconSparkle width={16} height={16} /> Generate poster
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDownload}
                  disabled={!posterUrl}
                >
                  <IconDownload width={16} height={16} /> Download
                </button>
              </div>
              {error && (
                <div style={{ fontSize: 12, color: 'var(--accent)' }}>{error}</div>
              )}
            </div>
          </section>

          {/* ----- Preview panel ----- */}
          <section className="preview">
            <div className="preview-frame">
              {posterUrl ? (
                <img src={posterUrl} alt="Generated wanted poster" />
              ) : (
                <div className="preview-empty">
                  <div className="empty-mark">
                    <IconStamp width={26} height={26} />
                  </div>
                  <p>Your poster will appear here.</p>
                </div>
              )}
            </div>
            <div className="preview-meta">
              <IconRefresh width={12} height={12} />
              {posterUrl ? 'Regenerate any time after editing' : 'Fill the form, then generate'}
            </div>
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>Crafted for fans of the One Piece era.</span>
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="icon-link">
            <IconGitHub width={14} height={14} /> mikey177013
          </a>
        </div>
      </footer>
    </div>
  );
}

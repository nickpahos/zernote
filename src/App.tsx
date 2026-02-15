import { useState, useRef, useCallback } from 'react';
import { ZernoteEditor } from '@/components/editor/ZernoteEditor';
import { Settings, FileText, Grid3x3, Image, X, Upload, Trash2 } from 'lucide-react';

const themes = {
  dark: {
    '--zn-bg-primary': '#0d1117',
    '--zn-bg-secondary': '#111318',
    '--zn-bg-tertiary': '#0b0d11',
    '--zn-bg-surface': '#1c1f27',
    '--zn-bg-elevated': '#282e39',
    '--zn-text-primary': '#e6edf3',
    '--zn-text-secondary': '#9da6b9',
    '--zn-text-muted': '#5a6275',
    '--zn-accent': '#135bec',
    '--zn-syntax-heading': '#79c0ff',
    '--zn-syntax-keyword': '#ff7b72',
    '--zn-dot-color': 'rgba(230, 237, 243, 0.08)',
  },
  light: {
    '--zn-bg-primary': '#ffffff',
    '--zn-bg-secondary': '#f6f8fa',
    '--zn-bg-tertiary': '#f0f2f5',
    '--zn-bg-surface': '#e8ecf0',
    '--zn-bg-elevated': '#d0d7de',
    '--zn-text-primary': '#1f2328',
    '--zn-text-secondary': '#656d76',
    '--zn-text-muted': '#8b949e',
    '--zn-accent': '#0969da',
    '--zn-syntax-heading': '#0550ae',
    '--zn-syntax-keyword': '#cf222e',
    '--zn-dot-color': 'rgba(31, 35, 40, 0.08)',
  },
  solarized: {
    '--zn-bg-primary': '#002b36',
    '--zn-bg-secondary': '#073642',
    '--zn-bg-tertiary': '#001f27',
    '--zn-bg-surface': '#0a4050',
    '--zn-bg-elevated': '#1a5060',
    '--zn-text-primary': '#839496',
    '--zn-text-secondary': '#657b83',
    '--zn-text-muted': '#586e75',
    '--zn-accent': '#268bd2',
    '--zn-syntax-heading': '#b58900',
    '--zn-syntax-keyword': '#cb4b16',
    '--zn-dot-color': 'rgba(131, 148, 150, 0.1)',
  },
  nord: {
    '--zn-bg-primary': '#2e3440',
    '--zn-bg-secondary': '#3b4252',
    '--zn-bg-tertiary': '#272c36',
    '--zn-bg-surface': '#434c5e',
    '--zn-bg-elevated': '#4c566a',
    '--zn-text-primary': '#eceff4',
    '--zn-text-secondary': '#d8dee9',
    '--zn-text-muted': '#7b88a1',
    '--zn-accent': '#88c0d0',
    '--zn-syntax-heading': '#88c0d0',
    '--zn-syntax-keyword': '#bf616a',
    '--zn-dot-color': 'rgba(236, 239, 244, 0.07)',
  },
} as const;

type ThemeName = keyof typeof themes;

interface BgOption {
  id: string;
  label: string;
  src: string;
  preview: string;
  custom?: boolean;
}

const builtInBackgrounds: BgOption[] = [
  { id: 'none', label: 'None', src: '', preview: '' },
  { id: 'default', label: 'City', src: '/bg-default.jpg', preview: '#0c1525' },
  { id: 'aurora', label: 'Aurora', src: '/bg-aurora.svg', preview: '#1a0533' },
  { id: 'ember', label: 'Ember', src: '/bg-ember.svg', preview: '#2a0a0a' },
  { id: 'ocean', label: 'Ocean', src: '/bg-ocean.svg', preview: '#001a2c' },
  { id: 'forest', label: 'Forest', src: '/bg-forest.svg', preview: '#0a1a0f' },
  { id: 'rose', label: 'Rose', src: '/bg-rose.svg', preview: '#1f0a1a' },
  { id: 'sunset', label: 'Sunset', src: '/bg-sunset.svg', preview: '#2a1025' },
  { id: 'nebula', label: 'Nebula', src: '/bg-nebula.svg', preview: '#12003a' },
  { id: 'arctic', label: 'Arctic', src: '/bg-arctic.svg', preview: '#0a1929' },
  { id: 'volcanic', label: 'Volcanic', src: '/bg-volcanic.svg', preview: '#1a0000' },
  { id: 'sakura', label: 'Sakura', src: '/bg-sakura.svg', preview: '#1a0a14' },
  { id: 'golden', label: 'Golden', src: '/bg-golden.svg', preview: '#1a1400' },
  { id: 'cyberpunk', label: 'Cyber', src: '/bg-cyberpunk.svg', preview: '#0a0014' },
  { id: 'midnight', label: 'Midnight', src: '/bg-midnight.svg', preview: '#020024' },
  { id: 'copper', label: 'Copper', src: '/bg-copper.svg', preview: '#15100a' },
  { id: 'lavender', label: 'Lavender', src: '/bg-lavender.svg', preview: '#120e1a' },
  { id: 'toxic', label: 'Toxic', src: '/bg-toxic.svg', preview: '#050d05' },
  { id: 'sandstorm', label: 'Sand', src: '/bg-sandstorm.svg', preview: '#1a150d' },
];

function applyTheme(name: ThemeName) {
  const vars = themes[name];
  const root = document.documentElement;
  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
  displayValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  displayValue?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className="text-[11px] w-16 shrink-0"
        style={{ color: 'var(--zn-text-secondary)' }}
      >
        {label}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="zn-slider flex-1"
      />
      <span
        className="text-[10px] w-8 text-right tabular-nums"
        style={{ color: 'var(--zn-text-muted)' }}
      >
        {displayValue ?? value}
      </span>
    </div>
  );
}

export default function App() {
  const [showSettings, setShowSettings] = useState(false);
  const [currentTheme, setCurrentTheme] = useState<ThemeName>('dark');
  const [showDots, setShowDots] = useState(true);
  const [selectedBg, setSelectedBg] = useState('default');
  const [customBgs, setCustomBgs] = useState<BgOption[]>([]);
  const [bgBlur, setBgBlur] = useState(4);
  const [bgOpacity, setBgOpacity] = useState(40);
  const [bgBrightness, setBgBrightness] = useState(100);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allBackgrounds = [...builtInBackgrounds, ...customBgs];

  const handleThemeChange = (name: ThemeName) => {
    setCurrentTheme(name);
    applyTheme(name);
  };

  const handleImageUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const id = `custom-${Date.now()}`;
        const name = file.name.replace(/\.[^.]+$/, '');
        const label = name.length > 8 ? name.slice(0, 8) : name;

        const newBg: BgOption = {
          id,
          label,
          src: dataUrl,
          preview: '#1a1a1a',
          custom: true,
        };

        setCustomBgs((prev) => [...prev, newBg]);
        setSelectedBg(id);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [],
  );

  const handleRemoveCustomBg = useCallback(
    (id: string) => {
      setCustomBgs((prev) => prev.filter((bg) => bg.id !== id));
      if (selectedBg === id) {
        setSelectedBg('default');
      }
    },
    [selectedBg],
  );

  const activeBg = allBackgrounds.find((b) => b.id === selectedBg);
  const activeSrc = activeBg?.src || '';

  return (
    <div
      className="h-screen w-full relative overflow-hidden"
      style={{
        backgroundColor: 'var(--zn-bg-primary)',
        color: 'var(--zn-text-primary)',
        fontFamily: 'var(--zn-font-ui)',
      }}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />

      {/* Full-viewport background image layer */}
      {activeSrc && (
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${activeSrc})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: `blur(${bgBlur}px) brightness(${bgBrightness / 100})`,
            transform: 'scale(1.05)',
            opacity: bgOpacity / 100,
          }}
        />
      )}

      {/* Full-viewport dot grid layer */}
      {showDots && (
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle, var(--zn-dot-color) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
      )}

      {/* App shell — full width */}
      <div className="relative z-[2] h-full flex flex-col">
        {/* Top bar */}
        <div
          className="flex items-center justify-end px-4 shrink-0"
          style={{
            height: 'var(--zn-title-bar-h)',
            backgroundColor: 'var(--zn-bg-primary)',
            borderBottom: '1px solid var(--zn-bg-elevated)',
          }}
        >
          <div className="relative">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 rounded hover:bg-[var(--zn-bg-surface)] transition-colors"
              style={{ color: 'var(--zn-text-muted)' }}
              title="Settings"
            >
              <Settings size={16} />
            </button>

            {showSettings && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowSettings(false)} />
                <div
                  className="absolute right-0 mt-1 z-50 rounded-lg shadow-xl overflow-hidden"
                  style={{
                    backgroundColor: 'var(--zn-bg-surface)',
                    border: '1px solid var(--zn-bg-elevated)',
                    width: '260px',
                    maxHeight: 'calc(100vh - 60px)',
                    overflowY: 'auto',
                  }}
                >
                  {/* Theme section */}
                  <div className="p-3 pb-2">
                    <span
                      className="text-[11px] font-semibold tracking-wider uppercase"
                      style={{ color: 'var(--zn-text-muted)' }}
                    >
                      Theme
                    </span>
                  </div>
                  <div className="px-1 pb-2">
                    {(Object.keys(themes) as ThemeName[]).map((name) => (
                      <button
                        key={name}
                        onClick={() => handleThemeChange(name)}
                        className="w-full text-left px-3 py-1.5 text-sm hover:bg-[var(--zn-bg-elevated)] transition-colors capitalize rounded"
                        style={{
                          color:
                            currentTheme === name
                              ? 'var(--zn-accent)'
                              : 'var(--zn-text-primary)',
                          fontWeight: currentTheme === name ? 600 : 400,
                        }}
                      >
                        {name}
                      </button>
                    ))}
                  </div>

                  <div className="mx-3 my-1" style={{ borderTop: '1px solid var(--zn-bg-elevated)' }} />

                  {/* Dot grid toggle */}
                  <div className="px-3 py-2">
                    <button
                      onClick={() => setShowDots(!showDots)}
                      className="flex items-center gap-2 w-full text-sm transition-colors"
                      style={{ color: 'var(--zn-text-primary)' }}
                    >
                      <Grid3x3 size={14} style={{ color: 'var(--zn-text-muted)' }} />
                      <span>Dot grid</span>
                      <div
                        className="ml-auto w-8 h-[18px] rounded-full relative transition-colors"
                        style={{
                          backgroundColor: showDots ? 'var(--zn-accent)' : 'var(--zn-bg-elevated)',
                        }}
                      >
                        <div
                          className="absolute top-[2px] w-[14px] h-[14px] rounded-full transition-all"
                          style={{
                            backgroundColor: 'white',
                            left: showDots ? '15px' : '2px',
                          }}
                        />
                      </div>
                    </button>
                  </div>

                  <div className="mx-3 my-1" style={{ borderTop: '1px solid var(--zn-bg-elevated)' }} />

                  {/* Background section */}
                  <div className="p-3 pt-2">
                    <div className="flex items-center gap-2 mb-2">
                      <Image size={14} style={{ color: 'var(--zn-text-muted)' }} />
                      <span
                        className="text-[11px] font-semibold tracking-wider uppercase"
                        style={{ color: 'var(--zn-text-muted)' }}
                      >
                        Background
                      </span>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="ml-auto p-1 rounded hover:bg-[var(--zn-bg-elevated)] transition-colors"
                        style={{ color: 'var(--zn-text-muted)' }}
                        title="Upload image"
                      >
                        <Upload size={12} />
                      </button>
                    </div>

                    {/* Background grid */}
                    <div
                      className="grid grid-cols-4 gap-1.5 overflow-y-auto pr-1"
                      style={{ maxHeight: '140px' }}
                    >
                      {allBackgrounds.map((bg) => (
                        <div key={bg.id} className="relative group">
                          <button
                            onClick={() => setSelectedBg(bg.id)}
                            className="relative w-full rounded overflow-hidden transition-all"
                            style={{
                              height: '32px',
                              border:
                                selectedBg === bg.id
                                  ? '2px solid var(--zn-accent)'
                                  : '2px solid var(--zn-bg-elevated)',
                              backgroundColor:
                                bg.id === 'none'
                                  ? 'var(--zn-bg-primary)'
                                  : bg.custom
                                    ? undefined
                                    : bg.preview,
                            }}
                            title={bg.label}
                          >
                            {bg.src && (
                              <img
                                src={bg.src}
                                alt=""
                                className="absolute inset-0 w-full h-full object-cover"
                                style={{ opacity: 0.6 }}
                              />
                            )}
                            {bg.id === 'none' && (
                              <X
                                size={12}
                                className="absolute inset-0 m-auto"
                                style={{ color: 'var(--zn-text-muted)' }}
                              />
                            )}
                            <span
                              className="absolute bottom-0 left-0 right-0 text-center text-[9px] leading-tight pb-0.5 z-10"
                              style={{
                                color: 'var(--zn-text-muted)',
                                textShadow: '0 0 4px rgba(0,0,0,0.8)',
                              }}
                            >
                              {bg.label}
                            </span>
                          </button>
                          {bg.custom && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveCustomBg(bg.id);
                              }}
                              className="absolute -top-1 -right-1 p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                              style={{
                                backgroundColor: 'var(--zn-bg-surface)',
                                color: 'var(--zn-error, #f85149)',
                                border: '1px solid var(--zn-bg-elevated)',
                              }}
                              title="Remove"
                            >
                              <Trash2 size={8} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Sliders — only show when a background is active */}
                    {selectedBg !== 'none' && (
                      <div className="mt-3 space-y-2">
                        <SliderRow
                          label="Blur"
                          value={bgBlur}
                          min={0}
                          max={40}
                          step={1}
                          onChange={setBgBlur}
                          displayValue={`${bgBlur}px`}
                        />
                        <SliderRow
                          label="Opacity"
                          value={bgOpacity}
                          min={5}
                          max={100}
                          step={5}
                          onChange={setBgOpacity}
                          displayValue={`${bgOpacity}%`}
                        />
                        <SliderRow
                          label="Brightness"
                          value={bgBrightness}
                          min={20}
                          max={150}
                          step={5}
                          onChange={setBgBrightness}
                          displayValue={`${bgBrightness}%`}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Main content: sidebar + editor */}
        <div className="flex flex-1 overflow-hidden min-h-0">
          {/* Sidebar */}
          <div
            className="flex flex-col overflow-hidden shrink-0"
            style={{
              width: '15%',
              minWidth: '180px',
              maxWidth: '280px',
              backgroundColor: 'var(--zn-bg-secondary)',
              borderRight: '1px solid var(--zn-bg-elevated)',
            }}
          >
            <div className="p-3">
              <span
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: 'var(--zn-text-muted)' }}
              >
                Files
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-2">
              <div className="space-y-0.5">
                {['notes.md', 'todo.md', 'ideas.md'].map((file) => (
                  <div
                    key={file}
                    className="flex items-center gap-2 px-2 py-1.5 rounded text-sm cursor-default"
                    style={{ color: 'var(--zn-text-secondary)' }}
                  >
                    <FileText size={14} style={{ color: 'var(--zn-text-muted)' }} />
                    {file}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Editor */}
          <div className="flex-1 overflow-hidden min-h-0">
            <ZernoteEditor />
          </div>
        </div>
      </div>
    </div>
  );
}

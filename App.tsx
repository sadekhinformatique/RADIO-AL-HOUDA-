import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactPlayer from 'react-player';
import { RADIO_DATA, COLORS } from './constants';
import { getRadioFacts } from './services/geminiService';
import { RadioFact } from './types';
import Visualizer from './components/Visualizer';

const App: React.FC = () => {
  const [activeMedia, setActiveMedia] = useState<'radio' | 'tv'>('radio');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [isLoading, setIsLoading] = useState(false);
  const [facts, setFacts] = useState<RadioFact[]>([]);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);
  const [source, setSource] = useState<MediaElementAudioSourceNode | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    getRadioFacts().then(setFacts);
  }, []);

  const initAudio = useCallback(() => {
    if (!audioContext && audioRef.current) {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const src = ctx.createMediaElementSource(audioRef.current);
      src.connect(ctx.destination);
      setAudioContext(ctx);
      setSource(src);
      return ctx;
    }
    return audioContext;
  }, [audioContext]);

  const togglePlay = async () => {
    if (!audioRef.current) return;

    if (!isPlaying) {
      setIsLoading(true);
      const ctx = initAudio();
      if (ctx && ctx.state === 'suspended') {
        await ctx.resume();
      }

      try {
        if (audioRef.current) {
          audioRef.current.load();
          await audioRef.current.play();
          setIsPlaying(true);
        }
      } catch (error) {
        console.error("Playback error:", error);
        // Fallback: try to play again without visualizer if CORS is the issue
        // But for now, just log it.
      } finally {
        setIsLoading(false);
      }
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center p-4 md:p-8">
      {/* Header / Logo Section */}
      <header className="w-full max-w-4xl flex flex-col items-center mb-8">
        <div className="relative group">
          <div className={`absolute -inset-1.5 bg-gradient-to-r from-burkina-red via-burkina-yellow to-burkina-green rounded-full blur-md opacity-75 group-hover:opacity-100 transition duration-1000 ${isPlaying ? 'animate-pulse' : ''}`}></div>
          <img
            src={RADIO_DATA.logo}
            alt={RADIO_DATA.name}
            className="relative w-32 h-32 md:w-44 md:h-44 rounded-full shadow-2xl border-4 border-[#111] object-cover bg-white p-1"
          />
          <div className="absolute -bottom-2 -right-2 bg-burkina-yellow text-black font-bold px-3 py-1 rounded-full text-sm shadow-lg border-2 border-[#111]">
            {RADIO_DATA.frequency}
          </div>
        </div>

        <h1 className="mt-8 text-4xl md:text-5xl font-black text-burkina-yellow tracking-tighter drop-shadow-md">
          {RADIO_DATA.name.toUpperCase()}
        </h1>

        <div className="mt-2 flex flex-col items-center">
          <span className="text-burkina-green font-semibold tracking-[0.2em] text-sm uppercase text-center px-4">
            "{RADIO_DATA.slogan}"
          </span>
          <p className="text-neutral-500 text-center mt-3 max-w-lg text-sm italic">
            {RADIO_DATA.description}
          </p>
        </div>
      </header>

      {/* Main Player Card */}
      <main className="w-full max-w-xl bg-gradient-to-b from-neutral-900 to-neutral-950 rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-neutral-800 backdrop-blur-md">
        <div className="flex flex-col items-center gap-6">

          {/* Media Selector Tab */}
          <div className="w-full flex bg-black/40 p-1 rounded-2xl border border-white/5">
            <button 
              onClick={() => setActiveMedia('radio')}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${activeMedia === 'radio' ? 'bg-burkina-green text-white shadow-lg' : 'text-neutral-500 hover:text-white'}`}
            >
              <i className="fas fa-radio mr-2"></i> Radio
            </button>
            <button 
              onClick={() => {
                setActiveMedia('tv');
                if (isPlaying) togglePlay();
              }}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${activeMedia === 'tv' ? 'bg-burkina-red text-white shadow-lg' : 'text-neutral-500 hover:text-white'}`}
            >
              <i className="fas fa-tv mr-2"></i> TV Al Houda
            </button>
          </div>
          
          {/* Media Area */}
          <div className={`w-full bg-black/60 rounded-2xl flex items-center justify-center border border-white/5 relative overflow-hidden ${activeMedia === 'radio' ? 'p-4 min-h-[140px]' : 'aspect-video'}`}>
            {activeMedia === 'radio' ? (
              <>
                {isPlaying ? (
                  <Visualizer audioContext={audioContext} source={source} isPlaying={isPlaying} />
                ) : (
                  <div className="text-neutral-700 flex flex-col items-center animate-fade-in py-6">
                    <i className="fas fa-tower-broadcast text-4xl mb-3 opacity-20"></i>
                    <span className="text-xs font-bold uppercase tracking-[0.3em] opacity-40">En attente du direct</span>
                  </div>
                )}
                {/* Location Tag */}
                <div className="absolute top-2 right-3 text-[10px] uppercase font-bold text-neutral-600 tracking-widest z-10">
                  <i className="fas fa-location-dot mr-1 text-burkina-red"></i> {RADIO_DATA.location}
                </div>
              </>
            ) : (
              <ReactPlayer 
                url={RADIO_DATA.tvStreamUrl} 
                playing={true} 
                controls={true} 
                width="100%" 
                height="100%" 
                config={{ file: { forceHLS: true } }}
              />
            )}
          </div>

          {activeMedia === 'radio' && (
            <>
              {/* Controls */}
              <div className="flex items-center justify-center gap-10 w-full mt-2">
                <button
                  onClick={togglePlay}
                  disabled={isLoading}
                  className={`w-24 h-24 rounded-full flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-[0_10px_30px_rgba(0,0,0,0.3)] relative overflow-hidden group ${isPlaying ? 'bg-burkina-red' : 'bg-burkina-green'
                    } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  {isLoading ? (
                    <i className="fas fa-circle-notch fa-spin text-3xl"></i>
                  ) : isPlaying ? (
                    <i className="fas fa-pause text-3xl"></i>
                  ) : (
                    <i className="fas fa-play text-3xl ml-1"></i>
                  )}
                </button>
              </div>

              {/* Volume Control */}
              <div className="w-full flex flex-col gap-2 px-4 mt-2">
                <div className="flex justify-between text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
                  <span>Volume</span>
                  <span className="text-burkina-yellow">{Math.round(volume * 100)}%</span>
                </div>
                <div className="flex items-center gap-4 text-neutral-500">
                  <i className={`fas w-4 ${volume === 0 ? 'fa-volume-mute' : volume < 0.5 ? 'fa-volume-down' : 'fa-volume-up'}`}></i>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="flex-1 h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-burkina-yellow"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Hidden Audio Element */}
        <audio
          ref={audioRef}
          crossOrigin="anonymous"
          preload="auto"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={(e) => {
            const err = (e.target as HTMLAudioElement).error;
            console.error("Audio element error details:", {
              code: err?.code,
              message: err?.message
            });
          }}
        >
          <source src={RADIO_DATA.streamUrl} type="audio/mpeg" />
          <source src={RADIO_DATA.streamUrl.split('?')[0]} type="audio/mpeg" />
          <source src={RADIO_DATA.streamUrl.replace('radio.mp3', 'stream')} type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
      </main>

      {/* Information Section (Gemini Powered) */}
      <section className="w-full max-w-4xl mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {facts.length > 0 ? facts.map((fact, idx) => (
          <div key={idx} className="bg-neutral-900/40 p-6 rounded-3xl border border-white/5 hover:border-burkina-yellow/30 hover:bg-neutral-900/60 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-neutral-800 flex items-center justify-center mb-4 group-hover:bg-burkina-yellow/20 transition-colors">
              <i className="fas fa-star text-burkina-yellow text-sm"></i>
            </div>
            <h3 className="text-white font-bold mb-2 flex items-center gap-2">
              {fact.title}
            </h3>
            <p className="text-sm text-neutral-400 leading-relaxed font-medium">
              {fact.content}
            </p>
          </div>
        )) : (
          [1, 2, 3].map(i => (
            <div key={i} className="bg-neutral-900/40 p-6 rounded-3xl border border-white/5 animate-pulse h-40"></div>
          ))
        )}
      </section>

      {/* About Al Houda Sections */}
      <div className="w-full max-w-4xl mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Audience et impact */}
        <div className="bg-neutral-900/30 p-8 rounded-[2rem] border border-white/5 col-span-1 md:col-span-2 hover:bg-neutral-900/50 transition-colors">
          <h4 className="text-burkina-yellow font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2"><i className="fas fa-chart-line"></i> Audience et impact</h4>
          <p className="text-neutral-400 text-sm leading-relaxed mb-6">
            Selon l'étude Kantar (Africascope) de 2018 sur les audiences médias en Afrique, Al Houda Media figure parmi les médias les plus consommés au Burkina Faso.
          </p>
          <div className="flex flex-col md:flex-row gap-4 text-left">
            <div className="flex-1 bg-black/40 p-5 rounded-2xl border border-white/5">
              <div className="text-burkina-green font-bold text-xl mb-2 flex items-center gap-2"><i className="fas fa-radio text-sm"></i> Radio Al Houda</div>
              <div className="text-sm text-neutral-400">Classée <strong className="text-white">5ᵉ</strong> derrière Savane FM, Radio Oméga, RFI et Horizon FM.</div>
            </div>
            <div className="flex-1 bg-black/40 p-5 rounded-2xl border border-white/5">
              <div className="text-burkina-red font-bold text-xl mb-2 flex items-center gap-2"><i className="fas fa-tv text-sm"></i> TV Al Houda</div>
              <div className="text-sm text-neutral-400">Classée <strong className="text-white">9ᵉ</strong> derrière BF1, RTB, Novelas TV, Canal3 et Canal+ Sport.</div>
            </div>
          </div>
        </div>

        {/* Notre rédaction */}
        <div className="bg-neutral-900/30 p-8 rounded-[2rem] border border-white/5 hover:bg-neutral-900/50 transition-colors">
          <h4 className="text-burkina-yellow font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2"><i className="fas fa-users"></i> Notre rédaction</h4>
          <p className="text-neutral-400 text-sm leading-relaxed mb-6">
            Une rédaction multilingue pour répondre aux attentes des différentes communautés, avec des éditions régulières du journal :
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="px-4 py-1.5 bg-neutral-800 text-white rounded-full text-xs font-bold border border-white/10">Mooré</span>
            <span className="px-4 py-1.5 bg-neutral-800 text-white rounded-full text-xs font-bold border border-white/10">Arabe</span>
            <span className="px-4 py-1.5 bg-neutral-800 text-white rounded-full text-xs font-bold border border-white/10">Français</span>
            <span className="px-4 py-1.5 bg-neutral-900 text-neutral-500 border border-neutral-800 rounded-full text-xs font-semibold" title="En préparation">Dioula (en prép.)</span>
          </div>
        </div>

        {/* Comment nous suivre */}
        <div className="bg-neutral-900/30 p-8 rounded-[2rem] border border-white/5 hover:bg-neutral-900/50 transition-colors">
          <h4 className="text-burkina-yellow font-black uppercase tracking-widest text-xs mb-4 flex items-center gap-2"><i className="fas fa-satellite-dish"></i> Comment nous suivre</h4>
          <div className="grid grid-cols-2 gap-4 text-sm mt-2">
            <div>
              <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider opacity-70">Télévision</div>
              <ul className="text-neutral-400 space-y-2 text-sm font-medium">
                <li><i className="fas fa-tower-broadcast w-4 mr-1 text-xs"></i> TNT</li>
                <li><i className="fas fa-satellite w-4 mr-1 text-xs"></i> Canal+</li>
                <li className="text-xs mt-2 pt-2 border-t border-white/5 text-neutral-500">
                  <strong>Sat. Amos 17</strong><br />
                  12216 MHz / V / 30000
                </li>
              </ul>
            </div>
            <div>
              <div className="font-bold text-white mb-3 text-xs uppercase tracking-wider opacity-70">Internet</div>
              <ul className="text-neutral-400 space-y-2 text-sm font-medium">
                <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><i className="fab fa-facebook w-4 mr-1 text-xs"></i> Facebook</a></li>
                <li><a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><i className="fab fa-youtube w-4 mr-1 text-xs"></i> YouTube</a></li>
                <li><a href="https://alhoudamedia.bf" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors"><i className="fas fa-globe w-4 mr-1 text-xs"></i> Site web</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-20 mb-10 text-neutral-600 text-[10px] text-center flex flex-col gap-4 w-full max-w-4xl border-t border-white/5 pt-10">
        <div className="flex justify-center gap-8 mb-2">
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-burkina-yellow transition-colors text-lg"
            title="Radio Al Houda sur Facebook"
          >
            <i className="fab fa-facebook-f"></i>
          </a>
          <a
            href="#"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-burkina-red transition-colors text-lg"
            title="Chaîne TV Al Houda sur YouTube"
          >
            <i className="fab fa-youtube"></i>
          </a>
          <a
            href="https://alhoudamedia.bf"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-burkina-green transition-colors text-lg"
            title="Site web officiel"
          >
            <i className="fas fa-globe"></i>
          </a>
        </div>
        <div className="flex flex-col gap-1">
          <p className="font-bold uppercase tracking-widest">© {new Date().getFullYear()} AL HOUDA MEDIA</p>
          <p className="opacity-60 italic">"Média de référence pour les musulmans et attachés aux bonnes mœurs"</p>
        </div>
        <p className="flex items-center justify-center gap-2 mt-4 opacity-40">
          <span>La Voix de l'Islam</span>
          <span className="text-burkina-yellow">●</span>
          <span>Burkina Faso</span>
        </p>
      </footer>

      {/* Custom Global Styles */}
      <style>{`
        input[type=range]::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 14px;
          width: 14px;
          border-radius: 50%;
          background: #FCD116;
          cursor: pointer;
          box-shadow: 0 0 15px rgba(252, 209, 22, 0.5);
          border: 2px solid #000;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 1s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;

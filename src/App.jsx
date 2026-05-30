import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Volume2, VolumeX, ChevronRight, MessageCircle, Star, Smile, Sparkles, Gift, Gamepad2 } from 'lucide-react'
import confetti from 'canvas-confetti'
import './App.css'

// --- Web Audio Synth logic ---

let audioCtx = null;
let musicInterval = null;

const startBackgroundMusic = () => {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  
  const synthDelay = audioCtx.createDelay(1.0);
  synthDelay.delayTime.value = 0.45;
  const synthFeedback = audioCtx.createGain();
  synthFeedback.gain.value = 0.25;
  
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 650;
  
  const masterVolume = audioCtx.createGain();
  masterVolume.gain.value = 0.12;
  
  synthDelay.connect(synthFeedback);
  synthFeedback.connect(synthDelay);
  
  filter.connect(masterVolume);
  masterVolume.connect(audioCtx.destination);
  synthDelay.connect(filter);
  
  let step = 0;
  
  const playTone = (freq, time, duration) => {
    if (!audioCtx || audioCtx.state === 'suspended') return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.value = freq;
    
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.5, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
    
    osc.connect(gain);
    gain.connect(filter);
    gain.connect(synthDelay);
    
    osc.start(time);
    osc.stop(time + duration);
  };
  
  const chords = [
    [261.63, 329.63, 392.00, 493.88], // Cmaj7
    [220.00, 261.63, 329.63, 392.00], // Am7
    [174.61, 220.00, 261.63, 329.63], // Fmaj7
    [196.00, 246.94, 293.66, 392.00], // G7
  ];
  
  const scheduleNext = () => {
    const time = audioCtx.currentTime;
    const chordIndex = Math.floor(step / 8) % chords.length;
    const chord = chords[chordIndex];
    
    if (step % 8 === 0) {
      playTone(chord[0] / 2, time, 2.5);
    }
    
    if (step % 2 === 0) {
      const noteIndex = (step / 2) % chord.length;
      playTone(chord[noteIndex], time, 1.2);
    }
    
    step++;
  };
  
  musicInterval = setInterval(scheduleNext, 450);
};

const stopBackgroundMusic = () => {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
  if (audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
};

const playMeowSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    
    osc.type = 'triangle';
    const now = ctx.currentTime;
    
    osc.frequency.setValueAtTime(390, now);
    osc.frequency.exponentialRampToValueAtTime(720, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(460, now + 0.45);
    
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, now);
    filter.frequency.exponentialRampToValueAtTime(1500, now + 0.15);
    filter.Q.value = 4;
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.75, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.5);
  } catch (err) {
    console.warn("Meow play failed:", err);
  }
};

const playChimeSound = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    const now = ctx.currentTime;
    
    osc.frequency.setValueAtTime(550, now);
    osc.frequency.exponentialRampToValueAtTime(1100, now + 0.15);
    
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.6, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(now);
    osc.stop(now + 0.28);
  } catch (err) {
    console.warn("Chime synth failed:", err);
  }
};

// --- App main component ---

function App() {
  const [currentScreen, setCurrentScreen] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  const nextScreen = () => {
    setCurrentScreen(prev => prev + 1);
  };

  const prevScreen = () => {
    if (currentScreen > 0) {
      setCurrentScreen(prev => prev - 1);
    }
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      stopBackgroundMusic();
      setIsMusicPlaying(false);
    } else {
      startBackgroundMusic();
      setIsMusicPlaying(true);
    }
  };

  return (
    <div className="app-container">
      {/* Background decorations */}
      <div className="bg-decorations">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="floating-heart"
            initial={{ 
              bottom: -50, 
              left: `${Math.random() * 100}%`,
              opacity: 0,
              scale: 0.4 + Math.random() * 0.8
            }}
            animate={{ 
              bottom: '105%',
              opacity: [0, 0.5, 0.5, 0],
              x: Math.sin(i) * 60
            }}
            transition={{ 
              duration: 12 + Math.random() * 15,
              repeat: Infinity,
              delay: Math.random() * 15,
              ease: "linear"
            }}
          >
            <Heart size={15 + Math.random() * 25} fill="currentColor" />
          </motion.div>
        ))}
      </div>

      {/* Music Toggle */}
      <button className="music-toggle" onClick={toggleMusic} aria-label="Toggle Music">
        {isMusicPlaying ? <Volume2 size={24} /> : <VolumeX size={24} />}
      </button>

      {/* Screens Transition Panel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial={{ opacity: 0, scale: 0.93, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.05, y: -15 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="screen-content"
        >
          {renderScreen(currentScreen, nextScreen, prevScreen, isMusicPlaying, toggleMusic)}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function renderScreen(index, next, prev, isMusicPlaying, toggleMusic) {
  switch (index) {
    case 0: 
      return <WelcomeScreen next={next} isMusicPlaying={isMusicPlaying} toggleMusic={toggleMusic} />;
    case 1: 
      return <MemoryScreen next={next} prev={prev} />;
    case 2: 
      return <QuizScreen next={next} prev={prev} />;
    case 3: 
      return <BreakupScreen next={next} />;
    case 4:
      return <ReasonsScreen next={next} prev={prev} />;
    case 5: 
      return <AppreciationScreen next={next} prev={prev} />;
    case 6: 
      return <GameScreen next={next} prev={prev} />;
    case 7:
      return <KissScreen next={next} prev={prev} />;
    case 8: 
      return <MessageScreen next={next} prev={prev} />;
    case 9: 
      return <PromiseScreen next={next} prev={prev} />;
    case 10:
      return <CouponsScreen next={next} prev={prev} />;
    case 11: 
      return <FinalScreen />;
    default: 
      return null;
  }
}

// --- Individual Screens ---

function WelcomeScreen({ next, isMusicPlaying, toggleMusic }) {
  const handleStart = () => {
    if (!isMusicPlaying) {
      toggleMusic();
    }
    next();
  };

  return (
    <div className="glass-card">
      <img src="/kitty-wave.png" alt="Hello Kitty" className="kitty-gif" />
      <h1>Hey love… 🥺💗</h1>
      <p>Can I steal your 2 minutes?</p>
      <button className="btn btn-primary" style={{ marginTop: '25px' }} onClick={handleStart}>
        Okay fine… <ChevronRight size={18} />
      </button>
    </div>
  );
}

function MemoryScreen({ next, prev }) {
  const memories = [
    { title: "📸 Our first date", desc: "My heart was racing, but when you smiled, everything felt perfect." },
    { title: "🍦 The ice cream mess", desc: "You got vanilla ice cream on your cheek, and you looked so cute!" },
    { title: "🌙 Late night whispers", desc: "Talking about everything and nothing until the birds started chirping." },
    { title: "🧸 Sneaky tight hugs", desc: "When you hold me like you never want to let go." }
  ];

  return (
    <div className="glass-card">
      <img src="/kitty-wave.png" alt="Hello Kitty" className="kitty-gif" />
      <h2>Do you remember our happiest moments? 🐾💞</h2>
      <div className="memories-container">
        {memories.map((m, idx) => (
          <div key={idx} className="memory-card">
            <h4>{m.title}</h4>
            <p>{m.desc}</p>
          </div>
        ))}
      </div>
      <div className="nav-btns">
        <button className="btn btn-secondary" onClick={prev}>Back</button>
        <button className="btn btn-primary" onClick={next}>Yes I do ❤️</button>
      </div>
    </div>
  );
}

function QuizScreen({ next, prev }) {
  const [selected, setSelected] = useState(null);

  const handleSelect = (idx) => {
    setSelected(idx);
    if (idx === 2) {
      confetti({
        particleCount: 120,
        spread: 60,
        colors: ['#ff85a1', '#d6c6e7', '#ffffff']
      });
    }
  };

  return (
    <div className="glass-card">
      <img src="/kitty-think.png" alt="Hello Kitty Thinking" className="kitty-gif" />
      <h2>Quick Quiz! 🐾</h2>
      <p style={{ marginBottom: '20px' }}>What am I to you?</p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button 
          className={`btn ${selected === 0 ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleSelect(0)}
        >
          Annoying 😼
        </button>
        <button 
          className={`btn ${selected === 1 ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleSelect(1)}
        >
          Cute idiot 😺
        </button>
        <button 
          className={`btn ${selected === 2 ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => handleSelect(2)}
        >
          My whole world ❤️
        </button>
      </div>

      <AnimatePresence>
        {selected !== null && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }}
            style={{ marginTop: '20px' }}
          >
            {selected === 0 && <p>Hey! I am only annoying because I love you! 😹</p>}
            {selected === 1 && <p>Guilty as charged! 😸 But I'm YOUR idiot.</p>}
            {selected === 2 && <p style={{ color: '#ff85a1', fontWeight: 'bold' }}>And you are mine, forever! 😭💕</p>}
            <button className="btn btn-primary" style={{ marginTop: '15px', width: '100%' }} onClick={next}>
              Continue
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function BreakupScreen({ next }) {
  const [btnPos, setBtnPos] = useState({ top: '68%', left: '72%' });
  const [shake, setShake] = useState(false);

  const moveButton = (e) => {
    if (e) {
      if (e.type === 'touchstart') e.preventDefault();
    }
    
    playMeowSound();
    setShake(true);
    setTimeout(() => setShake(false), 500);

    const x = Math.random() * 55 + 20; 
    const y = Math.random() * 55 + 25; 
    setBtnPos({ top: `${y}%`, left: `${x}%` });
  };

  const handleNo = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });
    next();
  };

  return (
    <div className="glass-card" style={{ height: '420px', position: 'relative' }}>
      <img src="/kitty-sad.png" alt="Hello Kitty Sad" className="kitty-gif" style={{ maxHeight: '90px' }} />
      <h2 style={{ marginTop: '10px' }}>Are you really thinking of leaving me…?</h2>
      <p style={{ fontSize: '0.95rem' }}>Please think twice. My heart belongs to you.</p>
      
      <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'center', gap: '20px' }}>
        <button 
          className="btn btn-secondary" 
          onClick={handleNo}
          style={{ width: '130px', zIndex: 10 }}
        >
          No ❤️
        </button>
        
        <motion.button
          className={`btn btn-primary ${shake ? 'shake' : ''}`}
          animate={{ top: btnPos.top, left: btnPos.left }}
          style={{ 
            position: 'absolute',
            width: '100px',
            zIndex: 100 
          }}
          onMouseEnter={moveButton}
          onTouchStart={moveButton}
          onClick={(e) => {
             e.preventDefault();
             moveButton();
          }}
        >
          Yes 😔
        </motion.button>
      </div>
      <p style={{ position: 'absolute', bottom: '15px', width: '80%', left: '10%', fontSize: '0.78rem', opacity: 0.65 }}>
        ( Hint: The 'Yes' button won't cooperate! )
      </p>
    </div>
  );
}

function ReasonsScreen({ next, prev }) {
  const [activeReason, setActiveReason] = useState(null);

  const reasons = [
    { label: "🌸 Your sweet smile", text: "It literally lights up my whole universe, no matter how bad my day is." },
    { label: "🧸 Your warm support", text: "You always stand by me and make me feel like I can conquer anything." },
    { label: "💫 How cute you are", text: "Even when you are grumpy or teasing me, you are the absolute cutest person alive." }
  ];

  return (
    <div className="glass-card">
      <img src="/kitty-love.png" alt="Hello Kitty Love" className="kitty-gif" />
      <h2>Why you're my favorite... 💖</h2>
      <p style={{ fontSize: '0.95rem', marginBottom: '15px' }}>Tap below to reveal why I adore you:</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
        {reasons.map((r, idx) => (
          <button 
            key={idx}
            className="reason-card-btn"
            onClick={() => setActiveReason(idx)}
          >
            <strong>{r.label}</strong>
            {activeReason === idx && (
              <motion.p 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                style={{ fontSize: '0.88rem', color: '#8e5d52', marginTop: '6px', fontWeight: '400' }}
              >
                {r.text}
              </motion.p>
            )}
          </button>
        ))}
      </div>

      <div className="nav-btns" style={{ marginTop: '20px' }}>
        <button className="btn btn-secondary" onClick={prev}>Back</button>
        <button className="btn btn-primary" onClick={next}>Keep reading ❤️</button>
      </div>
    </div>
  );
}

function AppreciationScreen({ next, prev }) {
  return (
    <div className="glass-card">
      <img src="/kitty-love.png" alt="Hello Kitty" className="kitty-gif" />
      <h2>I know I’m not perfect…</h2>
      <p style={{ fontSize: '1.1rem', margin: '15px 0' }}>
        “...but I love you more than my mistakes 💗”
      </p>
      <ul style={{ textAlign: 'left', listStyle: 'none', padding: 0, margin: '20px 0', fontSize: '0.95rem' }}>
        <li style={{ marginBottom: '10px' }}>✨ You bring color to my dark days.</li>
        <li style={{ marginBottom: '10px' }}>✨ Your voice is my favorite sound.</li>
        <li style={{ marginBottom: '10px' }}>✨ I promise to work hard on my flaws just for us.</li>
      </ul>
      <div className="nav-btns">
        <button className="btn btn-secondary" onClick={prev}>Back</button>
        <button className="btn btn-primary" onClick={next}>Next Screen 🌸</button>
      </div>
    </div>
  );
}

function GameScreen({ next, prev }) {
  const [score, setScore] = useState(0);
  const [targetPos, setTargetPos] = useState({ x: 50, y: 50 });

  const moveHeart = () => {
    setScore(s => s + 1);
    setTargetPos({
      x: Math.random() * 70 + 15,
      y: Math.random() * 55 + 25
    });
  };

  return (
    <div className="glass-card" style={{ height: '420px', position: 'relative', overflow: 'hidden' }}>
      <img src="/kitty-wave.png" alt="Hello Kitty" className="kitty-gif" style={{ maxHeight: '80px' }} />
      <h2>Catch the kitty hearts 🐾</h2>
      <p>Tap the floating hearts to fill my love gauge!</p>
      <p style={{ fontWeight: 'bold', color: '#ff85a1', marginTop: '5px' }}>Hearts caught: {score}/5</p>

      {score < 5 ? (
        <motion.div
          animate={{ left: `${targetPos.x}%`, top: `${targetPos.y}%` }}
          transition={{ type: 'spring', damping: 9, stiffness: 120 }}
          style={{ 
            position: 'absolute', 
            cursor: 'pointer',
            fontSize: '3rem',
            transform: 'translate(-50%, -50%)',
            userSelect: 'none'
          }}
          onClick={moveHeart}
          onTouchStart={(e) => { e.preventDefault(); moveHeart(); }}
        >
          💖
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }} 
          animate={{ opacity: 1, scale: 1 }} 
          style={{ marginTop: '30px' }}
        >
          <h3>You caught my love 😭💖</h3>
          <p>My heart has been fully recharged by you!</p>
          <button className="btn btn-primary" style={{ marginTop: '20px', width: '100%' }} onClick={next}>
            Aww, next!
          </button>
        </motion.div>
      )}
    </div>
  );
}

function KissScreen({ next, prev }) {
  const [kisses, setKisses] = useState([]);
  const cardRef = useRef(null);

  const handleTap = (e) => {
    if (!cardRef.current) return;
    playChimeSound();
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX || e.touches?.[0]?.clientX) - rect.left;
    const y = (e.clientY || e.touches?.[0]?.clientY) - rect.top;
    
    const newKiss = {
      id: Math.random(),
      x,
      y,
      emoji: ['😘', '💖', '😽', '❤️', '💋'][Math.floor(Math.random() * 5)]
    };
    
    setKisses(prev => [...prev, newKiss]);
    
    setTimeout(() => {
      setKisses(prev => prev.filter(k => k.id !== newKiss.id));
    }, 850);
  };

  return (
    <div 
      className="glass-card" 
      style={{ height: '420px', position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
      ref={cardRef}
      onClick={handleTap}
      onTouchStart={handleTap}
    >
      <div style={{ pointerEvents: 'none' }}>
        <img src="/kitty-kiss.png" alt="Hello Kitty Kiss" className="kitty-gif" />
        <h2>Send Me Kisses! 😽💕</h2>
        <p>Tap anywhere inside this card to shower me with virtual hugs and kisses!</p>
        <p style={{ fontSize: '0.85rem', color: '#ff85a1', marginTop: '15px' }}>
          ( Taps: {kisses.length} )
        </p>
      </div>

      {kisses.map(k => (
        <span 
          key={k.id} 
          className="kiss-particle"
          style={{ left: `${k.x}px`, top: `${k.y}px` }}
        >
          {k.emoji}
        </span>
      ))}

      <button 
        className="btn btn-primary" 
        style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', width: '85%' }}
        onClick={(e) => {
          e.stopPropagation();
          next();
        }}
      >
        Sweet... next screen! ➔
      </button>
    </div>
  );
}

function MessageScreen({ next, prev }) {
  return (
    <div className="glass-card" style={{ height: '420px' }}>
      <div className="petals-container">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i} 
            className="petal" 
            style={{ 
              left: `${Math.random() * 100}%`, 
              animationDelay: `${i * 1.5}s`,
              width: `${10 + Math.random() * 8}px`,
              height: `${10 + Math.random() * 8}px`
            }} 
          />
        ))}
      </div>
      
      <div style={{ position: 'relative', zIndex: 2 }}>
        <img src="/kitty-sad.png" alt="Hello Kitty Sorry" className="kitty-gif" />
        <h2>If I ever hurt you...</h2>
        <p style={{ fontStyle: 'italic', color: '#8e5d52', marginTop: '10px' }}>
          “...it was never my intention. You are the best thing that ever happened to me.”
        </p>
        <div className="nav-btns" style={{ marginTop: '30px' }}>
          <button className="btn btn-secondary" onClick={prev}>Back</button>
          <button className="btn btn-primary" onClick={next}>I understand 🤝</button>
        </div>
      </div>
    </div>
  );
}

function PromiseScreen({ next, prev }) {
  return (
    <div className="glass-card">
      <img src="/kitty-love.png" alt="Hello Kitty Promise" className="kitty-gif" />
      <h2>My Promise to You 🤝</h2>
      <ul style={{ textAlign: 'left', listStyle: 'none', padding: 0, margin: '20px 0', fontSize: '0.95rem' }}>
        <li style={{ marginBottom: '8px' }}>🌸 I promise to listen to you and prioritize your feelings.</li>
        <li style={{ marginBottom: '8px' }}>🌸 I promise to communicate better instead of shutting down.</li>
        <li style={{ marginBottom: '8px' }}>🌸 I promise to cherish you every single day.</li>
      </ul>
      <p style={{ fontWeight: '600' }}>“I promise to understand you more, not lose you.”</p>
      
      <div className="nav-btns">
        <button className="btn btn-secondary" onClick={prev}>Back</button>
        <button className="btn btn-primary" onClick={next}>Give me one chance? 🥺</button>
      </div>
    </div>
  );
}

function CouponsScreen({ next, prev }) {
  const [redeemed, setRedeemed] = useState([false, false, false]);

  const handleRedeem = (idx) => {
    if (redeemed[idx]) return;
    const nextState = [...redeemed];
    nextState[idx] = true;
    setRedeemed(nextState);
    
    playChimeSound();
    confetti({
      particleCount: 80,
      spread: 50,
      colors: ['#ff85a1', '#ffd166', '#ffffff']
    });
  };

  const couponItems = [
    { title: "🍦 Free Ice Cream Treat", desc: "Redeemable anytime for a sweet ice cream date!" },
    { title: "🧸 Unlimited Warm Squeeze Hugs", desc: "No questions asked, instant comfort hug." },
    { title: "🤐 Win Any Single Argument", desc: "Use this card to automatically win any silly fight!" }
  ];

  return (
    <div className="glass-card">
      <img src="/kitty-gift.png" alt="Hello Kitty Gift" className="kitty-gif" style={{ maxHeight: '90px' }} />
      <h2>Your Love Coupons 🎟️✨</h2>
      <p style={{ fontSize: '0.88rem' }}>Click a coupon to redeem it instantly!</p>

      <div className="coupons-grid">
        {couponItems.map((c, idx) => (
          <div 
            key={idx} 
            className={`coupon-ticket ${redeemed[idx] ? 'redeemed' : ''}`}
            onClick={() => handleRedeem(idx)}
          >
            <span className="coupon-badge">
              {redeemed[idx] ? 'Redeemed! ❤️' : 'REDEEM'}
            </span>
            <h4 style={{ color: redeemed[idx] ? '#888' : '#ff85a1', fontSize: '0.92rem' }}>
              {c.title}
            </h4>
            <p style={{ fontSize: '0.8rem', marginTop: '4px', color: redeemed[idx] ? '#aaa' : '#666' }}>
              {c.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="nav-btns" style={{ marginTop: '10px' }}>
        <button className="btn btn-secondary" onClick={prev}>Back</button>
        <button className="btn btn-primary" onClick={next}>Aww, thanks! ❤️</button>
      </div>
    </div>
  );
}

function FinalScreen() {
  const [sparkles, setSparkles] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => {
      const newSparkles = [...Array(12)].map((_, i) => ({
        id: Math.random(),
        x: Math.random() * 80 + 10,
        y: Math.random() * 40 + 10,
        tx: `${(Math.random() - 0.5) * 120}px`,
        ty: `${(Math.random() - 0.5) * 120}px`,
        color: ['#ff85a1', '#b19cd9', '#ffd166', '#4cc9f0'][Math.floor(Math.random() * 4)]
      }));
      setSparkles(newSparkles);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  const handleWhatsApp = () => {
    window.open('https://wa.me/923110376185?text=I%20forgive%20you%20silly%20cat!%20%E2%9D%A4%EF%B8%8F%20Let\'s%20hug%20it%20out.');
  };

  const handleCall = () => {
    window.open('tel:03110376185');
  };

  return (
    <div className="glass-card" style={{ height: '425px' }}>
      <div className="fireworks-container">
        {sparkles.map(s => (
          <div 
            key={s.id} 
            className="firework-spark" 
            style={{ 
              left: `${s.x}%`, 
              top: `${s.y}%`, 
              backgroundColor: s.color,
              '--tx': s.tx,
              '--ty': s.ty
            }} 
          />
        ))}
      </div>

      <img src="/kitty-kiss.png" alt="Hello Kitty" className="kitty-gif" />
      <h2 style={{ fontSize: '1.45rem', marginTop: '10px' }}>You are my favorite person in every universe 🐾💖</h2>
      <p style={{ fontSize: '0.95rem', marginTop: '10px' }}>
        Thank you for being my anchor, my partner, and my love. Let's make it work, together.
      </p>

      <div style={{ marginTop: '25px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button 
          className="btn btn-primary"
          onClick={handleWhatsApp}
        >
          Message me on WhatsApp 💌
        </button>
        <button 
          className="btn btn-secondary"
          onClick={handleCall}
        >
          Call Me Now 📞
        </button>
        <button 
          className="btn btn-secondary"
          style={{ fontSize: '0.9rem', padding: '0.5rem' }}
          onClick={() => window.location.reload()}
        >
          Watch Again 🔄
        </button>
      </div>
    </div>
  );
}

export default App

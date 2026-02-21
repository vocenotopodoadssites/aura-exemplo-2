/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'motion/react';
import { Droplets, Wind, Sparkles, ArrowRight, Instagram, Twitter, Facebook, Menu, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from './lib/utils';

// --- Components ---

interface BubbleProps {
  delay?: number;
  size?: number;
  left?: string;
}

const Bubble: React.FC<BubbleProps> = ({ delay = 0, size = 20, left = '50%' }) => (
  <motion.div
    initial={{ y: '110vh', opacity: 0, scale: 0 }}
    animate={{ 
      y: '-10vh', 
      opacity: [0, 1, 1, 0],
      scale: [0, 1, 1.2, 0.8],
      x: [0, 20, -20, 10]
    }}
    transition={{ 
      duration: 5 + Math.random() * 5, 
      delay, 
      repeat: Infinity,
      ease: "linear"
    }}
    className="absolute rounded-full border border-white/30 bg-white/10 backdrop-blur-sm pointer-events-none"
    style={{ width: size, height: size, left }}
  />
);

const CapOpener = ({ onOpen }: { onOpen: () => void }) => {
  const [rotation, setRotation] = useState(0);
  const [isOpening, setIsOpening] = useState(false);
  const lastAngle = useRef<number | null>(null);
  const totalRotation = useRef(0);
  const REQUIRED_ROTATION = 720; // 2 full turns

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (isOpening) return;
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    const angle = Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI);
    
    if (lastAngle.current !== null) {
      let delta = angle - lastAngle.current;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      
      // We only want clockwise rotation (positive delta)
      if (delta > 0) {
        totalRotation.current += delta;
        setRotation(totalRotation.current);
        
        if (totalRotation.current >= REQUIRED_ROTATION) {
          triggerOpen();
        }
      }
    }
    lastAngle.current = angle;
  };

  const triggerOpen = () => {
    setIsOpening(true);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#e63946', '#ffffff', '#a8dadc'],
      scalar: 1.2,
      gravity: 0.8
    });
    setTimeout(onOpen, 1500);
  };

  const progress = Math.min(totalRotation.current / REQUIRED_ROTATION, 1);

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-soda-dark overflow-hidden"
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseUp={() => { lastAngle.current = null; }}
      onTouchEnd={() => { lastAngle.current = null; }}
    >
      {/* Background Bubbles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <Bubble key={i} delay={i * 0.5} size={10 + Math.random() * 30} left={`${Math.random() * 100}%`} />
      ))}

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 px-6"
      >
        <h2 className="font-serif italic text-white/60 text-xl mb-2">O Ritual da Refrescância</h2>
        <h1 className="font-sans font-extrabold text-white text-5xl md:text-7xl tracking-tighter">
          GIRE PARA <span className="text-soda-red">LIBERAR</span>
        </h1>
        <p className="text-white/40 mt-4 font-mono text-sm uppercase tracking-widest">
          Gire a tampa no sentido horário para entrar na Aura
        </p>
      </motion.div>

      <div className="relative group cursor-grab active:cursor-grabbing">
        {/* Progress Ring */}
        <svg className="absolute -inset-12 w-[calc(100%+96px)] h-[calc(100%+96px)] -rotate-90 pointer-events-none">
          <circle
            cx="50%"
            cy="50%"
            r="140"
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="4"
          />
          <motion.circle
            cx="50%"
            cy="50%"
            r="140"
            fill="none"
            stroke="#e63946"
            strokeWidth="4"
            strokeDasharray="880"
            animate={{ strokeDashoffset: 880 - (880 * progress) }}
            transition={{ type: 'spring', damping: 20 }}
          />
        </svg>

        {/* The Cap */}
        <motion.div
          animate={{ 
            rotate: rotation,
            scale: isOpening ? 1.5 : 1,
            y: isOpening ? -500 : 0,
            opacity: isOpening ? 0 : 1
          }}
          transition={{ 
            rotate: { type: 'spring', damping: 25, stiffness: 200 },
            y: { duration: 1, ease: "easeIn" },
            opacity: { duration: 0.5, delay: 0.5 }
          }}
          className="w-64 h-64 rounded-full bg-soda-red shadow-[0_0_50px_rgba(230,57,70,0.4)] flex items-center justify-center relative overflow-hidden border-8 border-white/10"
        >
          {/* Cap Ridges */}
          {Array.from({ length: 24 }).map((_, i) => (
            <div 
              key={i}
              className="absolute w-1 h-8 bg-black/20"
              style={{ 
                transform: `rotate(${i * 15}deg) translateY(-120px)`
              }}
            />
          ))}
          
          <div className="text-center z-10">
            <span className="font-serif italic text-white text-4xl font-black tracking-tighter block">Aura</span>
            <span className="text-white/50 font-mono text-[10px] uppercase tracking-[0.3em]">Refrigerante Premium</span>
          </div>

          {/* Shine effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
        </motion.div>
      </div>

      {/* Instruction hint */}
      <motion.div 
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="mt-16 flex items-center gap-3 text-white/30"
      >
        <div className="w-12 h-[1px] bg-white/20" />
        <span className="font-mono text-xs uppercase tracking-widest">Continue Girando</span>
        <div className="w-12 h-[1px] bg-white/20" />
      </motion.div>
    </div>
  );
};

const Navbar = () => (
  <nav className="fixed top-0 left-0 right-0 z-40 px-6 py-8 flex justify-between items-center">
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-soda-red rounded-full flex items-center justify-center">
        <span className="text-white font-serif italic font-bold text-sm">A</span>
      </div>
      <span className="font-serif italic font-black text-2xl tracking-tighter text-soda-dark">Aura</span>
    </div>
    
    <div className="hidden md:flex items-center gap-12 font-sans font-semibold text-sm uppercase tracking-widest text-soda-dark/60">
      <a href="#" className="hover:text-soda-red transition-colors">A Fonte</a>
      <a href="#" className="hover:text-soda-red transition-colors">Sabores</a>
      <a href="#" className="hover:text-soda-red transition-colors">Sustentabilidade</a>
      <a href="#" className="hover:text-soda-red transition-colors">Loja</a>
    </div>

    <button className="p-2 bg-soda-dark text-white rounded-full hover:bg-soda-red transition-colors">
      <Menu size={20} />
    </button>
  </nav>
);

const Hero = () => {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 px-6 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vh] bg-radial from-soda-accent/20 to-transparent pointer-events-none" />
      
      <div className="grid md:grid-cols-2 gap-12 items-center max-w-7xl w-full relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <span className="font-mono text-xs uppercase tracking-[0.4em] text-soda-red font-bold mb-4 block">
            Artesanal e Natural
          </span>
          <h1 className="font-sans font-extrabold text-7xl md:text-9xl leading-[0.85] tracking-tighter text-soda-dark mb-8">
            ESSÊNCIA <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-soda-red to-orange-500">PURA.</span>
          </h1>
          <p className="text-lg text-soda-dark/70 max-w-md mb-10 leading-relaxed">
            Experimente a sinfonia da água filtrada pelas montanhas e botânicos orgânicos. Aura não é apenas uma bebida; é um despertar sensorial.
          </p>
          
          <div className="flex flex-wrap gap-4">
            <button className="px-8 py-4 bg-soda-dark text-white rounded-full font-bold flex items-center gap-3 group hover:bg-soda-red transition-all hover:scale-105">
              Explorar Sabores <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 border-2 border-soda-dark/10 rounded-full font-bold hover:bg-soda-dark/5 transition-all">
              Nossa História
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1, type: 'spring' }}
          className="relative flex justify-center"
        >
          {/* Animated Bottle with Liquid Effect */}
          <div className="relative w-64 md:w-80 aspect-[1/2] animate-float">
            <div className="absolute inset-0 bg-white/10 backdrop-blur-md rounded-[40px] shadow-2xl overflow-hidden border border-white/20">
              {/* Liquid Level */}
              <motion.div 
                animate={{ 
                  height: ['70%', '75%', '70%'],
                  borderRadius: ['0% 0% 40px 40px', '5% 5% 40px 40px', '0% 0% 40px 40px']
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-soda-red to-orange-500 opacity-90"
              >
                {/* Internal Bubbles */}
                {Array.from({ length: 10 }).map((_, i) => (
                  <motion.div 
                    key={i}
                    animate={{ y: [-20, -200], opacity: [0, 1, 0] }}
                    transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2 }}
                    className="absolute w-2 h-2 bg-white/40 rounded-full"
                    style={{ left: `${Math.random() * 100}%`, bottom: '0%' }}
                  />
                ))}
              </motion.div>

              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full text-center">
                <span className="font-serif italic text-white/40 text-8xl font-black block select-none">Aura</span>
              </div>
            </div>
            {/* Cap */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-20 h-8 bg-soda-red border-b-4 border-black/20 rounded-t-lg" />
          </div>
          
          {/* Floating Abstract Accents */}
          <motion.div 
            animate={{ y: [0, -20, 0], rotate: [0, 15, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute -top-10 -right-10 w-32 h-32 bg-orange-400 rounded-full blur-2xl opacity-40"
          />
          <motion.div 
            animate={{ y: [0, 20, 0], rotate: [0, -15, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 5, repeat: Infinity, delay: 1 }}
            className="absolute -bottom-10 -left-10 w-40 h-40 bg-soda-red rounded-full blur-3xl opacity-20"
          />
        </motion.div>
      </div>

      {/* Stats Bar */}
      <div className="absolute bottom-12 left-0 right-0 flex justify-center">
        <div className="glass-morphism px-12 py-6 rounded-3xl flex gap-16 items-center">
          <div className="text-center">
            <span className="block text-2xl font-bold text-soda-dark">0%</span>
            <span className="text-[10px] uppercase tracking-widest text-soda-dark/40 font-bold">Açúcar</span>
          </div>
          <div className="w-[1px] h-8 bg-soda-dark/10" />
          <div className="text-center">
            <span className="block text-2xl font-bold text-soda-dark">100%</span>
            <span className="text-[10px] uppercase tracking-widest text-soda-dark/40 font-bold">Orgânico</span>
          </div>
          <div className="w-[1px] h-8 bg-soda-dark/10" />
          <div className="text-center">
            <span className="block text-2xl font-bold text-soda-dark">∞</span>
            <span className="text-[10px] uppercase tracking-widest text-soda-dark/40 font-bold">Refrescância</span>
          </div>
        </div>
      </div>
    </section>
  );
};

const FeatureCard = ({ icon: Icon, title, description, delay }: { icon: any, title: string, description: string, delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    viewport={{ once: true }}
    className="p-10 rounded-[40px] bg-white border border-soda-dark/5 hover:border-soda-red/20 transition-all hover:shadow-xl group"
  >
    <div className="w-16 h-16 rounded-2xl bg-soda-accent/10 flex items-center justify-center text-soda-dark mb-8 group-hover:bg-soda-red group-hover:text-white transition-colors">
      <Icon size={32} />
    </div>
    <h3 className="text-2xl font-bold mb-4 text-soda-dark">{title}</h3>
    <p className="text-soda-dark/60 leading-relaxed">{description}</p>
  </motion.div>
);

const Features = () => (
  <section className="py-32 px-6 bg-white">
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-20">
        <h2 className="font-serif italic text-soda-red text-2xl mb-4">Por que Aura?</h2>
        <h3 className="font-sans font-extrabold text-5xl md:text-6xl tracking-tighter text-soda-dark">
          CRIADO PARA OS <br /> OUSADOS E CONSCIENTES.
        </h3>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8">
        <FeatureCard 
          icon={Droplets}
          title="Pureza Alpina"
          description="Vinda de geleiras antigas, nossa água passa por um processo natural de filtragem de 50 anos através de rochas vulcânicas."
          delay={0.1}
        />
        <FeatureCard 
          icon={Wind}
          title="Micro-Bolhas"
          description="Nosso processo único de carbonatação cria bolhas menores e mais sedosas que dançam no paladar sem agredir."
          delay={0.2}
        />
        <FeatureCard 
          icon={Sparkles}
          title="Botânicos Selvagens"
          description="Colhemos ervas e frutas raras de fazendas sustentáveis para criar sabores que você não encontrará em outro lugar."
          delay={0.3}
        />
      </div>
    </div>
  </section>
);

const FlavorShowcase = () => {
  const flavors = [
    { name: 'Laranja Sanguínea', color: 'from-orange-500 to-red-600', accent: 'bg-orange-500' },
    { name: 'Lavanda Selvagem', color: 'from-purple-500 to-indigo-600', accent: 'bg-purple-500' },
    { name: 'Gengibre da Meia-Noite', color: 'from-amber-700 to-yellow-900', accent: 'bg-amber-700' },
    { name: 'Menta Ártica', color: 'from-emerald-400 to-cyan-600', accent: 'bg-emerald-400' },
  ];

  return (
    <section className="py-32 px-6 bg-soda-dark text-white overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
          <div>
            <h2 className="font-serif italic text-soda-accent text-2xl mb-4">A Coleção</h2>
            <h3 className="font-sans font-extrabold text-5xl md:text-7xl tracking-tighter">
              ALÉM DO <br /> COMUM.
            </h3>
          </div>
          <p className="text-white/50 max-w-sm mb-2">
            Cada sabor é uma obra-prima de tiragem limitada, projetada para combinar perfeitamente com seus momentos mais memoráveis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {flavors.map((flavor, i) => (
            <motion.div
              key={flavor.name}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              viewport={{ once: true }}
              className="relative aspect-[3/4] rounded-[40px] overflow-hidden group cursor-pointer border border-white/10"
            >
              {/* Animated Gradient Background instead of Image */}
              <motion.div 
                animate={{ 
                  scale: [1, 1.2, 1],
                  rotate: [0, 5, 0]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className={cn("absolute inset-0 bg-gradient-to-br opacity-40 group-hover:opacity-60 transition-opacity duration-500", flavor.color)} 
              />
              
              {/* Liquid Pattern */}
              <div className="absolute inset-0 flex items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity">
                <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent animate-pulse" />
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-8 left-8">
                <span className="font-mono text-[10px] uppercase tracking-widest text-white/60 mb-2 block">Edição 0{i+1}</span>
                <h4 className="text-2xl font-bold">{flavor.name}</h4>
              </div>
              <div className={cn("absolute top-8 right-8 w-4 h-4 rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)]", flavor.accent)} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="bg-soda-light py-20 px-6 border-t border-soda-dark/5">
    <div className="max-w-7xl mx-auto">
      <div className="grid md:grid-cols-4 gap-12 mb-20">
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-soda-red rounded-full flex items-center justify-center">
              <span className="text-white font-serif italic font-bold text-lg">A</span>
            </div>
            <span className="font-serif italic font-black text-3xl tracking-tighter text-soda-dark">Aura</span>
          </div>
          <p className="text-soda-dark/50 max-w-md text-lg leading-relaxed">
            Redefinindo a refrescância através da natureza e da arte. Junte-se a nós em nossa missão de hidratar o mundo, um gole consciente de cada vez.
          </p>
        </div>
        
        <div>
          <h4 className="font-bold text-soda-dark mb-6 uppercase tracking-widest text-xs">Navegação</h4>
          <ul className="space-y-4 text-soda-dark/60 font-medium">
            <li><a href="#" className="hover:text-soda-red transition-colors">Nosso Ethos</a></li>
            <li><a href="#" className="hover:text-soda-red transition-colors">Atacado</a></li>
            <li><a href="#" className="hover:text-soda-red transition-colors">Imprensa</a></li>
            <li><a href="#" className="hover:text-soda-red transition-colors">Carreiras</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-soda-dark mb-6 uppercase tracking-widest text-xs">Conecte-se</h4>
          <div className="flex gap-4">
            <a href="#" className="w-12 h-12 rounded-full border border-soda-dark/10 flex items-center justify-center hover:bg-soda-dark hover:text-white transition-all">
              <Instagram size={20} />
            </a>
            <a href="#" className="w-12 h-12 rounded-full border border-soda-dark/10 flex items-center justify-center hover:bg-soda-dark hover:text-white transition-all">
              <Twitter size={20} />
            </a>
            <a href="#" className="w-12 h-12 rounded-full border border-soda-dark/10 flex items-center justify-center hover:bg-soda-dark hover:text-white transition-all">
              <Facebook size={20} />
            </a>
          </div>
        </div>
      </div>

      <div className="pt-12 border-t border-soda-dark/5 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-soda-dark/40 text-sm font-mono">
          © 2026 AURA SODA CO. TODOS OS DIREITOS RESERVADOS.
        </p>
        <div className="flex gap-8 text-soda-dark/40 text-sm font-mono">
          <a href="#" className="hover:text-soda-dark transition-colors">Política de Privacidade</a>
          <a href="#" className="hover:text-soda-dark transition-colors">Termos de Serviço</a>
        </div>
      </div>
    </div>
  </footer>
);

// --- Main App ---

export default function App() {
  const [hasOpened, setHasOpened] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (hasOpened) {
      // Small delay to let the "pop" animation finish
      const timer = setTimeout(() => setShowContent(true), 800);
      return () => clearTimeout(timer);
    }
  }, [hasOpened]);

  return (
    <div className="font-sans selection:bg-soda-red selection:text-white">
      <AnimatePresence mode="wait">
        {!showContent ? (
          <motion.div key="opener" exit={{ opacity: 0, scale: 1.1 }} transition={{ duration: 1 }}>
            <CapOpener onOpen={() => setHasOpened(true)} />
          </motion.div>
        ) : (
          <motion.main
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
            className="bg-soda-light"
          >
            <Navbar />
            <Hero />
            <Features />
            <FlavorShowcase />
            
            {/* Immersive Quote Section */}
            <section className="py-40 px-6 relative overflow-hidden bg-soda-red text-white text-center">
              <div className="absolute inset-0 opacity-10">
                {Array.from({ length: 30 }).map((_, i) => (
                  <Bubble key={i} delay={i * 0.3} size={20 + Math.random() * 40} left={`${Math.random() * 100}%`} />
                ))}
              </div>
              <div className="max-w-4xl mx-auto relative z-10">
                <motion.h2 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1 }}
                  className="font-serif italic text-5xl md:text-8xl font-black leading-tight tracking-tighter"
                >
                  "A refrescância é a <br /> ponte entre o <br /> corpo e a alma."
                </motion.h2>
                <div className="mt-12 w-20 h-[2px] bg-white/30 mx-auto" />
                <p className="mt-8 font-mono text-sm uppercase tracking-[0.5em] text-white/60">A Filosofia Aura</p>
              </div>
            </section>

            <Footer />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}

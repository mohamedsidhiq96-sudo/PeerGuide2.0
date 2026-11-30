import { useRef, useEffect } from 'react';

const TicketScene = () => {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const animationRef = useRef(0);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cards = [
    { x: 0.19, y: 0.22, z: 0.20, rotate: -0.18, color: '#f3c747', text: ['NEEDS A HAND', 'Firebase deploy', 'is failing'], detail: 'WEB DEV · HIGH' },
    { x: 0.68, y: 0.46, z: 0.61, rotate: 0.14, color: '#f8f3e7', text: ['CLAIMED', 'Need a second set', 'of eyes on SQL'], detail: 'DATABASES · MAYA R.' },
    { x: 0.34, y: 0.68, z: 0.42, rotate: -0.035, color: '#ec513b', text: ['RESOLVED', 'React state issue,', 'finally untangled'], detail: '+ 8 CREDITS', dark: true },
  ];

  useEffect(() => {
    if (!canvasRef.current || reduceMotion) return;

    const canvas = canvasRef.current;
    const scene = canvas.closest('[data-scene-wrap]');
    const context = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    const target = { x: 0, y: 0 };
    const view = { x: 0, y: 0 };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = scene.clientWidth;
      height = scene.clientHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const drawCard = (card) => {
      const scale = 0.69 + card.z * 0.58;
      const cardWidth = Math.min(220, width * 0.42) * scale;
      const cardHeight = cardWidth * 0.70;
      const cx = card.x * width + view.x * (1 - card.z) * 43;
      const cy = card.y * height + view.y * (1 - card.z) * 33;
      context.save();
      context.translate(cx, cy);
      context.rotate(card.rotate + view.x * 0.035 * (1 - card.z));
      context.translate(-cardWidth / 2, -cardHeight / 2);
      context.fillStyle = 'rgba(14, 32, 37, 0.22)';
      context.fillRect(9, 12, cardWidth, cardHeight);
      context.fillStyle = card.color;
      context.fillRect(0, 0, cardWidth, cardHeight);
      context.strokeStyle = card.dark ? 'rgba(248,243,231,0.35)' : 'rgba(23,48,55,0.55)';
      context.lineWidth = 1;
      context.strokeRect(0.5, 0.5, cardWidth - 1, cardHeight - 1);
      context.fillStyle = card.dark ? '#f8f3e7' : '#173037';
      context.font = `${Math.max(7, cardWidth * 0.055)}px "DM Mono", monospace`;
      context.fillText(card.text[0], cardWidth * 0.09, cardHeight * 0.18);
      context.font = `700 ${Math.max(12, cardWidth * 0.115)}px "Bricolage Grotesque", sans-serif`;
      context.fillText(card.text[1], cardWidth * 0.09, cardHeight * 0.44);
      context.fillText(card.text[2], cardWidth * 0.09, cardHeight * 0.57);
      context.font = `${Math.max(7, cardWidth * 0.052)}px "DM Mono", monospace`;
      context.fillText(card.detail, cardWidth * 0.09, cardHeight * 0.84);
      context.restore();
    };

    const render = () => {
      view.x += (target.x - view.x) * 0.055;
      view.y += (target.y - view.y) * 0.055;
      context.clearRect(0, 0, width, height);
      const gradient = context.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#7fc3b0');
      gradient.addColorStop(0.56, '#d7e5b7');
      gradient.addColorStop(1, '#b4d9ce');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
      context.fillStyle = 'rgba(248,243,231,0.35)';
      context.beginPath();
      context.arc(width * (0.5 + view.x * 0.02), height * (0.38 + view.y * 0.02), Math.min(width, height) * 0.19, 0, Math.PI * 2);
      context.fill();
      cards.slice().sort((a, b) => a.z - b.z).forEach(drawCard);
      animationRef.current = requestAnimationFrame(render);
    };

    const handlePointerMove = (event) => {
      const rect = scene.getBoundingClientRect();
      target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    scene.addEventListener('pointermove', handlePointerMove);
    scene.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; });
    window.addEventListener('resize', resize, { passive: true });
    resize();
    canvas.hidden = false;
    scene.querySelector('.scene-fallback').hidden = true;
    render();

    return () => {
      cancelAnimationFrame(animationRef.current);
      scene.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', resize);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas ref={canvasRef} aria-hidden="true" height="300" />
  );
};

export default TicketScene;
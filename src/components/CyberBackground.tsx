import { useEffect, useRef } from 'react';

type Point = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
};

export function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');

    if (!context) {
      return;
    }

    let frameId = 0;
    let width = 0;
    let height = 0;
    let points: Point[] = [];

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const count = Math.min(70, Math.max(34, Math.floor(width / 24)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        depth: 0.35 + Math.random() * 0.95,
      }));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = 'rgba(4, 4, 5, 0.78)';
      context.fillRect(0, 0, width, height);

      const pointer = pointerRef.current;

      for (const point of points) {
        point.x += point.vx * point.depth;
        point.y += point.vy * point.depth;

        if (point.x < -20) point.x = width + 20;
        if (point.x > width + 20) point.x = -20;
        if (point.y < -20) point.y = height + 20;
        if (point.y > height + 20) point.y = -20;
      }

      context.lineWidth = 1;

      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const first = points[i];
          const second = points[j];
          const distance = Math.hypot(first.x - second.x, first.y - second.y);

          if (distance < 145) {
            const alpha = (1 - distance / 145) * 0.24 * Math.min(first.depth, second.depth);
            context.strokeStyle = `rgba(236, 238, 240, ${alpha})`;
            context.beginPath();
            context.moveTo(first.x, first.y);
            context.lineTo(second.x, second.y);
            context.stroke();
          }
        }
      }

      if (pointer.active) {
        const gradient = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 230);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
        gradient.addColorStop(0.45, 'rgba(180, 190, 205, 0.08)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, height);
      }

      for (const point of points) {
        const size = 1.2 + point.depth * 1.2;
        context.fillStyle = `rgba(255, 255, 255, ${0.28 + point.depth * 0.36})`;
        context.fillRect(point.x - size / 2, point.y - size / 2, size, size);
      }

      frameId = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = {
        x: event.clientX,
        y: event.clientY,
        active: true,
      };
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);
    document.addEventListener('mouseleave', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  return (
    <div className="cyber-background" aria-hidden="true">
      <canvas ref={canvasRef} />
      <div className="grid-plane" />
      <div className="scanline" />
      <div className="scanline scanline--slow" />
      <div className="wireframe wireframe--one" />
      <div className="wireframe wireframe--two" />
      <div className="depth-ring depth-ring--one" />
      <div className="depth-ring depth-ring--two" />
    </div>
  );
}

import { useEffect, useRef } from "react";
import p5 from "p5";
import { cn } from "@/lib/utils";

export interface GameState {
  score: number;
  level: number;
  progress: number; // 0-100
  missed: number; // 0-3
  gameOver: boolean;
  lives: number;
  combo: number;
}

interface GameCanvasProps {
  onUpdate?: (state: GameState) => void;
  className?: string;
  // mobile touch input
  input?: { left?: boolean; right?: boolean; up?: boolean; down?: boolean };
}

export default function GameCanvas({ onUpdate, className, input }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sketchRef = useRef<p5 | null>(null);
  const inputRef = useRef<{ left?: boolean; right?: boolean; up?: boolean; down?: boolean }>({});

  // keep inputRef in sync with prop changes
  useEffect(() => {
    inputRef.current = input ?? {};
  }, [input]);

  useEffect(() => {
    // object pools and frame-based spawn timers for better performance
    const debrisPool: Array<{ x: number; y: number; w: number; h: number }> = [];
    const resourcesPool: Array<{ x: number; y: number; w: number; h?: number }> = [];
    let spawnDebrisTimer = 0;
    let spawnDebrisInterval = 1.3;
    let spawnResourceTimer = 0;
    let spawnResourceInterval = 1.7;
    let lastResizeTs = 0;

    const sketch = (p: p5) => {
      let player: { x: number; y: number; w: number; h: number; vx: number; vy: number; trail: Array<{x: number, y: number, alpha: number}> };
      let debris: Array<{ x: number; y: number; w: number; h: number; rotation: number; rotSpeed: number }> = [];
      let resources: Array<{ x: number; y: number; w: number; h?: number; pulse: number; collected?: boolean }> = [];
      let stars: Array<{ x: number; y: number; s: number; layer: number; twinkle: number }> = [];
      let particles: Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: number[] }> = [];
      let score = 0;
      let level = 1;
      let progress = 0;
      let missedResources = 0;
      let lives = 3;
      let combo = 0;
      let gameOver = false;
      let heading = 0;
      let invulnerable = 0;
      let screenShake = 0;

      const emit = () => {
        onUpdate?.({ score, level, progress, missed: missedResources, gameOver, lives, combo });
      };

      const reset = () => {
        debris = [];
        resources = [];
        particles = [];
        score = 0;
        level = 1;
        progress = 0;
        missedResources = 0;
        lives = 3;
        combo = 0;
        gameOver = false;
        screenShake = 0;
        player.x = 100;
        player.y = p.height / 2 - 20;
        player.vx = 0;
        player.vy = 0;
        player.trail = [];
        emit();
      };

      // Improved circular collision detection for better accuracy
      const collides = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h?: number }) => {
        const aCenterX = a.x + a.w / 2;
        const aCenterY = a.y + a.h / 2;
        const bCenterX = b.x + b.w / 2;
        const bCenterY = b.y + (b.h ?? b.w) / 2;
        
        const aRadius = Math.max(a.w, a.h) / 2;
        const bRadius = Math.max(b.w, b.h ?? b.w) / 2;
        
        const distance = Math.sqrt((aCenterX - bCenterX) ** 2 + (aCenterY - bCenterY) ** 2);
        return distance < (aRadius + bRadius) * 0.8; // Slightly more forgiving collision
      };

      const spawnDebris = () => {
        if (gameOver) return;
        const size = Math.floor(p.random(24, 36));
        const obj = debrisPool.length ? debrisPool.pop()! : { x: 0, y: 0, w: size, h: size, rotation: 0, rotSpeed: 0 };
        obj.w = size;
        obj.h = size;
        obj.x = p.width;
        obj.y = p.random(size / 2, p.height - size / 2);
        obj.rotation = p.random(0, p.TWO_PI);
        obj.rotSpeed = p.random(-3, 3);
        debris.push(obj);
      };

      const spawnResource = () => {
        if (gameOver) return;
        const size = 18;
        const obj = resourcesPool.length ? resourcesPool.pop()! : { x: 0, y: 0, w: size, pulse: 0, collected: false };
        obj.w = size;
        obj.x = p.width;
        obj.y = p.random(size, p.height - size);
        obj.pulse = 0;
        obj.collected = false;
        resources.push(obj);
      };

      const updateProgress = (value: number) => {
        progress = Math.max(0, Math.min(100, value));
        emit();
      };

      const buildStars = () => {
        stars = [];
        // Minimal star count for smooth performance
        const starCount = Math.floor((p.width * p.height) / 6000);
        for (let i = 0; i < starCount; i++) {
          stars.push({ 
            x: p.random(0, p.width), 
            y: p.random(0, p.height), 
            s: p.random(1.0, 1.8), 
            layer: Math.random() < 0.6 ? 1 : 2,
            twinkle: 0 // Remove twinkling for performance
          });
        }
      };
      
      const addParticle = (x: number, y: number, color: number[], count = 3) => {
        // Strict particle limit for smooth performance
        if (particles.length > 20) return;
        
        for (let i = 0; i < Math.min(count, 3); i++) {
          particles.push({
            x: x + p.random(-3, 3),
            y: y + p.random(-3, 3),
            vx: p.random(-80, 80),
            vy: p.random(-80, 80),
            life: 30, // Even shorter life
            maxLife: 30,
            color: [...color]
          });
        }
      };

      p.setup = () => {
        const w = containerRef.current!.clientWidth;
        const h = containerRef.current!.clientHeight;
        // cap pixel density to keep performance stable on mobile
        p.pixelDensity(1); // Fixed to 1 for better performance
        p.frameRate(60);
        const c = p.createCanvas(w, h);
        c.addClass("w-full h-full");
        c.parent(containerRef.current!);

        // Pause rendering when tab is not visible to save CPU/GPU
        const onVis = () => {
          try {
            if (document.hidden) p.noLoop();
            else p.loop();
          } catch (e) {
            /* ignore */
          }
        };
        document.addEventListener("visibilitychange", onVis);
        // ensure correct initial state
        onVis();

        // place player proportionally from left side
        player = { 
          x: Math.max(40, p.width * 0.12), 
          y: p.height / 2 - 20, 
          w: Math.max(36, Math.min(56, p.width * 0.06)), 
          h: Math.max(36, Math.min(56, p.height * 0.06)), 
          vx: 0, vy: 0,
          trail: []
        };

        buildStars();

        // initialize frame-based spawn intervals
        spawnDebrisInterval = 1.0 + p.random(0.4, 1.2);
        spawnResourceInterval = 1.2 + p.random(0.3, 1.0);
        spawnDebrisTimer = 0;
        spawnResourceTimer = 0;
        emit();
      };

      p.windowResized = () => {
        const now = Date.now();
        if (now - lastResizeTs < 120) return; // throttle rapid resize events
        lastResizeTs = now;
        if (!containerRef.current) return;
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        p.resizeCanvas(w, h);
        // keep player proportional and inside bounds
        if (player) {
          player.w = Math.max(36, Math.min(56, p.width * 0.06));
          player.h = Math.max(36, Math.min(56, p.height * 0.06));
          player.x = p.constrain(player.x, 5, p.width - player.w - 5);
          player.y = p.constrain(player.y, 5, p.height - player.h - 5);
        }
        buildStars();
      };

      p.draw = () => {
        const dt = p.deltaTime / 1000; // seconds
        
        // Screen shake effect
        if (screenShake > 0) {
          screenShake -= dt * 5;
          p.translate(p.random(-screenShake, screenShake), p.random(-screenShake, screenShake));
        }
        
        p.background(7, 7, 22);

        // Ultra-optimized starfield
        p.noStroke();
        const sp1 = 60, sp2 = 110;
        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          const sp = st.layer === 1 ? sp1 : sp2;
          st.x -= sp * dt;
          if (st.x < -4) st.x = p.width + 4;
          
          // Static stars for better performance
          const baseAlpha = st.layer === 1 ? 120 : 180;
          p.fill(255, 255, 255, baseAlpha);
          p.circle(st.x, st.y, st.s);
        }

        // Update invulnerability
        if (invulnerable > 0) invulnerable -= dt;
        
        // Simplified particle system for performance
        if (particles.length > 0) {
          p.noStroke();
          for (let i = particles.length - 1; i >= 0; i--) {
            const part = particles[i];
            part.x += part.vx * dt;
            part.y += part.vy * dt;
            part.vx *= 0.95;
            part.vy *= 0.95;
            part.life -= dt * 80; // Faster decay
            
            if (part.life <= 0) {
              particles.splice(i, 1);
            } else {
              const lifeFactor = part.life / part.maxLife;
              p.fill(part.color[0], part.color[1], part.color[2], lifeFactor * 200);
              p.circle(part.x, part.y, 3);
            }
          }
        }

        if (!gameOver) {
          // Enhanced player physics
          const ACCEL = 1200; // px/s^2 - more responsive
          const MAX_SPEED = Math.max(350, p.width * 0.6); // faster max speed
          const FRICTION = 5.5; // better control

          // keyboard arrow keys + WASD
          if (p.keyIsDown(p.LEFT_ARROW) || p.keyIsDown(65)) player.vx -= ACCEL * dt; // 'A'
          if (p.keyIsDown(p.RIGHT_ARROW) || p.keyIsDown(68)) player.vx += ACCEL * dt; // 'D'
          if (p.keyIsDown(p.UP_ARROW) || p.keyIsDown(87)) player.vy -= ACCEL * dt; // 'W'
          if (p.keyIsDown(p.DOWN_ARROW) || p.keyIsDown(83)) player.vy += ACCEL * dt; // 'S'

          // Mobile touch input (buttons)
          if (inputRef.current.left) player.vx -= ACCEL * dt;
          if (inputRef.current.right) player.vx += ACCEL * dt;
          if (inputRef.current.up) player.vy -= ACCEL * dt;
          if (inputRef.current.down) player.vy += ACCEL * dt;

          // spawn timers (frame-driven instead of setInterval)
          spawnDebrisTimer += dt;
          if (spawnDebrisTimer >= spawnDebrisInterval) {
            spawnDebris();
            spawnDebrisTimer = 0;
            spawnDebrisInterval = Math.max(0.6, 0.9 + p.random() * Math.max(0.8, 1.4 - level * 0.05));
          }
          spawnResourceTimer += dt;
          if (spawnResourceTimer >= spawnResourceInterval) {
            spawnResource();
            spawnResourceTimer = 0;
            spawnResourceInterval = Math.max(0.8, 1.2 + p.random() * 1.0);
          }

          // apply friction smoothly (exponential decay)
          player.vx -= player.vx * (FRICTION * dt);
          player.vy -= player.vy * (FRICTION * dt);

          // clamp speed equally for all directions
          player.vx = p.constrain(player.vx, -MAX_SPEED, MAX_SPEED);
          player.vy = p.constrain(player.vy, -MAX_SPEED, MAX_SPEED);

          player.x += player.vx * dt;
          player.y += player.vy * dt;
          
          // Minimal trail for performance
          if (p.frameCount % 3 === 0) { // Update trail every 3 frames
            player.trail.push({ x: player.x + player.w/2, y: player.y + player.h/2, alpha: 1.0 });
            if (player.trail.length > 4) player.trail.shift(); // Very short trail
          }
          for (let i = 0; i < player.trail.length; i++) {
            player.trail[i].alpha -= dt * 5;
          }
          player.trail = player.trail.filter(t => t.alpha > 0);
          
          // Enhanced boundary constraints with buffer
          const buffer = 5;
          const oldX = player.x, oldY = player.y;
          player.x = p.constrain(player.x, buffer, p.width - player.w - buffer);
          player.y = p.constrain(player.y, buffer, p.height - player.h - buffer);
          
          // Smooth boundary collision with bounce effect
          if (player.x !== oldX) {
            player.vx *= -0.3; // small bounce back
            addParticle(player.x + player.w/2, player.y + player.h/2, [100, 150, 255], 3);
          }
          if (player.y !== oldY) {
            player.vy *= -0.3;
            addParticle(player.x + player.w/2, player.y + player.h/2, [100, 150, 255], 3);
          }

          // Facing direction from velocity - smoother transition
          const speed = Math.hypot(player.vx, player.vy);
          if (speed > 5) {
            const targetHeading = Math.atan2(player.vy, player.vx);
            // Smooth heading transition
            heading = p.lerp(heading, targetHeading, 0.15);
          }

          // Simplified player trail
          if (player.trail.length > 0) {
            p.noStroke();
            for (let i = 0; i < player.trail.length; i++) {
              const t = player.trail[i];
              const size = (i / player.trail.length) * player.w * 0.5;
              p.fill(255, 215, 60, t.alpha * 80);
              p.circle(t.x, t.y, size);
            }
          }
          
          // Classic Real Pac-Man Character
          const cx = player.x + player.w / 2;
          const cy = player.y + player.h / 2;
          const dia = Math.max(player.w, player.h);

          // Classic Pac-Man mouth animation - opens and closes like the original
          const mouthSpeed = 0.15 + Math.min(0.4, Math.hypot(player.vx, player.vy) / 1500);
          const mouthOpenness = Math.abs(Math.sin(p.frameCount * mouthSpeed));
          const maxMouthAngle = 50; // degrees
          const mouthAngle = mouthOpenness * maxMouthAngle;
          const mouthRad = (mouthAngle * Math.PI) / 180;

          p.push();
          p.translate(cx, cy);
          p.rotate(heading);
          p.noStroke();
          
          // Classic Pac-Man yellow body
          p.fill(255, 255, 0); // Classic bright yellow
          if (mouthAngle > 5) {
            // Draw Pac-Man with mouth open (classic arc shape)
            p.arc(0, 0, dia, dia, mouthRad/2, 2 * Math.PI - mouthRad/2, p.PIE);
          } else {
            // Mouth closed - full circle
            p.circle(0, 0, dia);
          }

          // Classic black outline
          p.noFill();
          p.stroke(0, 0, 0);
          p.strokeWeight(Math.max(2, dia * 0.04));
          p.circle(0, 0, dia);
          p.noStroke();

          // Classic single black eye
          const eyeX = dia * 0.12;
          const eyeY = -dia * 0.15;
          p.fill(0, 0, 0); // Pure black eye
          p.circle(eyeX, eyeY, Math.max(4, dia * 0.1));

          p.pop();

          // Enhanced debris with rotation and effects
          for (let i = debris.length - 1; i >= 0; i--) {
            const d = debris[i];
            const speed = (180 + level * 60) * dt;
            d.x -= speed;
            d.rotation += d.rotSpeed * dt;
            
            // Minimal debris rendering for performance
            p.push();
            p.translate(d.x + d.w/2, d.y + d.h/2);
            p.rotate(d.rotation);
            p.noStroke();
            
            // Simple red rectangle
            p.fill(255, 80, 80);
            p.rect(-d.w/2, -d.h/2, d.w, d.h, 6);
            
            p.pop();
            
            // Instant game over on red rectangle collision
            if (collides(player, d)) {
              gameOver = true;
              combo = 0;
              screenShake = 8;
              addParticle(player.x + player.w/2, player.y + player.h/2, [255, 100, 100], 3);
              debris.splice(i, 1);
              debrisPool.push(d);
              emit();
            } else if (d.x < -d.w) {
              debris.splice(i, 1);
              debrisPool.push(d);
            }
          }

          // Enhanced resources with pulsing and collection effects
          for (let i = resources.length - 1; i >= 0; i--) {
            const r = resources[i];
            r.x -= 190 * dt;
            r.pulse += dt * 4;
            
            const pulseSize = 1 + Math.sin(r.pulse) * 0.3;
            const baseSize = r.w * pulseSize;
            
            // Minimal resource rendering
            p.noStroke();
            
            // Simple green circle
            p.fill(0, 255, 120);
            p.circle(r.x, r.y, baseSize);
            
            if (collides(player, r)) {
              combo++;
              const comboBonus = Math.min(combo * 2, 50);
              score += 10 + comboBonus;
              updateProgress(progress + 10);
              
              // Minimal collection effects
              addParticle(r.x, r.y, [50, 255, 180], 2);
              screenShake = 1;
              
              resources.splice(i, 1);
              resourcesPool.push(r);
              
              if (progress >= 100) {
                level += 1;
                updateProgress(0);
                // Minimal level up effect
                addParticle(p.width/2, p.height/2, [255, 215, 0], 2);
              }
            } else if (r.x < -r.w) {
              // Missing green ball reduces lives
              lives--;
              missedResources += 1;
              combo = Math.max(0, combo - 1);
              resources.splice(i, 1);
              resourcesPool.push(r);
              addParticle(r.x, r.y, [255, 50, 50], 2);
              screenShake = 1;
              
              if (lives <= 0) {
                gameOver = true;
              }
              emit();
            }
          }
        } else {
          // Enhanced game over screen
          p.push();
          p.translate(p.width / 2, p.height / 2);
          
          // Pulsing background
          const pulse = Math.sin(p.millis() * 0.005) * 0.3 + 0.7;
          p.fill(255, 50, 50, 30 * pulse);
          p.circle(0, 0, 300);
          
          // Game Over text with shadow
          p.fill(0, 0, 0, 100);
          p.textSize(32);
          p.textAlign(p.CENTER);
          p.text("GAME OVER", 2, -18);
          
          p.fill(255, 100, 100);
          p.text("GAME OVER", 0, -20);
          
          // Final score
          p.fill(200, 200, 200);
          p.textSize(18);
          p.text(`Final Score: ${score}`, 0, 10);
          p.text(`Level Reached: ${level}`, 0, 35);
          
          // Restart instruction
          const restartAlpha = Math.sin(p.millis() * 0.008) * 100 + 155;
          p.fill(255, 255, 255, restartAlpha);
          p.textSize(16);
          p.text("Press R to Restart", 0, 70);
          
          p.pop();
        }
      };

      p.keyPressed = () => {
        if (gameOver && (p.key === "r" || p.key === "R")) {
          reset();
        }
      };
    };

    const instance = new p5(sketch);
    sketchRef.current = instance;

    const onVisOuter = () => {
      try {
        if (document.hidden) instance.noLoop();
        else instance.loop();
      } catch (e) {}
    };
    document.addEventListener("visibilitychange", onVisOuter);

    return () => {
      document.removeEventListener("visibilitychange", onVisOuter);
      sketchRef.current?.remove();
    };
  }, [onUpdate]);

  return <div ref={containerRef} className={cn("w-full h-full", className)} />;
}

import { useEffect, useRef } from "react";
import p5 from "p5";

export default function StartBackground() {
  const ref = useRef<HTMLDivElement | null>(null);
  const instanceRef = useRef<p5 | null>(null);

  useEffect(() => {
    const sketch = (p: p5) => {
      let stars: { x: number; y: number; s: number; sp: number; phase: number; tw: number }[] = [];
      let clouds: { x: number; y: number; r: number; c: p5.Color; sp: number }[] = [];
      let shooting: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
      let shootTimer = 0;
      let hexagons: { x: number; y: number; size: number; rotation: number; rotSpeed: number; alpha: number; alphaSpeed: number }[] = [];

      const createStars = () => {
        stars = [];
        const count = Math.floor((p.width * p.height) / 18000);
        for (let i = 0; i < count; i++) {
          stars.push({
            x: p.random(0, p.width),
            y: p.random(0, p.height),
            s: p.random(0.5, 1.5),
            sp: p.random(15, 40),
            phase: p.random(0, Math.PI * 2),
            tw: p.random(0.8, 1.5),
          });
        }
      };
      
      const createHexagons = () => {
        hexagons = [];
        const hexSpacing = 80; // Tighter spacing for more web density
        const cols = Math.floor(p.width / hexSpacing) + 4;
        const rows = Math.floor(p.height / (hexSpacing * 0.866)) + 4; // 0.866 = sqrt(3)/2 for proper hex spacing
        
        for (let col = -2; col < cols; col++) {
          for (let row = -2; row < rows; row++) {
            const x = col * hexSpacing + (row % 2) * (hexSpacing / 2);
            const y = row * (hexSpacing * 0.866);
            hexagons.push({
              x: x,
              y: y,
              size: p.random(20, 35),
              rotation: p.random(0, Math.PI * 2),
              rotSpeed: p.random(-0.008, 0.008),
              alpha: p.random(15, 35),
              alphaSpeed: p.random(0.5, 1.8)
            });
          }
        }
      };

      const createClouds = () => {
        clouds = [];
        for (let i = 0; i < 10; i++) {
          const mix = p.random(0.4, 0.9);
          const col = p.lerpColor(p.color(255, 255, 255, 90), p.color(80, 150, 255, 90), mix);
          clouds.push({
            x: p.random(0, p.width),
            y: p.random(0, p.height * 0.6),
            r: p.random(120, 260),
            c: col,
            sp: p.random(12, 28),
          });
        }
      };

      p.setup = () => {
        const c = p.createCanvas(p.windowWidth, p.windowHeight);
        c.parent(ref.current!);
        createStars();
        createClouds();
        createHexagons();
      };

      p.windowResized = () => {
        p.resizeCanvas(p.windowWidth, p.windowHeight);
        createStars();
        createClouds();
        createHexagons();
      };

      const spawnShooting = () => {
        shooting = {
          x: p.random(p.width * 0.6, p.width),
          y: p.random(0, p.height * 0.4),
          vx: -800,
          vy: 180,
          life: 800,
        };
      };

      const drawHexagon = (x: number, y: number, size: number) => {
        p.beginShape();
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i;
          const xPos = x + Math.cos(angle) * size;
          const yPos = y + Math.sin(angle) * size;
          p.vertex(xPos, yPos);
        }
        p.endShape(p.CLOSE);
      };

      p.draw = () => {
        // Transparent canvas so gradient shows
        p.clear();
        const t = p.millis() / 1000;

        // Enhanced Hexagonal web background with low dim glow
        p.strokeWeight(0.8);
        
        // Draw hexagonal web connections first (behind hexagons)
        for (let i = 0; i < hexagons.length; i++) {
          const hex = hexagons[i];
          for (let j = i + 1; j < hexagons.length; j++) {
            const otherHex = hexagons[j];
            const distance = p.dist(hex.x, hex.y, otherHex.x, otherHex.y);
            
            // Enhanced web connectivity - more connections at various distances
            if (distance < 90 && distance > 60) {
              const connectionAlpha = 8 + Math.sin(t * 0.8 + distance * 0.05) * 15;
              
              // Main web line
              p.stroke(120, 180, 255, connectionAlpha);
              p.strokeWeight(0.8);
              p.line(hex.x, hex.y, otherHex.x, otherHex.y);
              
              // Pulsing glow effect
              p.stroke(150, 200, 255, connectionAlpha * 0.4);
              p.strokeWeight(2);
              p.line(hex.x, hex.y, otherHex.x, otherHex.y);
              
              // Subtle outer glow
              p.stroke(80, 140, 255, connectionAlpha * 0.2);
              p.strokeWeight(3);
              p.line(hex.x, hex.y, otherHex.x, otherHex.y);
            }
            
            // Secondary web connections for denser network
            else if (distance < 110 && distance > 85) {
              const secondaryAlpha = 4 + Math.sin(t * 0.3 + distance * 0.03) * 6;
              p.stroke(100, 160, 220, secondaryAlpha);
              p.strokeWeight(0.5);
              p.line(hex.x, hex.y, otherHex.x, otherHex.y);
            }
          }
        }
        
        // Draw hexagons with enhanced web-like glow
        for (const hex of hexagons) {
          hex.rotation += hex.rotSpeed;
          const pulseAlpha = 12 + Math.sin(t * hex.alphaSpeed + hex.x * 0.012 + hex.y * 0.008) * 20;
          
          p.push();
          p.translate(hex.x, hex.y);
          p.rotate(hex.rotation);
          
          // Outer energy field (largest glow)
          p.stroke(60, 120, 255, pulseAlpha * 0.15);
          p.strokeWeight(4);
          p.noFill();
          drawHexagon(0, 0, hex.size * 1.5);
          
          // Secondary glow layer
          p.stroke(80, 150, 255, pulseAlpha * 0.3);
          p.strokeWeight(2.5);
          drawHexagon(0, 0, hex.size * 1.25);
          
          // Middle glow
          p.stroke(100, 170, 255, pulseAlpha * 0.5);
          p.strokeWeight(1.8);
          drawHexagon(0, 0, hex.size * 1.1);
          
          // Main hexagon structure
          p.stroke(140, 200, 255, pulseAlpha * 0.9);
          p.strokeWeight(1.2);
          drawHexagon(0, 0, hex.size);
          
          // Inner core structure
          p.stroke(180, 220, 255, pulseAlpha * 0.7);
          p.strokeWeight(0.8);
          drawHexagon(0, 0, hex.size * 0.6);
          
          // Central energy node
          if (pulseAlpha > 18) {
            // Outer node glow
            p.fill(150, 200, 255, pulseAlpha * 0.4);
            p.noStroke();
            p.circle(0, 0, 6 + Math.sin(t * 3 + hex.x * 0.02) * 2);
            
            // Inner node core
            p.fill(200, 230, 255, pulseAlpha * 0.8);
            p.circle(0, 0, 3 + Math.sin(t * 2 + hex.x * 0.015) * 1);
          }
          
          p.pop();
        }

        // Delicate background stars
        p.noStroke();
        for (const st of stars) {
          st.x -= (st.sp * p.deltaTime) / 1000;
          if (st.x < -2) st.x = p.width + 2;
          const tw = (Math.sin(t * st.tw + st.phase) + 1) / 2;
          const alpha = 20 + tw * 40;
          const size = st.s + tw * 0.3;
          
          // Soft star glow
          p.fill(200, 220, 255, alpha * 0.3);
          p.circle(st.x, st.y, size * 2);
          
          // Star core
          p.fill(240, 245, 255, alpha);
          p.circle(st.x, st.y, size);
        }

        // random shooting star
        shootTimer -= p.deltaTime;
        if (!shooting && shootTimer <= 0) {
          if (p.random() < 0.02) {
            spawnShooting();
            shootTimer = p.random(3000, 7000);
          }
        }
        if (shooting) {
          p.stroke(255, 255, 255, 220);
          p.strokeWeight(2);
          p.line(shooting.x, shooting.y, shooting.x + 40, shooting.y - 10);
          p.noStroke();
          p.fill(255);
          p.circle(shooting.x, shooting.y, 2.5);
          shooting.x += (shooting.vx * p.deltaTime) / 1000;
          shooting.y += (shooting.vy * p.deltaTime) / 1000;
          shooting.life -= p.deltaTime;
          if (shooting.life <= 0 || shooting.x < -50 || shooting.y > p.height + 50) shooting = null;
        }

        // Ambient floating orbs
        p.noStroke();
        for (const cl of clouds) {
          cl.x -= (cl.sp * p.deltaTime) / 1000;
          if (cl.x < -cl.r) cl.x = p.width + cl.r;
          
          const orbPulse = Math.sin(t * 0.8 + cl.x * 0.01) * 0.5 + 0.5;
          const orbAlpha = 15 + orbPulse * 25;
          
          // Soft ambient glow
          p.fill(80, 140, 200, orbAlpha * 0.4);
          p.ellipse(cl.x, cl.y, cl.r * 1.2, cl.r * 0.9);
          
          // Core orb
          p.fill(120, 160, 220, orbAlpha);
          p.ellipse(cl.x, cl.y, cl.r * 0.6, cl.r * 0.4);
        }
      };
    };

    const inst = new p5(sketch);
    instanceRef.current = inst;
    return () => inst.remove();
  }, []);

  return <div ref={ref} className="pointer-events-none fixed inset-0 -z-10" />;
}

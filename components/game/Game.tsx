'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import * as pc from 'playcanvas';
import styles from './Game.module.css';

interface Fish {
  entity: pc.Entity;
  velocity: pc.Vec3;
  targetPosition: pc.Vec3;
  speed: number;
  color: pc.Color;
}

interface GameStats {
  fishCount: number;
  fedCount: number;
  sessionTime: number;
  score: number;
}

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<pc.Application | null>(null);
  const fishRef = useRef<Fish[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stats, setStats] = useState<GameStats>({
    fishCount: 0,
    fedCount: 0,
    sessionTime: 0,
    score: 0,
  });

  // Tank dimensions
  const TANK_WIDTH = 8;
  const TANK_HEIGHT = 5;
  const TANK_DEPTH = 6;

  const createFish = useCallback((app: pc.Application, position?: pc.Vec3) => {
    const fish = new pc.Entity('fish');

    // Fish body (elongated sphere)
    fish.addComponent('render', {
      type: 'sphere',
    });
    fish.setLocalScale(0.4, 0.2, 0.15);

    // Random color
    const colors = [
      new pc.Color(1, 0.5, 0),      // Orange
      new pc.Color(0, 0.7, 1),      // Blue
      new pc.Color(1, 1, 0),        // Yellow
      new pc.Color(1, 0.2, 0.5),    // Pink
      new pc.Color(0.5, 0, 1),      // Purple
      new pc.Color(0, 1, 0.5),      // Teal
    ];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const material = new pc.StandardMaterial();
    material.diffuse = color;
    material.gloss = 0.8;
    material.update();

    if (fish.render) {
      fish.render.meshInstances[0].material = material;
    }

    // Random starting position within tank
    const pos = position || new pc.Vec3(
      (Math.random() - 0.5) * (TANK_WIDTH - 1),
      (Math.random() - 0.5) * (TANK_HEIGHT - 1),
      (Math.random() - 0.5) * (TANK_DEPTH - 1)
    );
    fish.setPosition(pos);

    // Create tail
    const tail = new pc.Entity('tail');
    tail.addComponent('render', { type: 'cone' });
    tail.setLocalScale(0.15, 0.3, 0.1);
    tail.setLocalPosition(-0.25, 0, 0);
    tail.setLocalEulerAngles(0, 0, -90);
    if (tail.render) {
      tail.render.meshInstances[0].material = material;
    }
    fish.addChild(tail);

    app.root.addChild(fish);

    const fishData: Fish = {
      entity: fish,
      velocity: new pc.Vec3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 2
      ),
      targetPosition: new pc.Vec3(
        (Math.random() - 0.5) * (TANK_WIDTH - 1),
        (Math.random() - 0.5) * (TANK_HEIGHT - 1),
        (Math.random() - 0.5) * (TANK_DEPTH - 1)
      ),
      speed: 0.5 + Math.random() * 0.5,
      color,
    };

    fishRef.current.push(fishData);
    setStats(s => ({ ...s, fishCount: s.fishCount + 1, score: s.score + 50 }));

    return fishData;
  }, []);

  const initGame = useCallback(() => {
    if (!canvasRef.current) return;

    // Create PlayCanvas application
    const app = new pc.Application(canvasRef.current, {
      mouse: new pc.Mouse(canvasRef.current),
      touch: new pc.TouchDevice(canvasRef.current),
      keyboard: new pc.Keyboard(window),
    });

    appRef.current = app;

    // Configure canvas
    app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);

    // Handle resize
    window.addEventListener('resize', () => app.resizeCanvas());

    // Create camera
    const camera = new pc.Entity('camera');
    camera.addComponent('camera', {
      clearColor: new pc.Color(0.05, 0.1, 0.2),
      fov: 60,
    });
    camera.setPosition(0, 0, 10);
    app.root.addChild(camera);

    // Create ambient light
    app.scene.ambientLight = new pc.Color(0.3, 0.4, 0.5);

    // Create main light
    const light = new pc.Entity('light');
    light.addComponent('light', {
      type: 'directional',
      color: new pc.Color(0.8, 0.9, 1),
      castShadows: false,
      intensity: 1,
    });
    light.setEulerAngles(45, 30, 0);
    app.root.addChild(light);

    // Create secondary light for underwater feel
    const light2 = new pc.Entity('light2');
    light2.addComponent('light', {
      type: 'directional',
      color: new pc.Color(0.2, 0.5, 0.8),
      intensity: 0.5,
    });
    light2.setEulerAngles(-30, -60, 0);
    app.root.addChild(light2);

    // Create tank walls (transparent boxes)
    const createWall = (pos: pc.Vec3, scale: pc.Vec3, opacity: number) => {
      const wall = new pc.Entity('wall');
      wall.addComponent('render', { type: 'box' });
      wall.setPosition(pos);
      wall.setLocalScale(scale);

      const material = new pc.StandardMaterial();
      material.diffuse = new pc.Color(0.3, 0.5, 0.7);
      material.opacity = opacity;
      material.blendType = pc.BLEND_NORMAL;
      material.update();

      if (wall.render) {
        wall.render.meshInstances[0].material = material;
      }

      app.root.addChild(wall);
      return wall;
    };

    // Tank floor (sand)
    const floor = new pc.Entity('floor');
    floor.addComponent('render', { type: 'box' });
    floor.setPosition(0, -TANK_HEIGHT / 2 - 0.1, 0);
    floor.setLocalScale(TANK_WIDTH, 0.2, TANK_DEPTH);
    const sandMaterial = new pc.StandardMaterial();
    sandMaterial.diffuse = new pc.Color(0.76, 0.7, 0.5);
    sandMaterial.update();
    if (floor.render) {
      floor.render.meshInstances[0].material = sandMaterial;
    }
    app.root.addChild(floor);

    // Semi-transparent back wall
    createWall(new pc.Vec3(0, 0, -TANK_DEPTH / 2 - 0.05), new pc.Vec3(TANK_WIDTH, TANK_HEIGHT, 0.1), 0.3);

    // Create some decorations (plants)
    for (let i = 0; i < 5; i++) {
      const plant = new pc.Entity('plant');
      plant.addComponent('render', { type: 'cylinder' });

      const height = 1 + Math.random() * 1.5;
      plant.setLocalScale(0.1, height, 0.1);
      plant.setPosition(
        (Math.random() - 0.5) * (TANK_WIDTH - 1),
        -TANK_HEIGHT / 2 + height / 2,
        (Math.random() - 0.5) * (TANK_DEPTH - 1)
      );

      const plantMaterial = new pc.StandardMaterial();
      plantMaterial.diffuse = new pc.Color(0.1, 0.5 + Math.random() * 0.3, 0.2);
      plantMaterial.update();
      if (plant.render) {
        plant.render.meshInstances[0].material = plantMaterial;
      }

      app.root.addChild(plant);
    }

    // Create bubbles
    const bubbles: { entity: pc.Entity; speed: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const bubble = new pc.Entity('bubble');
      bubble.addComponent('render', { type: 'sphere' });

      const size = 0.05 + Math.random() * 0.1;
      bubble.setLocalScale(size, size, size);
      bubble.setPosition(
        (Math.random() - 0.5) * TANK_WIDTH,
        -TANK_HEIGHT / 2 + Math.random() * TANK_HEIGHT,
        (Math.random() - 0.5) * TANK_DEPTH
      );

      const bubbleMaterial = new pc.StandardMaterial();
      bubbleMaterial.diffuse = new pc.Color(0.8, 0.9, 1);
      bubbleMaterial.opacity = 0.4;
      bubbleMaterial.blendType = pc.BLEND_NORMAL;
      bubbleMaterial.update();
      if (bubble.render) {
        bubble.render.meshInstances[0].material = bubbleMaterial;
      }

      app.root.addChild(bubble);
      bubbles.push({ entity: bubble, speed: 0.3 + Math.random() * 0.5 });
    }

    // Create initial fish
    for (let i = 0; i < 5; i++) {
      createFish(app);
    }

    // Click to add fish
    if (app.mouse) {
      app.mouse.on(pc.EVENT_MOUSEDOWN, (event: pc.MouseEvent) => {
        if (event.button === pc.MOUSEBUTTON_LEFT) {
          // Add new fish near center
          createFish(app);
        }
      });
    }

    // Game loop
    let time = 0;
    app.on('update', (dt: number) => {
      time += dt;

      // Update fish
      fishRef.current.forEach((fish) => {
        const pos = fish.entity.getPosition();

        // Move toward target
        const toTarget = new pc.Vec3().sub2(fish.targetPosition, pos);
        const distance = toTarget.length();

        if (distance < 0.5) {
          // Pick new target
          fish.targetPosition.set(
            (Math.random() - 0.5) * (TANK_WIDTH - 1),
            (Math.random() - 0.5) * (TANK_HEIGHT - 1),
            (Math.random() - 0.5) * (TANK_DEPTH - 1)
          );
        }

        // Steer toward target
        toTarget.normalize().mulScalar(fish.speed * dt);
        fish.velocity.lerp(fish.velocity, toTarget, 0.02);

        // Apply velocity
        const newPos = new pc.Vec3().add2(pos, fish.velocity);

        // Keep in bounds
        const margin = 0.3;
        newPos.x = Math.max(-TANK_WIDTH / 2 + margin, Math.min(TANK_WIDTH / 2 - margin, newPos.x));
        newPos.y = Math.max(-TANK_HEIGHT / 2 + margin, Math.min(TANK_HEIGHT / 2 - margin, newPos.y));
        newPos.z = Math.max(-TANK_DEPTH / 2 + margin, Math.min(TANK_DEPTH / 2 - margin, newPos.z));

        fish.entity.setPosition(newPos);

        // Face movement direction
        if (fish.velocity.length() > 0.001) {
          const angle = Math.atan2(fish.velocity.z, fish.velocity.x);
          fish.entity.setEulerAngles(0, -angle * 180 / Math.PI + 90, 0);
        }

        // Tail wiggle animation
        const tail = fish.entity.findByName('tail');
        if (tail) {
          tail.setLocalEulerAngles(0, Math.sin(time * 10) * 20, -90);
        }
      });

      // Update bubbles
      bubbles.forEach((bubble) => {
        const pos = bubble.entity.getPosition();
        pos.y += bubble.speed * dt;

        if (pos.y > TANK_HEIGHT / 2) {
          pos.y = -TANK_HEIGHT / 2;
          pos.x = (Math.random() - 0.5) * TANK_WIDTH;
          pos.z = (Math.random() - 0.5) * TANK_DEPTH;
        }

        bubble.entity.setPosition(pos);
      });

      // Gentle camera sway
      camera.setPosition(
        Math.sin(time * 0.2) * 0.3,
        Math.sin(time * 0.15) * 0.2,
        10 + Math.sin(time * 0.1) * 0.2
      );
    });

    app.start();

    return () => {
      app.destroy();
    };
  }, [createFish]);

  // Start game
  const handleStart = useCallback(() => {
    setIsPlaying(true);
    setStats({ fishCount: 0, fedCount: 0, sessionTime: 0, score: 0 });
    fishRef.current = [];
    setTimeout(() => initGame(), 100);
  }, [initGame]);

  // Update session time
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setStats(s => ({
        ...s,
        sessionTime: s.sessionTime + 1,
        score: s.fishCount * 50 + s.sessionTime,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (appRef.current) {
        appRef.current.destroy();
      }
    };
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={styles.container}>
      <canvas ref={canvasRef} className={styles.canvas} />

      {isPlaying && (
        <div className={styles.hud}>
          <div className={styles.stats}>
            <div>🐠 Fish: {stats.fishCount}</div>
            <div>⏱️ Time: {formatTime(stats.sessionTime)}</div>
            <div>⭐ Score: {stats.score}</div>
          </div>
          <div className={styles.hint}>Click to add fish!</div>
        </div>
      )}

      {!isPlaying && (
        <div className={styles.overlay}>
          <h1 className={styles.title}>🐠 FISH TANK 3D</h1>
          <p className={styles.subtitle}>A relaxing aquarium simulation</p>
          <div className={styles.features}>
            <p>🌊 Watch fish swim in a 3D tank</p>
            <p>🐟 Click to add more fish</p>
            <p>✨ Earn points over time</p>
          </div>
          <button onClick={handleStart}>START</button>
        </div>
      )}
    </div>
  );
}

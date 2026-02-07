# Fish Tank 3D - Fishtank Game Template

A relaxing 3D aquarium simulation built with PlayCanvas and Next.js. Watch colorful fish swim around, click to add more!

## Features

- **3D Aquarium** - Full 3D tank with plants, sand, and bubbles
- **Animated Fish** - Fish swim with AI pathfinding and tail animations
- **Interactive** - Click anywhere to add new fish
- **Score System** - Earn points based on fish count + time played
- **Relaxing** - Gentle camera movement and underwater ambiance

## Tech Stack

- **PlayCanvas** - High-performance 3D game engine
- **Next.js 14** - React framework
- **TypeScript** - Type safety

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Controls

| Input | Action |
|-------|--------|
| Left Click | Add a new fish |

## Customization

### Adding New Fish Types

Edit `components/game/Game.tsx` and modify the `createFish` function:

```typescript
// Add new colors
const colors = [
  new pc.Color(1, 0.5, 0),  // Orange
  new pc.Color(0, 0.7, 1),  // Blue
  // Add your colors here
];

// Modify fish shape/size
fish.setLocalScale(0.4, 0.2, 0.15);
```

### Changing Tank Size

Modify the constants at the top of the Game component:

```typescript
const TANK_WIDTH = 8;
const TANK_HEIGHT = 5;
const TANK_DEPTH = 6;
```

### Adding Decorations

Add more plants, rocks, or other objects in the `initGame` function.

## License

MIT

## Credits

Powered by [PlayCanvas Engine](https://playcanvas.com/)

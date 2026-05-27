# Platform Improvement Kit - Game Design Document

## 1. Game Overview

**Title**: Platform Improvement Kit  
**Genre**: 2D Platformer  
**Target Platform**: Web Browser  
**Game Engine**: Phaser.js 3.70.0  
**Player Character**: Fox  
**Objective**: Collect food items and reach the bed to complete the level  

### Game Description
Platform Improvement Kit is a 2D platformer game where players control a fox character navigating through a tile-based level. The goal is to collect various food items scattered throughout the level while avoiding death zones, and ultimately reach a bed to complete the game. The game features smooth physics-based movement, visual effects, and audio feedback to create an engaging platforming experience.

## 2. Game Mechanics

### 2.1 Player Movement System

#### Core Physics Parameters
- **Gravity**: 1500 pixels/second² (y-axis only)
- **Acceleration**: 700 pixels/second² (horizontal)
- **Drag**: 1200 pixels/second² (horizontal friction)
- **Maximum Speed**: 220 pixels/second (horizontal)
- **Jump Velocity**: -450 pixels/second (upward)
- **Maximum Y Velocity**: 1000 pixels/second (fall speed cap)

#### Advanced Movement Features
- **Coyote Time**: 10 frames of additional jump time after leaving ground
- **Double Jump**: Maximum 2 jumps total (1 ground jump + 1 air jump)
- **Jump Buffering**: Responsive jump input detection
- **Pixel-Perfect Rendering**: 2.0x scale factor for crisp visuals

#### Movement States
- **Grounded**: Can jump, coyote time active
- **Airborne**: Can use remaining jumps, affected by gravity
- **Respawning**: Temporary invincibility period after death

### 2.2 Control Scheme

| Input | Action |
|-------|--------|
| Left Arrow | Move left |
| Right Arrow | Move right |
| Up Arrow | Jump (when grounded or with remaining jumps) |
| R | Restart current scene |
| D | Toggle physics debug mode |

### 2.3 Collision System

#### Tile Layer Types
1. **Ground-n-Platforms Layer**
   - Purpose: Solid platforms and ground surfaces
   - Collision Property: `collides: true`
   - Behavior: Stops player movement, enables ground-based actions

2. **Death Layer**
   - Purpose: Hazards and death zones
   - Collision Property: `collides: true`
   - Behavior: Triggers player respawn on contact

3. **Looks Layer**
   - Purpose: Visual elements only
   - Collision Property: None
   - Behavior: Purely decorative, no collision

4. **Objects Layer**
   - Purpose: Interactive game objects
   - Collision Property: Handled by object type
   - Behavior: Varies by object (collectible or goal)

#### Object Collision Types
- **Food Items**: Collectible objects that disappear on contact
- **Bed**: Goal object that triggers game completion

#### World Bounds
- Enabled on all sides
- Prevents player from leaving the game area
- Triggers respawn if fallen off level

### 2.4 Game Progression

#### Win Condition
- Player touches the bed object
- Physics system pauses
- Victory message displays: "The fox falls asleep..."
- Game completion state achieved

#### Death and Respawning
- **Death Trigger**: Contact with death layer or falling off world bounds
- **Respawn Mechanics**:
  - Player returns to starting position (100, 100)
  - Velocity reset to zero
  - Jump count and coyote time reset
  - 300ms invincibility period with screen shake
  - Camera shake effect for feedback

#### Restart System
- **R Key**: Instantly restarts the current scene
- **Reset State**: All game objects return to initial positions
- **Player State**: Full restoration of movement abilities

## 3. Level Design

### 3.1 Level Structure
- **Dimensions**: 45 tiles wide × 25 tiles high
- **Tile Size**: 18×18 pixels per tile
- **Pixel Dimensions**: 810×450 pixels (game world)
- **Viewport**: 1440×900 pixels (display area with 2.0x scaling)
- **Camera**: Follows player with dynamic offset and deadzone

### 3.2 Tilemap Organization

#### Tileset Configuration
1. **kenny_tilemap_packed** (tilemap_tiles)
   - Standard platform and ground tiles
   - Used in Ground-n-Platforms and Looks layers

2. **food_tilemap_packed** (food_tiles)
   - Food-themed decorative tiles
   - Used in Looks layer for visual variety

3. **industrial_tilemap_packed** (industrial_tiles)
   - Industrial-themed tiles
   - Used in Ground-n-Platforms and Looks layers

4. **industrial_tilemap_packed_2** (industrial_tiles2)
   - Additional industrial tile variations
   - Used in Ground-n-Platforms and Looks layers

5. **city_tilemap_packed** (city_tiles)
   - City-themed decorative tiles
   - Used in Looks layer for environment variety

#### Layer Structure
- **Ground-n-Platforms**: Collision-enabled layer for gameplay
- **Looks**: Purely visual layer for aesthetics
- **Death**: Collision-enabled layer for hazards
- **Objects**: Interactive game objects layer

### 3.3 Object Placement

#### Food Items
- **Quantity**: 11 food items total
- **Distribution**: Scattered throughout the level
- **Purpose**: Collectibles with audio feedback
- **Collision**: Static body, triggers collection on overlap

#### Bed (Goal)
- **Position**: Near the end of the level (approximately x: 5437, y: 323.5)
- **Purpose**: Game completion trigger
- **Collision**: Static body, triggers victory on overlap

#### Starting Position
- **Player Start**: (100, 100) pixels
- **Initial State**: Grounded, ready to move

## 4. Visual Design

### 4.1 Art Assets

#### Character Sprites
- **Player**: "fox.png" from platformer_characters sprite sheet
- **Body Configuration**: 16×12 pixel collision box with 9×15 pixel offset
- **Origin**: Centered (0.5, 0.5) for proper rotation

#### Tilemap Assets
- **Main Tileset**: "tilemap_packed.png" (360×162 pixels, 20×9 tile grid)
- **Food Tileset**: "food_tilemap_packed.png" for decorative elements
- **Industrial Tileset**: "tilemap_packed1.png" for industrial themes
- **Industrial Tileset 2**: "platformerPack_industrial_tilesheet.png" for variations
- **City Tileset**: "city_tilemap_packed.png" for urban elements

#### Object Sprites
- **Food Items**: "tile_0014.png" (18×18 pixels)
- **Bed**: "tile_0275.png" (16×18 pixels)

### 4.2 Particle Effects System

#### Walking Particles
- **Texture**: "kenny-particles" multi-atlas
- **Frames**: Random selection of ['smoke_01.png', 'smoke_03.png']
- **Behavior**:
  - Scale: 0.08 → 0.01 (shrinking)
  - Lifespan: 250ms
  - Gravity: -200 (upward drift)
  - Alpha: 0.7 → 0 (fading)
  - Frequency: 60ms between emissions
  - Emission: Starts/stops based on movement

#### Jump Particles
- **Texture**: "kenny-particles" multi-atlas
- **Frames**: ['star_06.png']
- **Behavior**:
  - Scale: 0.12 → 0 (shrinking to nothing)
  - Speed: -100 to +100 pixels/second (random horizontal)
  - Lifespan: 400ms
  - Gravity: 300 (downward acceleration)
  - Quantity: 15 particles per jump
  - Emission: Triggered once per jump at player position

### 4.3 Camera System

#### Camera Configuration
- **Follow Mode**: Smooth follow with 0.08 lerp factor
- **Deadzone**: 10×10 pixels (center region)
- **Zoom**: 2.0x (pixel-perfect scaling)
- **Bounds**: Matches tilemap dimensions (810×450 pixels)

#### Dynamic Camera Offsets
- **Moving Right**: Follow offset -140 pixels (player left of center)
- **Moving Left**: Follow offset +120 pixels (player right of center)
- **Stationary**: Follow offset 0 (player centered)

## 5. Audio Design

### 5.1 Sound Effects

#### Jump Sound
- **File**: "bong_001.ogg"
- **Key**: "jump_sfx"
- **Volume**: 0.5 (50% master volume)
- **Trigger**: Player jump action
- **Usage**: One-shot playback per jump

#### Coin Collection Sound
- **File**: "switch_003.ogg"
- **Key**: "coin_sfx"
- **Volume**: 0.5 (50% master volume)
- **Trigger**: Food item collection
- **Usage**: One-shot playback per collection

### 5.2 Audio Configuration
- **Format**: Ogg for web compatibility
- **Volume Control**: Fixed at 50% for both effects
- **Preloading**: All audio assets preloaded before game start

## 6. User Interface

### 6.1 On-Screen Instructions
- **Display**: HTML element with ID "description"
- **Content**: "Movement: Arrow Keys <br> D: Debug <br> R: Restart <br> Goal: Reach bed"
- **Position**: Below game canvas
- **Styling**: Simple text display

### 6.2 Debug Mode
- **Activation**: D key toggle
- **Features**: 
  - Physics boundary visualization
  - Collision box display
  - Debug graphic clearing on toggle
- **Default State**: Enabled at game start

## 7. Technical Implementation

### 7.1 Game Architecture

#### Scene Structure
1. **Load Scene**: Asset loading and initialization
2. **Platformer Scene**: Main gameplay and interaction

#### Scene Flow
1. Load Scene → Preloads all assets
2. Load Scene → Starts Platformer Scene
3. Platformer Scene → Handles gameplay loop

### 7.2 Asset Loading System

#### Required Assets
- **Images**: All tilesets, character sprites, object sprites
- **Audio**: Sound effects in Ogg format
- **Tilemaps**: Level definition in JSON format
- **Particles**: Multi-atlas definition for effects

#### Loading Order
1. Static images (tilesets, sprites)
2. Audio files
3. Tilemap JSON
4. Particle atlas definitions

### 7.3 Physics Configuration

#### Arcade Physics Setup
- **Default Physics**: Arcade
- **Debug Mode**: Enabled by default
- **World Gravity**: (0, 1500)
- **Collision**: Property-based tile collision

#### Player Physics Body
- **Type**: Dynamic body
- **Size**: 16×12 pixels
- **Offset**: 9×15 pixels
- **Collision**: World bounds enabled
- **Max Velocity**: (220, 1000)

## 8. Performance Considerations

### 8.1 Optimization Strategies
- **Pixel Art Rendering**: Enabled to prevent blur at 2.0x scale
- **Particle Frequency**: Limited to 60ms for walking effects
- **Audio Preloading**: All sounds loaded before gameplay
- **Tilemap Collision**: Efficient property-based detection

### 8.2 Memory Management
- **Particle Systems**: Single emitters per effect type
- **Object Groups**: Phaser groups for efficient object management
- **Texture Atlas**: Multi-atlas for particle optimization

## 9. Extensibility Guidelines

### 9.1 Adding New Levels
1. Create new .tmj tilemap file with consistent layer structure
2. Maintain tileset references and object naming conventions
3. Update level dimensions and camera bounds accordingly
4. Ensure object placement follows established patterns

### 9.2 Adding New Game Objects
1. Define object properties in tilemap JSON
2. Create corresponding sprite assets
3. Implement collision and interaction logic
4. Add particle effects and audio feedback as needed

### 9.3 Modifying Physics
1. Update constants in physics configuration section
2. Test movement feel and adjust gradually
3. Consider player skill level and accessibility
4. Maintain consistency across level design

## 10. Quality Assurance

### 10.1 Testing Requirements
- **Playthrough**: Complete level collection and victory
- **Edge Cases**: Test death scenarios and respawning
- **Controls**: Verify all input responses
- **Performance**: Check frame rate and loading times
- **Audio**: Verify sound playback and volume balance

### 10.2 Bug Reporting
- **Physics Issues**: Collision detection and movement problems
- **Visual Artifacts**: Rendering and display issues
- **Audio Problems**: Sound loading and playback failures
- **Input Lag**: Control responsiveness and timing issues

---

This document provides comprehensive specifications for re-implementing the Platform Improvement Kit game. All game mechanics, physics values, collision behaviors, visual effects, and audio requirements are documented to ensure consistent gameplay across different implementations.
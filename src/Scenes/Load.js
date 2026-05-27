/**
 * Load.js - Asset preloading scene for Platform Improvement Kit
 *
 * Loads every asset the game needs before gameplay begins:
 *   1. Tileset images (seven tilesets referenced by the level JSON)
 *   2. Tilemap JSON (the .tmj level file)
 *   3. Standalone sprites (fox, food, bed)
 *   4. Audio (jump and coin sound effects)
 *   5. Particle multi-atlas (smoke and star textures)
 *
 * Once loading completes, transitions immediately to the Platformer scene.
 */
class Load extends Phaser.Scene {
    constructor() {
        super('loadScene');
    }

    preload() {
        // ── Tileset images ──────────────────────────────────────────
        // Each key matches the tileset "name" in the .tmj so
        // map.addTilesetImage(name) can find the right image automatically.
        this.load.image('kenny_tilemap_packed',
            'assets/tilemap_packed.png');
        this.load.image('food_tilemap_packed',
            'assets/food_tilemap_packed.png');
        this.load.image('industrial_tilemap_packed_2',
            'assets/tiles/platformerPack_industrial_tilesheet.png');
        // Tileset 5 shares the same image as tileset 3 (industrial expansion)
        this.load.image('kenny_tilemap_packed_2',
            'assets/kenney_pixel-platformer-industrial-expansion/Tilemap/tilemap_packed.png');
        this.load.image('kenny_food_tilemap_packed',
            'assets/kenney_pixel-platformer-food-expansion/Tilemap/food_tilemap_packed.png');
        this.load.image('city_tilemap_packed',
            'assets/tiles/city_tilemap_packed.png');

        // ── Tilemap ────────────────────────────────────────────────
        this.load.tilemapTiledJSON('platformer-level-1',
            'assets/platformer-level-1.tmj');

        // ── Standalone sprites ─────────────────────────────────────
        this.load.image('fox',  'assets/fox.png');
        this.load.image('food', 'assets/tile_0014.png');
        this.load.image('bed',  'assets/tile_0275.png');

        // ── Audio ──────────────────────────────────────────────────
        this.load.audio('jump_sfx', 'assets/Audio/bong_001.ogg');
        this.load.audio('coin_sfx',  'assets/Audio/switch_003.ogg');

        // ── Particle atlas ─────────────────────────────────────────
        // Multi-atlas: JSON describes frames across several sprite sheets.
        // Third argument is the base path for the sheet images.
        this.load.multiatlas('kenny-particles',
            'assets/kenny-particles.json', 'assets/');
    }

    create() {
        this.scene.start('platformerScene');
    }
}

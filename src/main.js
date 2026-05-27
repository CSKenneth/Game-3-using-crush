/**
 * main.js - Phaser game configuration and startup for Platform Improvement Kit
 *
 * Sets up:
 *   - Arcade physics with world gravity and debug drawing on by default
 *   - Pixel-art rendering (no texture smoothing) at 2× zoom
 *   - Scene list: Load → Platformer
 *   - DOM target: <div id="phaser-game">
 */

const config = {
    type: Phaser.AUTO,
    width: 720,
    height: 450,
    zoom: 2,
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: {
            debug: true,
            gravity: { y: 1500 }
        }
    },
    scene: [Load, Platformer],
    parent: 'phaser-game'
};

const game = new Phaser.Game(config);

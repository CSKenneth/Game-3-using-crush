/**
 * ParticleManager.js - Particle effects module for Platform Improvement Kit
 *
 * Manages two particle emitter types:
 * - Walking: subtle dust puffs that trail behind the player on the ground
 * - Jumping: star burst that fires outward when the player jumps
 *
 * Uses the "kenny-particles" multi-atlas loaded in the Load scene.
 */
class ParticleManager {
    /**
     * Create the manager (no emitters yet — call createEmitters after scene is ready).
     * @param {Phaser.Scene} scene - The scene that owns the emitters
     */
    constructor(scene) {
        this.scene = scene;
        this.walkEmitter = null;
        this.jumpEmitter = null;
    }

    /**
     * Build both emitters.  Call once after assets are loaded.
     * @param {number} x - Initial emitter x position (player's x)
     * @param {number} y - Initial emitter y position (player's y)
     */
    createEmitters(x, y) {
        // Walking dust — small smoke puffs that shrink and float upward
        this.walkEmitter = this.scene.add.particles(x, y, 'kenny-particles', {
            frame: ['smoke_01.png', 'smoke_03.png'],
            scale: { start: 0.08, end: 0.01 },
            lifespan: 250,
            gravityY: -200,
            alpha: { start: 0.7, end: 0 },
            frequency: 60,
            emitting: false
        });
        this.walkEmitter.setDepth(5);

        // Jump burst — stars that shoot outward then fall
        this.jumpEmitter = this.scene.add.particles(x, y, 'kenny-particles', {
            frame: 'star_06.png',
            scale: { start: 0.12, end: 0 },
            speed: { min: 50, max: 100 },
            angle: { min: -180, max: 180 },
            lifespan: 400,
            gravityY: 300,
            quantity: 15,
            emitting: false
        });
        this.jumpEmitter.setDepth(15);
    }

    /** Start continuous walking particles (called when player moves on ground). */
    startWalking() {
        if (this.walkEmitter) {
            this.walkEmitter.emitting = true;
        }
    }

    /** Stop continuous walking particles (called when player stops or leaves ground). */
    stopWalking() {
        if (this.walkEmitter) {
            this.walkEmitter.emitting = false;
        }
    }

    /**
     * Fire a one-shot jump burst at the given position.
     * @param {number} x - Player's x at jump time
     * @param {number} y - Player's y at jump time
     */
    emitJump(x, y) {
        if (this.jumpEmitter) {
            this.jumpEmitter.setPosition(x, y);
            this.jumpEmitter.explode(15);
        }
    }

    /**
     * Reposition the walking emitter every frame so it tracks the player.
     * @param {number} x - Current player x
     * @param {number} y - Current player y
     */
    updateWalkPosition(x, y) {
        if (this.walkEmitter) {
            this.walkEmitter.setPosition(x, y);
        }
    }
}

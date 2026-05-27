/**
 * Player.js - Player character class for Platform Improvement Kit
 *
 * Extends Phaser.Physics.Arcade.Sprite to handle:
 * - Physics-based movement with acceleration and drag
 * - Double jump with coyote time for forgiving jump timing
 * - Respawn logic with temporary invincibility
 * - Visual flip based on movement direction
 */
class Player extends Phaser.Physics.Arcade.Sprite {
    /**
     * Create the player sprite and configure its physics body.
     * @param {Phaser.Scene} scene - The scene this player belongs to
     * @param {number} x - Initial x position
     * @param {number} y - Initial y position
     * @param {string} texture - Texture key for the player sprite
     */
    constructor(scene, x, y, texture) {
        super(scene, x, y, texture);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Collision body is smaller than the visual sprite for forgiving gameplay
        this.body.setSize(16, 12);
        this.body.setOffset(9, 15);
        this.setOrigin(0.5, 0.5);

        // Cap horizontal and vertical speed to prevent runaway velocities
        this.setMaxVelocity(220, 1000);
        this.setCollideWorldBounds(true);

        // Physics tuning constants (from DESIGN.md)
        this.ACCELERATION = 700;
        this.DRAG = 1200;
        this.JUMP_VELOCITY = -450;
        this.MAX_JUMPS = 2;
        this.COYOTE_MAX = 10;

        // Jump tracking state
        this.jumps = 0;
        this.coyoteFrames = 0;

        // Invincibility window after respawn prevents chain-deaths
        this.isInvincible = false;

        // Win flag freezes player input after reaching the bed
        this.isWon = false;
    }

    /**
     * Called every frame to process input and update physics.
     * @param {Phaser.Types.Input.Keyboard.CursorKeys} cursors - Arrow key state
     * @returns {string} Player state: 'jump', 'grounded', or 'airborne'
     */
    update(cursors) {
        if (this.isWon) return 'grounded';

        const grounded = this.body.touching.down || this.body.blocked.down;

        // Reset jump count and coyote timer when landing
        if (grounded) {
            this.coyoteFrames = this.COYOTE_MAX;
            this.jumps = 0;
        } else if (this.coyoteFrames > 0) {
            this.coyoteFrames--;
        }

        // Horizontal movement with acceleration for smooth start/stop feel
        if (cursors.left.isDown) {
            this.body.setAccelerationX(-this.ACCELERATION);
            this.setFlip(true, false);
        } else if (cursors.right.isDown) {
            this.body.setAccelerationX(this.ACCELERATION);
            this.setFlip(false, false);
        } else {
            this.body.setAccelerationX(0);
            this.body.setDragX(this.DRAG);
        }

        // Jump: first jump uses coyote time, second is an air jump
        if (Phaser.Input.Keyboard.JustDown(cursors.up)) {
            if (this.coyoteFrames > 0 && this.jumps === 0) {
                this.body.setVelocityY(this.JUMP_VELOCITY);
                this.jumps = 1;
                this.coyoteFrames = 0;
                return 'jump';
            } else if (this.jumps > 0 && this.jumps < this.MAX_JUMPS) {
                this.body.setVelocityY(this.JUMP_VELOCITY);
                this.jumps++;
                return 'jump';
            }
        }

        return grounded ? 'grounded' : 'airborne';
    }

    /**
     * Reset the player after death: teleport to start, clear velocity,
     * and grant 300ms of invincibility with a semi-transparent flicker.
     * @param {number} x - Respawn x position
     * @param {number} y - Respawn y position
     */
    respawn(x, y) {
        this.body.setVelocity(0, 0);
        this.body.setAcceleration(0, 0);
        this.setPosition(x, y);
        this.jumps = 0;
        this.coyoteFrames = 0;

        this.isInvincible = true;
        this.setAlpha(0.5);

        this.scene.time.delayedCall(300, () => {
            this.isInvincible = false;
            this.setAlpha(1);
        });
    }
}

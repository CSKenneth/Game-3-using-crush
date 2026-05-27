/**
 * Platformer.js - Main gameplay scene for Platform Improvement Kit
 *
 * Responsibilities split into helper methods to keep create/update concise:
 *   createMap()          — tilemap, tilesets, layers, collision
 *   createObjects()      — food items and bed from the Objects layer
 *   setupCamera()        — follow, deadzone, bounds, dynamic offset
 *   setupInput()         — arrow keys, R restart, D debug toggle
 *   handleCollisions()   — overlap/collider callbacks
 *   updateCameraOffset() — shift camera ahead of the player
 */
class Platformer extends Phaser.Scene {
    constructor() {
        super('platformerScene');
    }

    create() {
        this.createMap();
        this.createObjects();
        this.setupCamera();
        this.setupInput();
        this.handleCollisions();

        // Particle manager (uses the kenny-particles atlas)
        this.particles = new ParticleManager(this);
        this.particles.createEmitters(this.player.x, this.player.y);

        // Win state flag
        this.won = false;
    }

    // ── Map ───────────────────────────────────────────────────────

    createMap() {
        this.map = this.add.tilemap("platformer-level-1", 18, 18, 45, 25);

        // Use the actual texture keys that were loaded in Load.js
        this.tileset1 = this.map.addTilesetImage("kenny_tilemap_packed", "kenny_tilemap_packed");
        this.tileset2 = this.map.addTilesetImage("food_tilemap_packed", "food_tilemap_packed");
        this.tileset3 = this.map.addTilesetImage("industrial_tilemap_packed", "kenny_tilemap_packed_2");
        this.tileset4 = this.map.addTilesetImage("industrial_tilemap_packed_2", "industrial_tilemap_packed_2");
        this.tileset5 = this.map.addTilesetImage("kenny_tilemap_packed_2", "kenny_tilemap_packed_2");
        this.tileset6 = this.map.addTilesetImage("kenny_food_tilemap_packed", "kenny_food_tilemap_packed");
        this.tileset7 = this.map.addTilesetImage("city_tilemap_packed", "city_tilemap_packed");

        this.groundLayer = this.map.createLayer(
            "Ground-n-Platforms",
            [this.tileset1, this.tileset2, this.tileset3, this.tileset4, this.tileset5, this.tileset6, this.tileset7],
            0,
            0
        );

        this.looksLayer = this.map.createLayer(
            "Looks",
            [this.tileset1, this.tileset2, this.tileset3, this.tileset4, this.tileset5, this.tileset6],
            0,
            0
        );

        this.deathLayer = this.map.createLayer(
            "Death",
            [this.tileset1, this.tileset2, this.tileset3, this.tileset4, this.tileset5, this.tileset6],
            0,
            0
        );

        // Enable collision on tiles flagged with the custom "collides" property
        this.groundLayer.setCollisionByProperty({ collides: true });
        this.deathLayer.setCollisionByProperty({ collides: true });

        // Player at the starting position from DESIGN.md
        this.player = new Player(this, 50, 50, 'fox');
        this.player.setDepth(10);

        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    }

    // ── Objects ────────────────────────────────────────────────────

    createObjects() {
        const objectLayer = this.map.getObjectLayer('Objects');

        // Static groups let us use refreshBody() after changing origins
        this.foodGroup = this.physics.add.staticGroup();
        this.bedGroup  = this.physics.add.staticGroup();
        this.bedSprite = null;

        objectLayer.objects.forEach(obj => {
            // Tiled tile-objects store y at the bottom edge,
            // so we adjust to get the center point for our sprite.
            const cx = obj.x + obj.width / 2;
            const cy = obj.y - obj.height / 2;

            if (obj.name === 'food') {
                const food = this.foodGroup.create(cx, cy, 'food');
                food.setOrigin(0.5, 0.5);
                food.refreshBody();
                food.setDepth(10);
            } else if (obj.name === 'bed') {
                this.bedSprite = this.bedGroup.create(cx, cy, 'bed');
                this.bedSprite.setOrigin(0.5, 0.5);
                this.bedSprite.refreshBody();
                this.bedSprite.setDepth(10);
            }
        });
    }

    // ── Camera ─────────────────────────────────────────────────────

    setupCamera() {
        const cam = this.cameras.main;
        cam.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        cam.startFollow(this.player, false, 0.08, 0.08);
        cam.setDeadzone(10, 10);
    }

    /**
     * Shift the camera's follow offset so it leads the player
     * in the direction they're moving.
     */
    updateCameraOffset() {
        const cam = this.cameras.main;
        if (this.player.body.velocity.x > 0) {
            cam.followOffset.x = -140;   // player left of center
        } else if (this.player.body.velocity.x < 0) {
            cam.followOffset.x = 120;    // player right of center
        } else {
            cam.followOffset.x = 0;      // centered when still
        }
    }

    // ── Input ──────────────────────────────────────────────────────

    setupInput() {
        this.cursors = this.input.keyboard.createCursorKeys();

        // R = full scene restart
        this.input.keyboard.on('keydown-R', () => {
            this.scene.restart();
        });

        // D = toggle physics debug rendering
        this.input.keyboard.on('keydown-D', () => {
            this.physics.world.debugGraphic.clear();
            this.physics.world.drawDebug =
                !this.physics.world.drawDebug;
            this.physics.world.debugGraphic.setVisible(
                this.physics.world.drawDebug);
        });
    }

    // ── Collisions ─────────────────────────────────────────────────

    handleCollisions() {
        // Player stands on solid platforms
        this.physics.add.collider(this.player, this.groundLayer);

        // Overlap with death tiles triggers respawn
        /*this.physics.add.overlap(this.player, this.deathLayer, () => {
            if (!this.player.isInvincible && !this.won) {
                this.cameras.main.shake(100, 0.005);
                this.player.respawn(50, 50);
            }
        });*/
        

        // Collecting food plays a sound and removes the item
        this.physics.add.overlap(this.player, this.foodGroup,
            (player, food) => {
                this.sound.play('coin_sfx', { volume: 0.5 });
                food.destroy();
            }
        );

        // Touching the bed wins the game
        if (this.bedSprite) {
            this.physics.add.overlap(this.player, this.bedSprite, () => {
                this.winGame();
            });
        }

        // Falling off the bottom of the world also kills the player
        this.player.body.onWorldBounds = true;
        this.physics.world.on('worldbounds', (body, up, down, left, right) => {
            if (body.gameObject === this.player && down &&
                !this.player.isInvincible && !this.won) {
                this.cameras.main.shake(100, 0.005);
                this.player.respawn(50, 50);
            }
        });
    }

    /**
     * Win state: freeze physics and show the victory message.
     */
    winGame() {
        if (this.won) return;
        this.won = true;
        this.player.isWon = true;
        this.physics.pause();

        this.add.text(
            this.cameras.main.worldView.centerX,
            this.cameras.main.worldView.centerY,
            'The fox falls asleep...',
            {
                fontFamily: 'monospace',
                fontSize: '24px',
                color: '#ffffff',
                stroke: '#000000',
                strokeThickness: 4
            }
        ).setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(50);
    }

    // ── Game Loop ──────────────────────────────────────────────────

    update() {
        if (this.won) return;

        const state = this.player.update(this.cursors);
        this.updateCameraOffset();

        // Walking particles — only emit while moving on the ground
        const moving = Math.abs(this.player.body.velocity.x) > 10;
        const grounded = state === 'grounded';

        this.particles.updateWalkPosition(this.player.x, this.player.y);

        if (grounded && moving) {
            this.particles.startWalking();
        } else {
            this.particles.stopWalking();
        }

        // Jump burst + sound
        if (state === 'jump') {
            this.sound.play('jump_sfx', { volume: 0.5 });
            this.particles.emitJump(this.player.x, this.player.y);
        }
    }
}

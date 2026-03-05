System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, __checkObsolete__, __checkObsoleteInNamespace__, _decorator, Component, Node, Prefab, instantiate, Vec3, find, _dec, _dec2, _dec3, _dec4, _dec5, _dec6, _class, _class2, _descriptor, _descriptor2, _descriptor3, _descriptor4, _descriptor5, _crd, ccclass, property, RackBuilder;

  function _initializerDefineProperty(target, property, descriptor, context) { if (!descriptor) return; Object.defineProperty(target, property, { enumerable: descriptor.enumerable, configurable: descriptor.configurable, writable: descriptor.writable, value: descriptor.initializer ? descriptor.initializer.call(context) : void 0 }); }

  function _applyDecoratedDescriptor(target, property, decorators, descriptor, context) { var desc = {}; Object.keys(descriptor).forEach(function (key) { desc[key] = descriptor[key]; }); desc.enumerable = !!desc.enumerable; desc.configurable = !!desc.configurable; if ('value' in desc || desc.initializer) { desc.writable = true; } desc = decorators.slice().reverse().reduce(function (desc, decorator) { return decorator(target, property, desc) || desc; }, desc); if (context && desc.initializer !== void 0) { desc.value = desc.initializer ? desc.initializer.call(context) : void 0; desc.initializer = undefined; } if (desc.initializer === void 0) { Object.defineProperty(target, property, desc); desc = null; } return desc; }

  function _initializerWarningHelper(descriptor, context) { throw new Error('Decorating class property failed. Please ensure that ' + 'transform-class-properties is enabled and runs after the decorators transform.'); }

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
      __checkObsolete__ = _cc.__checkObsolete__;
      __checkObsoleteInNamespace__ = _cc.__checkObsoleteInNamespace__;
      _decorator = _cc._decorator;
      Component = _cc.Component;
      Node = _cc.Node;
      Prefab = _cc.Prefab;
      instantiate = _cc.instantiate;
      Vec3 = _cc.Vec3;
      find = _cc.find;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "ed9f7Ol2KtD3YJbTLeAKD03", "RackBuilder", undefined);

      __checkObsolete__(['_decorator', 'Component', 'Node', 'Prefab', 'instantiate', 'Vec3', 'find']);

      ({
        ccclass,
        property
      } = _decorator);
      /**
       * RackBuilder — HexaSort circular shelf rack.
       *
       * Bottom → Top layout:
       *   [0] Shelf_Bottom  → Shelf_Circle_2 (solid wide cap)
       *   [1] Shelf_Mid_0   → Shelf_Circle   (disc with front gap)
       *   [2] Shelf_Mid_1   → Shelf_Circle
       *   [3] Shelf_Mid_2   → Shelf_Circle
       *   [4] Shelf_Mid_3   → Shelf_Circle
       *   [5] Shelf_Top     → Shelf_Circle_2 (solid wide cap)
       *   + Central pole    → Shelf_Base / round_base (thin column)
       *
       * Canvas (1280×720 landscape). Camera uses perspective projection.
       * We want the rack to fill ~80% of screen height.
       *
       * Key formula:
       *   visible_height_at_dist = 2 * Z * tan(FOV/2)
       *   FOV=52°, Z=480 → h ≈ 2*480*tan(26°) ≈ 470 units visible vertically
       *   Disc radius ≈ 155 units (at scale 155), so visible_width = ~300 units
       *   Shelf spacing = 55 → total rack height = 5*55 = 275 → fits comfortably
       */

      _export("RackBuilder", RackBuilder = (_dec = ccclass('RackBuilder'), _dec2 = property({
        type: Prefab
      }), _dec3 = property({
        type: Prefab
      }), _dec4 = property(Node), _dec5 = property(Node), _dec6 = property(Node), _dec(_class = (_class2 = class RackBuilder extends Component {
        constructor() {
          super(...arguments);

          _initializerDefineProperty(this, "shelfCirclePrefab", _descriptor, this);

          // Shelf_Circle.fbx — mid discs (has front gap)
          _initializerDefineProperty(this, "shelfCircle2Prefab", _descriptor2, this);

          // Shelf_Circle_2.fbx — solid cap discs
          _initializerDefineProperty(this, "rackContainer", _descriptor3, this);

          _initializerDefineProperty(this, "mainCamera", _descriptor4, this);

          _initializerDefineProperty(this, "canvasNode", _descriptor5, this);

          // 2D Canvas — disabled to hide background
          // ── Layout ──────────────────────────────────────────────────────
          this.MID_SCALE_XZ = 140;
          // mid shelf disc width
          this.CAP_SCALE_XZ = 152;
          // top/bottom cap width (slightly wider)
          this.DISC_SCALE_Y = 100;
          // disc thickness (FBX natural scale)
          this.SHELF_SPACING = 50;
          // gap: total rack height = 5x50 = 250 units
          this.NUM_MID = 4;
          // number of mid shelves
          // Rack spans: -165 → +85.  Centre ≈ Y = -40
          this.BOTTOM_Y = -165;
        }

        start() {
          this.buildRack();
          this.positionCamera();
          this.hideBackground();
        } // ─────────────────────────────────────────────────────────────


        buildRack() {
          if (!this.rackContainer) {
            console.error('[RackBuilder] rackContainer not set!');
            return;
          } // Clean up any previous run


          ['Shelf_Bottom', 'Shelf_Top', 'Shelf_Mid_0', 'Shelf_Mid_1', 'Shelf_Mid_2', 'Shelf_Mid_3'].forEach(n => {
            var _this$rackContainer$g;

            (_this$rackContainer$g = this.rackContainer.getChildByName(n)) == null || _this$rackContainer$g.destroy();
          }); // ── Central pole ────────────────────────────────────────────

          var poleRoot = this.rackContainer.getChildByName('Shelf_Base');

          if (poleRoot) {
            // Centre pole on Y midpoint of rack
            var midY = this.BOTTOM_Y + this.SHELF_SPACING * this.NUM_MID * 0.5;
            poleRoot.setPosition(0, midY, 0); // Thin X/Z so it's a slim column; tall Y to span the whole rack

            poleRoot.setScale(15, 480, 15);
          } // ── Bottom cap ───────────────────────────────────────────────


          if (this.shelfCircle2Prefab) {
            var bot = instantiate(this.shelfCircle2Prefab);
            bot.name = 'Shelf_Bottom';
            bot.setPosition(0, this.BOTTOM_Y, 0);
            bot.setScale(this.CAP_SCALE_XZ, this.DISC_SCALE_Y, this.CAP_SCALE_XZ);
            this.rackContainer.addChild(bot);
          } // ── 4 mid shelves ─────────────────────────────────────────


          if (this.shelfCirclePrefab) {
            for (var i = 0; i < this.NUM_MID; i++) {
              var mid = instantiate(this.shelfCirclePrefab);
              mid.name = "Shelf_Mid_" + i;
              mid.setPosition(0, this.BOTTOM_Y + this.SHELF_SPACING * (i + 1), 0);
              mid.setScale(this.MID_SCALE_XZ, this.DISC_SCALE_Y, this.MID_SCALE_XZ);
              this.rackContainer.addChild(mid);
            }
          } // ── Top cap ──────────────────────────────────────────────────


          if (this.shelfCircle2Prefab) {
            var top = instantiate(this.shelfCircle2Prefab);
            top.name = 'Shelf_Top';
            top.setPosition(0, this.BOTTOM_Y + this.SHELF_SPACING * (this.NUM_MID + 1), 0);
            top.setScale(this.CAP_SCALE_XZ, this.DISC_SCALE_Y, this.CAP_SCALE_XZ);
            this.rackContainer.addChild(top);
          }

          var h = this.SHELF_SPACING * (this.NUM_MID + 1);
          console.log("[RackBuilder] Rack built. Y: " + this.BOTTOM_Y + " \u2192 " + (this.BOTTOM_Y + h) + " (h=" + h + ")");
        } // ─────────────────────────────────────────────────────────────


        positionCamera() {
          if (!this.mainCamera) return; // Rack: Y spans -165 → +110. Centre ≈ Y = -28.
          // Camera: slightly above centre, pulled back Z=600
          // Vertical FOV=52° → at Z=600 visible height ≈ 2*600*tan(26°) ≈ 586 units
          // Disc radius 152 (X/Z scale) → visible width at Z=600 easily covers 300 units

          this.mainCamera.setPosition(new Vec3(0, 100, 600));
          this.mainCamera.setRotationFromEuler(-28, 0, 0);
          console.log('[RackBuilder] Camera → pos(0,100,600) rot(-28°,0°,0°)');
        } // ─────────────────────────────────────────────────────────────


        hideBackground() {
          var _this$canvasNode;

          var node = (_this$canvasNode = this.canvasNode) != null ? _this$canvasNode : find('Canvas');

          if (node) {
            node.active = false;
            console.log('[RackBuilder] Background hidden.');
          }
        }

      }, (_descriptor = _applyDecoratedDescriptor(_class2.prototype, "shelfCirclePrefab", [_dec2], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "shelfCircle2Prefab", [_dec3], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor3 = _applyDecoratedDescriptor(_class2.prototype, "rackContainer", [_dec4], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor4 = _applyDecoratedDescriptor(_class2.prototype, "mainCamera", [_dec5], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      }), _descriptor5 = _applyDecoratedDescriptor(_class2.prototype, "canvasNode", [_dec6], {
        configurable: true,
        enumerable: true,
        writable: true,
        initializer: function initializer() {
          return null;
        }
      })), _class2)) || _class));

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=009a0fc9971b57a0dadf11cbddee1c1109273f6e.js.map
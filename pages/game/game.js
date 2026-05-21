/**
 * 游戏主逻辑
 * 整合物理引擎、渲染器和用户交互
 */

const { TABLE, BALL_INITIAL_POSITIONS, PHYSICS, GAME_STATE } = require('../../utils/constants');
const { Ball, updateBalls, allBallsStopped, getMovingBalls } = require('../../utils/physics');
const Renderer = require('../../utils/renderer');

Page({
  data: {
    gameState: GAME_STATE.AIMING,
    currentPlayer: 1,
    score: [0, 0],
    balls: [],
  },

  onLoad() {
    this.initGame();
  },

  /**
   * 初始化游戏
   */
  initGame() {
    // 获取 Canvas 上下文
    const query = wx.createSelectorQuery();
    query.select('#gameCanvas')
      .fields({ node: true, size: true })
      .exec((res) => {
        if (!res[0]) {
          console.error('Canvas not found');
          return;
        }

        const canvas = res[0].node;
        const ctx = canvas.getContext('2d');
        
        // 设置 Canvas 尺寸
        const dpr = wx.getSystemInfoSync().pixelRatio;
        canvas.width = res[0].width * dpr;
        canvas.height = res[0].height * dpr;
        ctx.scale(dpr, dpr);

        this.canvas = canvas;
        this.ctx = ctx;
        this.canvasWidth = res[0].width;
        this.canvasHeight = res[0].height;

        // 创建渲染器
        this.renderer = new Renderer(ctx, res[0].width, res[0].height);

        // 初始化球
        this.initBalls();

        // 游戏状态
        this.gameState = GAME_STATE.AIMING;
        this.currentPlayer = 1;
        this.score = [0, 0];
        this.isDragging = false;
        this.aimStart = { x: 0, y: 0 };
        this.aimEnd = { x: 0, y: 0 };

        // 开始游戏循环
        this.startGameLoop();

        // 绑定触摸事件
        this.bindTouchEvents();
      });
  },

  /**
   * 初始化所有球
   */
  initBalls() {
    this.balls = BALL_INITIAL_POSITIONS.map(pos => {
      return new Ball(pos.id, pos.x, pos.y, pos.color);
    });

    // 找到白球（母球）并单独保存引用
    this.cueBall = this.balls[0];
  },

  /**
   * 开始游戏循环
   */
  startGameLoop() {
    const loop = () => {
      if (this.gameState === GAME_STATE.MOVING) {
        // 更新物理
        updateBalls(this.balls);

        // 检查入袋
        this.checkPockets();

        // 检查是否所有球都停止
        if (allBallsStopped(this.balls)) {
          this.onAllBallsStopped();
        }
      }

      // 渲染
      this.renderer.render(this.balls, this.gameState, {
        score1: this.score[0],
        score2: this.score[1],
        currentPlayer: this.currentPlayer
      });

      // 继续循环
      this.canvas.requestAnimationFrame(loop);
    };

    this.canvas.requestAnimationFrame(loop);
  },

  /**
   * 绑定触摸事件
   */
  bindTouchEvents() {
    this.canvas.addEventListener('touchstart', (e) => {
      this.onTouchStart(e);
    });

    this.canvas.addEventListener('touchmove', (e) => {
      this.onTouchMove(e);
    });

    this.canvas.addEventListener('touchend', (e) => {
      this.onTouchEnd(e);
    });
  },

  /**
   * 触摸开始
   */
  onTouchStart(e) {
    if (this.gameState !== GAME_STATE.AIMING) return;

    const touch = e.touches[0];
    const x = touch.x;
    const y = touch.y;

    // 检查是否点击到白球
    if (this.isPointInBall(x, y, this.cueBall)) {
      this.isDragging = true;
      this.aimStart = { x: this.cueBall.x, y: this.cueBall.y };
      this.aimEnd = { x, y };
    }
  },

  /**
   * 触摸移动
   */
  onTouchMove(e) {
    if (!this.isDragging || this.gameState !== GAME_STATE.AIMING) return;

    const touch = e.touches[0];
    this.aimEnd = { x: touch.x, y: touch.y };

    // 计算力度
    const dx = this.aimEnd.x - this.aimStart.x;
    const dy = this.aimEnd.y - this.aimStart.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const power = Math.min(distance / 100, 1); // 最大力度为1

    // 更新渲染器的瞄准线和力度
    this.renderer.setAimLine({
      startX: this.aimStart.x,
      startY: this.aimStart.y,
      endX: this.aimEnd.x,
      endY: this.aimEnd.y
    });
    this.renderer.setCuePower(power);
  },

  /**
   * 触摸结束
   */
  onTouchEnd(e) {
    if (!this.isDragging || this.gameState !== GAME_STATE.AIMING) return;

    this.isDragging = false;

    // 计算击球方向（反向）
    const dx = this.aimStart.x - this.aimEnd.x;
    const dy = this.aimStart.y - this.aimEnd.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 10) {
      // 滑动距离太小，不击球
      this.renderer.setAimLine(null);
      this.renderer.setCuePower(0);
      return;
    }

    // 计算力度
    const power = Math.min(distance / 100, 1);
    const powerX = (dx / distance) * power * 20;
    const powerY = (dy / distance) * power * 20;

    // 击球
    this.cueBall.shoot(powerX, powerY);

    // 更新游戏状态
    this.gameState = GAME_STATE.MOVING;

    // 清除瞄准线和球杆
    this.renderer.setAimLine(null);
    this.renderer.setCuePower(0);
  },

  /**
   * 检查点是否在球内
   */
  isPointInBall(x, y, ball) {
    if (!ball.active || ball.inHole) return false;
    
    const dx = x - ball.x;
    const dy = y - ball.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return distance <= ball.radius;
  },

  /**
   * 检查是否有球入袋
   */
  checkPockets() {
    const pockets = TABLE.pockets;
    
    this.balls.forEach(ball => {
      if (ball.checkPocket(pockets)) {
        console.log(`Ball ${ball.id} pocketed!`);
        
        // 如果是白球入袋，犯规
        if (ball.id === 0) {
          this.onScratch();
        }
      }
    });
  },

  /**
   * 白球入袋（犯规）
   */
  onScratch() {
    this.gameState = GAME_STATE.SCRATCH;
    
    // 1秒后重置白球
    setTimeout(() => {
      this.cueBall.reset(
        TABLE.x + TABLE.width * 0.25,
        TABLE.y + TABLE.height * 0.75
      );
      this.switchPlayer();
      this.gameState = GAME_STATE.AIMING;
    }, 1000);
  },

  /**
   * 所有球停止时调用
   */
  onAllBallsStopped() {
    // 检查是否有球入袋（已在 checkPockets 中处理）
    
    // 切换到下一个玩家
    this.switchPlayer();
    
    // 回到瞄准状态
    this.gameState = GAME_STATE.AIMING;
  },

  /**
   * 切换玩家
   */
  switchPlayer() {
    this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
  },

  /**
   * 重置游戏
   */
  resetGame() {
    this.initBalls();
    this.gameState = GAME_STATE.AIMING;
    this.currentPlayer = 1;
    this.score = [0, 0];
  },

  onUnload() {
    // 清理资源
  }
});

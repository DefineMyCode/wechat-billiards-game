/**
 * 渲染器模块
 * 负责在 Canvas 上绘制游戏元素
 */

const { TABLE, BALL } = require('./constants');

/**
 * 渲染器类
 */
class Renderer {
  constructor(ctx, canvasWidth, canvasHeight) {
    this.ctx = ctx;
    this.width = canvasWidth;
    this.height = canvasHeight;
    this.aimLine = null;      // 瞄准线信息
    this.cuePower = 0;        // 击球力度
    this.showCue = false;      // 是否显示球杆
  }

  /**
   * 清除画布
   */
  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  /**
   * 绘制台球桌
   */
  drawTable() {
    const ctx = this.ctx;
    const { x, width, height, cushion, color, cushionColor, borderColor } = TABLE;

    // 绘制外边框（深色）
    ctx.fillStyle = borderColor;
    ctx.fillRect(x - cushion, y - cushion, width + cushion * 2, height + cushion * 2);

    // 绘制边库（木纹色）
    ctx.fillStyle = cushionColor;
    ctx.fillRect(x - cushion + 5, y - cushion + 5, width + cushion * 2 - 10, height + cushion * 2 - 10);

    // 绘制桌面（绿色）
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);

    // 绘制桌面纹理（网格线）
    ctx.strokeStyle = '#3d6b2a';
    ctx.lineWidth = 1;
    
    // 横线
    for (let i = 1; i < 6; i++) {
      const lineY = y + (height / 6) * i;
      ctx.beginPath();
      ctx.moveTo(x, lineY);
      ctx.lineTo(x + width, lineY);
      ctx.stroke();
    }

    // 绘制袋口
    this.drawPockets();
  }

  /**
   * 绘制袋口
   */
  drawPockets() {
    const ctx = this.ctx;
    const { x, y } = TABLE;
    const pockets = TABLE.pockets;

    ctx.fillStyle = '#000000';
    pockets.forEach(pocket => {
      const pocketX = x + pocket.x;
      const pocketY = y + pocket.y;
      
      ctx.beginPath();
      ctx.arc(pocketX, pocketY, pocket.radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  /**
   * 绘制所有球
   * @param {Array} balls - 球数组
   */
  drawBalls(balls) {
    balls.forEach(ball => {
      if (ball.active && !ball.inHole) {
        this.drawBall(ball);
      }
    });
  }

  /**
   * 绘制单个球
   * @param {Ball} ball - 球对象
   */
  drawBall(ball) {
    const ctx = this.ctx;
    const { x, y, radius, color, id, isStriped } = ball;

    // 绘制球体阴影
    ctx.beginPath();
    ctx.arc(x + 2, y + 2, radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fill();

    // 绘制球体
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    
    // 创建径向渐变（模拟3D效果）
    const gradient = ctx.createRadialGradient(
      x - radius * 0.3, y - radius * 0.3, radius * 0.1,
      x, y, radius
    );
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.3, color);
    gradient.addColorStop(1, this.darkenColor(color, 0.5));
    
    ctx.fillStyle = gradient;
    ctx.fill();

    // 绘制球边线
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    ctx.stroke();

    // 如果是条纹球，绘制条纹
    if (isStriped && id > 0) {
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = radius * 0.4;
      ctx.stroke();
    }

    // 绘制球编号（如果有）
    if (id > 0) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `${radius * 0.9}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(id.toString(), x, y);
    }
  }

  /**
   * 加深颜色
   * @param {string} color - 十六进制颜色
   * @param {number} factor - 加深因子 (0-1)
   * @returns {string} 加深后的颜色
   */
  darkenColor(color, factor) {
    const hex = color.replace('#', '');
    const r = Math.floor(parseInt(hex.substring(0, 2), 16) * (1 - factor));
    const g = Math.floor(parseInt(hex.substring(2, 4), 16) * (1 - factor));
    const b = Math.floor(parseInt(hex.substring(4, 6), 16) * (1 - factor));
    
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  /**
   * 设置瞄准线
   * @param {Object} aimInfo - 瞄准信息 {startX, startY, endX, endY}
   */
  setAimLine(aimInfo) {
    this.aimLine = aimInfo;
  }

  /**
   * 设置击球力度
   * @param {number} power - 力度值 (0-1)
   */
  setCuePower(power) {
    this.cuePower = power;
    this.showCue = power > 0;
  }

  /**
   * 绘制瞄准线和球杆
   */
  drawAimAndCue() {
    if (!this.aimLine) return;

    const ctx = this.ctx;
    const { startX, startY, endX, endY } = this.aimLine;

    // 绘制瞄准线（虚线）
    ctx.beginPath();
    ctx.setLineDash([10, 10]);
    ctx.moveTo(startX, startY);
    
    // 反向延长线（瞄准方向）
    const dx = endX - startX;
    const dy = endY - startY;
    const aimLength = 100;
    const aimX = startX - dx * aimLength / Math.sqrt(dx * dx + dy * dy);
    const aimY = startY - dy * aimLength / Math.sqrt(dx * dx + dy * dy);
    
    ctx.lineTo(aimX, aimY);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]); // 重置虚线

    // 绘制球杆
    if (this.showCue) {
      const cueLength = 150 + this.cuePower * 100;
      const cueX = startX - dx * cueLength / Math.sqrt(dx * dx + dy * dy);
      const cueY = startY - dy * cueLength / Math.sqrt(dx * dx + dy * dy);

      // 球杆阴影
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(cueX + 3, cueY + 3);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.lineWidth = 8;
      ctx.stroke();

      // 球杆主体
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(cueX, cueY);
      ctx.strokeStyle = '#F5DEB3';
      ctx.lineWidth = 6;
      ctx.stroke();

      // 球杆尖端（白色）
      ctx.beginPath();
      ctx.arc(startX, startY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
    }
  }

  /**
   * 绘制游戏信息
   * @param {string} state - 游戏状态
   * @param {number} score1 - 玩家1分数
   * @param {number} score2 - 玩家2分数
   * @param {number} currentPlayer - 当前玩家
   */
  drawGameInfo(state, score1 = 0, score2 = 0, currentPlayer = 1) {
    const ctx = this.ctx;
    
    // 绘制分数
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '24px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`P1: ${score1}`, 20, 20);
    ctx.fillText(`P2: ${score2}`, 20, 50);
    
    // 绘制当前玩家指示
    ctx.fillStyle = currentPlayer === 1 ? '#FFD700' : '#C0C0C0';
    ctx.fillText(`Player ${currentPlayer}'s Turn`, 20, 80);

    // 绘制状态提示
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '20px Arial';
    let statusText = '';
    switch (state) {
      case 'aiming':
        statusText = 'Pull back to aim';
        break;
      case 'moving':
        statusText = 'Balls moving...';
        break;
      case 'scratch':
        statusText = 'Scratch! White ball in hole!';
        break;
      case 'game_over':
        statusText = 'Game Over!';
        break;
    }
    
    if (statusText) {
      ctx.textAlign = 'center';
      ctx.fillText(statusText, this.width / 2, 20);
    }
  }

  /**
   * 绘制一帧完整画面
   * @param {Array} balls - 球数组
   * @param {string} gameState - 游戏状态
   * @param {Object} gameInfo - 游戏信息
   */
  render(balls, gameState, gameInfo = {}) {
    this.clear();
    this.drawTable();
    this.drawBalls(balls);
    this.drawAimAndCue();
    this.drawGameInfo(
      gameState,
      gameInfo.score1 || 0,
      gameInfo.score2 || 0,
      gameInfo.currentPlayer || 1
    );
  }
}

module.exports = Renderer;

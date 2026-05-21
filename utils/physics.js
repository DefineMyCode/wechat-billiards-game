/**
 * 物理引擎模块
 * 处理球的运动、碰撞检测和响应
 */

const { TABLE, BALL, PHYSICS } = require('./constants');

/**
 * 球类
 */
class Ball {
  constructor(id, x, y, color) {
    this.id = id;             // 球的编号
    this.x = x;               // x坐标
    this.y = y;               // y坐标
    this.vx = 0;              // x方向速度
    this.vy = 0;              // y方向速度
    this.radius = BALL.radius; // 半径
    this.mass = BALL.mass;    // 质量
    this.color = color;        // 颜色
    this.isStriped = BALL.stripe.includes(id); // 是否为条纹球
    this.active = true;        // 是否活跃（未入袋）
    this.inHole = false;       // 是否已入袋
  }

  /**
   * 更新球的位置
   */
  update() {
    // 如果球不活跃或速度很小，直接返回
    if (!this.active || this.inHole) return;
    
    const speed = this.getSpeed();
    if (speed < PHYSICS.minSpeed) {
      this.vx = 0;
      this.vy = 0;
      return;
    }

    // 应用摩擦力
    this.vx *= PHYSICS.friction;
    this.vy *= PHYSICS.friction;

    // 更新位置
    this.x += this.vx;
    this.y += this.vy;

    // 边界检查（与边库的碰撞）
    this.checkCushionCollision();
  }

  /**
   * 获取球的速度大小
   */
  getSpeed() {
    return Math.sqrt(this.vx * this.vx + this.vy * this.vy);
  }

  /**
   * 检查是否与边库碰撞
   */
  checkCushionCollision() {
    const tableLeft = TABLE.x;
    const tableRight = TABLE.x + TABLE.width;
    const tableTop = TABLE.y;
    const tableBottom = TABLE.y + TABLE.height;

    // 左库碰撞
    if (this.x - this.radius < tableLeft) {
      this.x = tableLeft + this.radius;
      this.vx = -this.vx * PHYSICS.cushionRestitution;
    }

    // 右库碰撞
    if (this.x + this.radius > tableRight) {
      this.x = tableRight - this.radius;
      this.vx = -this.vx * PHYSICS.cushionRestitution;
    }

    // 上库碰撞
    if (this.y - this.radius < tableTop) {
      this.y = tableTop + this.radius;
      this.vy = -this.vy * PHYSICS.cushionRestitution;
    }

    // 下库碰撞
    if (this.y + this.radius > tableBottom) {
      this.y = tableBottom - this.radius;
      this.vy = -this.vy * PHYSICS.cushionRestitution;
    }
  }

  /**
   * 检查是否入袋
   * @param {Array} pockets - 袋口数组
   * @returns {boolean} 是否入袋
   */
  checkPocket(pockets) {
    if (!this.active || this.inHole) return false;

    for (let pocket of pockets) {
      const dx = this.x - (TABLE.x + pocket.x);
      const dy = this.y - (TABLE.y + pocket.y);
      const distance = Math.sqrt(dx * dx + dy * dy);

      // 如果球心到袋口中心的距离小于袋口半径
      if (distance < pocket.radius) {
        this.inHole = true;
        this.active = false;
        this.vx = 0;
        this.vy = 0;
        return true;
      }
    }

    return false;
  }

  /**
   * 击球
   * @param {number} powerX - x方向力度
   * @param {number} powerY - y方向力度
   */
  shoot(powerX, powerY) {
    if (!this.active || this.inHole) return;

    this.vx = powerX * PHYSICS.cuePower;
    this.vy = powerY * PHYSICS.cuePower;

    // 限制最大速度
    const speed = this.getSpeed();
    if (speed > PHYSICS.maxSpeed) {
      const scale = PHYSICS.maxSpeed / speed;
      this.vx *= scale;
      this.vy *= scale;
    }
  }

  /**
   * 重置球的位置
   * @param {number} x - 新x坐标
   * @param {number} y - 新y坐标
   */
  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.active = true;
    this.inHole = false;
  }
}

/**
 * 检查两个球是否碰撞
 * @param {Ball} ball1 - 球1
 * @param {Ball} ball2 - 球2
 * @returns {boolean} 是否碰撞
 */
function checkBallCollision(ball1, ball2) {
  if (!ball1.active || !ball2.active || ball1.inHole || ball2.inHole) {
    return false;
  }

  const dx = ball2.x - ball1.x;
  const dy = ball2.y - ball1.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  return distance <= (ball1.radius + ball2.radius);
}

/**
 * 处理两个球的碰撞响应
 * @param {Ball} ball1 - 球1
 * @param {Ball} ball2 - 球2
 */
function resolveBallCollision(ball1, ball2) {
  if (!ball1.active || !ball2.active) return;

  const dx = ball2.x - ball1.x;
  const dy = ball2.y - ball1.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // 如果已经重叠，先分离
  if (distance < ball1.radius + ball2.radius) {
    const overlap = ball1.radius + ball2.radius - distance;
    const separateX = (dx / distance) * overlap * 0.5;
    const separateY = (dy / distance) * overlap * 0.5;
    
    ball1.x -= separateX;
    ball1.y -= separateY;
    ball2.x += separateX;
    ball2.y += separateY;
  }

  // 计算碰撞法向量
  const nx = dx / distance;
  const ny = dy / distance;

  // 计算切向量
  const tx = -ny;
  const ty = nx;

  // 计算法向速度
  const v1n = nx * ball1.vx + ny * ball1.vy;
  const v2n = nx * ball2.vx + ny * ball2.vy;

  // 如果球在远离，不处理
  if (v1n - v2n < 0) return;

  // 计算碰撞后的法向速度（弹性碰撞公式）
  const m1 = ball1.mass;
  const m2 = ball2.mass;
  
  const v1nAfter = (v1n * (m1 - m2) + 2 * m2 * v2n) / (m1 + m2);
  const v2nAfter = (v2n * (m2 - m1) + 2 * m1 * v1n) / (m1 + m2);

  // 应用弹性系数
  const v1nFinal = v1nAfter * PHYSICS.restitution;
  const v2nFinal = v2nAfter * PHYSICS.restitution;

  // 计算切向速度（不变）
  const v1t = tx * ball1.vx + ty * ball1.vy;
  const v2t = tx * ball2.vx + ty * ball2.vy;

  // 重新组合速度向量
  ball1.vx = v1nFinal * nx + v1t * tx;
  ball1.vy = v1nFinal * ny + v1t * ty;
  ball2.vx = v2nFinal * nx + v2t * tx;
  ball2.vy = v2nFinal * ny + v2t * ty;
}

/**
 * 更新所有球的位置
 * @param {Array<Ball>} balls - 球数组
 */
function updateBalls(balls) {
  // 更新每个球的位置
  balls.forEach(ball => {
    ball.update();
  });

  // 检测球之间的碰撞
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      if (checkBallCollision(balls[i], balls[j])) {
        resolveBallCollision(balls[i], balls[j]);
      }
    }
  }
}

/**
 * 检查是否所有球都静止
 * @param {Array<Ball>} balls - 球数组
 * @returns {boolean} 是否所有球都静止
 */
function allBallsStopped(balls) {
  return balls.every(ball => {
    if (!ball.active || ball.inHole) return true;
    return ball.getSpeed() < PHYSICS.minSpeed;
  });
}

/**
 * 获取运动中的球
 * @param {Array<Ball>} balls - 球数组
 * @returns {Array<Ball>} 运动中的球
 */
function getMovingBalls(balls) {
  return balls.filter(ball => {
    if (!ball.active || ball.inHole) return false;
    return ball.getSpeed() >= PHYSICS.minSpeed;
  });
}

module.exports = {
  Ball,
  checkBallCollision,
  resolveBallCollision,
  updateBalls,
  allBallsStopped,
  getMovingBalls
};

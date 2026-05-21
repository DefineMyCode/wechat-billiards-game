/**
 * 游戏常量配置
 * 定义球桌、球、物理参数等常量
 */

// 画布尺寸（根据屏幕动态计算，这里提供基准值）
const CANVAS_WIDTH = 750;
const CANVAS_HEIGHT = 1334;

// 球桌配置
const TABLE = {
  // 球桌内边缘尺寸（物理尺寸，单位：像素）
  width: 700,
  height: 1200,
  
  // 球桌位置（居中）
  x: (CANVAS_WIDTH - 700) / 2,
  y: (CANVAS_HEIGHT - 1200) / 2,
  
  // 边库厚度
  cushion: 30,
  
  // 球桌颜色
  color: '#2d5016',        // 桌面绿色
  cushionColor: '#8B4513',  // 边库棕色
  borderColor: '#5C3317',   // 边框深棕色
  
  // 袋口位置（6个袋口，相对球桌内边缘的坐标）
  // 格式: {x, y, radius}
  pockets: [
    { x: 0, y: 0, radius: 25 },              // 左上
    { x: 700 / 2, y: 0, radius: 28 },         // 上中
    { x: 700, y: 0, radius: 25 },              // 右上
    { x: 0, y: 1200, radius: 25 },             // 左下
    { x: 700 / 2, y: 1200, radius: 28 },      // 下中
    { x: 700, y: 1200, radius: 25 },           // 右下
  ]
};

// 球的配置
const BALL = {
  radius: 15,           // 球半径
  mass: 1,              // 球质量
  colors: [
    '#FFFFFF',  // 0: 白球（母球）
    '#FFFF00',  // 1: 黄
    '#0000FF',  // 2: 蓝
    '#FF0000',  // 3: 红
    '#800080',  // 4: 紫
    '#FF8C00',  // 5: 橙
    '#008000',  // 6: 绿
    '#800000',  // 7: 栗色
    '#000000',  // 8: 黑
    '#FFFF00',  // 9: 黄条
    '#0000FF',  // 10: 蓝条
    '#FF0000',  // 11: 红条
    '#800080',  // 12: 紫条
    '#FF8C00',  // 13: 橙条
    '#008000',  // 14: 绿条
    '#800000',  // 15: 栗色条
  ],
  stripe: [9, 10, 11, 12, 13, 14, 15],  // 条纹球的编号
};

// 球的初始位置（三角形排列）
// 以球桌中心偏下为三角形顶点，1号球在前
const BALL_INITIAL_POSITIONS = [
  // 母球（白球）- 放在球桌下方
  { id: 0, x: TABLE.x + TABLE.width * 0.25, y: TABLE.y + TABLE.height * 0.75, color: BALL.colors[0] },
  
  // 三角形排列的15个球（从下往上）
  // 第一行（1个球）
  { id: 1, x: TABLE.x + TABLE.width * 0.75, y: TABLE.y + TABLE.height * 0.25, color: BALL.colors[1] },
  
  // 第二行（2个球）
  { id: 9, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 2.2, y: TABLE.y + TABLE.height * 0.25 - BALL.radius * 1.1, color: BALL.colors[9] },
  { id: 2, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 2.2, y: TABLE.y + TABLE.height * 0.25 + BALL.radius * 1.1, color: BALL.colors[2] },
  
  // 第三行（3个球）
  { id: 10, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 4.4, y: TABLE.y + TABLE.height * 0.25 - BALL.radius * 2.2, color: BALL.colors[10] },
  { id: 8, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 4.4, y: TABLE.y + TABLE.height * 0.25, color: BALL.colors[8] },
  { id: 3, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 4.4, y: TABLE.y + TABLE.height * 0.25 + BALL.radius * 2.2, color: BALL.colors[3] },
  
  // 第四行（4个球）
  { id: 11, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 6.6, y: TABLE.y + TABLE.height * 0.25 - BALL.radius * 3.3, color: BALL.colors[11] },
  { id: 4, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 6.6, y: TABLE.y + TABLE.height * 0.25 - BALL.radius * 1.1, color: BALL.colors[4] },
  { id: 12, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 6.6, y: TABLE.y + TABLE.height * 0.25 + BALL.radius * 1.1, color: BALL.colors[12] },
  { id: 5, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 6.6, y: TABLE.y + TABLE.height * 0.25 + BALL.radius * 3.3, color: BALL.colors[5] },
  
  // 第五行（5个球）
  { id: 13, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 8.8, y: TABLE.y + TABLE.height * 0.25 - BALL.radius * 4.4, color: BALL.colors[13] },
  { id: 6, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 8.8, y: TABLE.y + TABLE.height * 0.25 - BALL.radius * 2.2, color: BALL.colors[6] },
  { id: 14, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 8.8, y: TABLE.y + TABLE.height * 0.25, color: BALL.colors[14] },
  { id: 7, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 8.8, y: TABLE.y + TABLE.height * 0.25 + BALL.radius * 2.2, color: BALL.colors[7] },
  { id: 15, x: TABLE.x + TABLE.width * 0.75 + BALL.radius * 8.8, y: TABLE.y + TABLE.height * 0.25 + BALL.radius * 4.4, color: BALL.colors[15] },
];

// 物理参数
const PHYSICS = {
  friction: 0.98,          // 摩擦系数（每帧速度乘以此值）
  restitution: 0.9,        // 弹性系数（碰撞能量保留）
  minSpeed: 0.1,           // 最小速度阈值（低于此值视为静止）
  maxSpeed: 30,            // 最大速度限制
  cuePower: 0.5,           // 击球力度系数
  cushionRestitution: 0.8, // 边库弹性系数
};

// 游戏状态
const GAME_STATE = {
  AIMING: 'aiming',      // 瞄准中
  SHOOTING: 'shooting',  // 击球中
  MOVING: 'moving',      // 球在运动中
  SCRATCH: 'scratch',    // 白球入袋
  GAME_OVER: 'game_over' // 游戏结束
};

module.exports = {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  TABLE,
  BALL,
  BALL_INITIAL_POSITIONS,
  PHYSICS,
  GAME_STATE
};

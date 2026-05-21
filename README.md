# 微信小程序台球游戏

一个基于微信小程序的台球游戏，使用 Canvas 2D 和自研物理引擎实现。

## 功能特性

- ✅ 真实的台球物理引擎（碰撞检测、摩擦、反弹）
- ✅ 完整的击球系统（瞄准、力度控制）
- ✅ 球与球、球与边库的碰撞
- ✅ 入袋判定系统
- ✅ 轮流击球机制
- ✅ 犯规判定（白球入袋）

## 项目结构

```
billiards/
├── pages/game/          # 游戏页面
│   ├── game.js          # 游戏主逻辑
│   ├── game.wxml        # 页面布局
│   ├── game.wxss        # 页面样式
│   └── game.json        # 页面配置
├── utils/               # 工具模块
│   ├── constants.js     # 游戏常量配置
│   ├── physics.js       # 物理引擎
│   └── renderer.js      # Canvas 渲染器
├── images/              # 图片资源
├── app.js               # 小程序入口
├── app.json             # 小程序配置
└── project.config.json   # 项目配置
```

## 技术实现

### 物理引擎
- **碰撞检测**：基于距离检测的球-球和球-边库碰撞
- **碰撞响应**：弹性碰撞计算（动量守恒）
- **运动模拟**：速度衰减（摩擦力）、位置更新、静止判定

### 渲染系统
- Canvas 2D 绘图
- 台球桌渲染（桌面、边库、袋口）
- 球体渲染（3D 渐变效果、条纹球标识）
- 球杆渲染（瞄准线、力度可视化）

### 游戏逻辑
- 触摸事件处理（按下、移动、抬起）
- 击球力度控制（滑动距离）
- 回合制管理
- 入袋判定和犯规处理

## 安装使用

1. 下载并安装[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 克隆或下载本项目
3. 打开微信开发者工具，导入项目
4. 编译运行即可开始游戏

## 操作说明

1. **瞄准**：触摸并拖拽白球后方
2. **调整力度**：拖拽距离越长，击球力度越大
3. **击球**：松开手指，白球向反方向击出
4. **目标**：将彩色球击入袋口

## 开发计划

- [ ] 添加计分系统
- [ ] 实现完整台球规则（8球、9球等）
- [ ] 添加音效
- [ ] 优化物理引擎（旋转、侧旋）
- [ ] 添加 AI 对手
- [ ] 添加多人对战

## 参考资料

- [微信小程序开发文档](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [Canvas 2D API](https://developers.weixin.qq.com/miniprogram/dev/component/canvas.html)

## 许可证

MIT License

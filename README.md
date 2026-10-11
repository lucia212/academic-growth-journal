# Academic Growth Journal

一本关于学业成长的个人杂志：持续记录课程、竞赛、实习、科研和项目，整理阶段成果。

## 已实现

- 课程新增、编辑、删除；学期、计划/进行中/已完成状态；未出分课程可留空成绩。
- 已完成且有成绩课程的加权 GPA、学分进度；What-if 模拟不修改真实数据。
- 可配置毕业学分、绩点规则、姓名和专业。线性规则沿用原项目；分段规则为示例，使用前核对学校规定。
- 竞赛、实习、科研和一般项目：编辑、状态、起止日期、成果摘要、成果链接。
- 关联课程或经历的阶段成果、复盘和下一步；按学期/类别筛选，成果按日期倒序展示。
- CSV 导入预览、错误行提示、跳过或拒绝同名同学期课程；全部有效才批量保存。
- 带版本号的 JSON 全量备份与恢复。恢复会替换现有数据，页面会提示先下载备份。
- 简历选择经历并通过浏览器打印保存 PDF，包含个人信息、课程、经历描述和成果。
- 成长树、勋章、基于规则的评价标签；示例数据需主动加载，真实记录库不会自动加入示例。

## 启动

推荐 Python 3.10+，使用 Flask、Flask-SQLAlchemy 和本地 SQLite：

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Windows 可用 `.venv\Scripts\activate` 激活。打开 http://127.0.0.1:8080 。默认仅监听本机，调试模式默认关闭。

数据库在 `instance/academic_growth.db`，首次启动创建空白库。原版本数据库会自动补齐字段，并允许未出分成绩；升级前建议复制数据库备份。可通过 `JOURNAL_DATABASE_URL` 指定其他 SQLite 文件，通过 `JOURNAL_DEBUG=1` 开启本地调试。

页面下方“我的成长档案”提供完整录入、编辑、筛选、阶段成果和备份入口。原有快捷表单继续可用。

## CSV 模板

```csv
课程名称,学分,成绩,学期,修读状态
高等数学,4,92,2026春,已修读
课程项目,2,,2026秋,在修
```

支持 UTF-8（包括 BOM）和 GBK/GB18030；可选列为学期、修读状态，默认已修读。状态可填“已修读”“在修”“计划”。学分 0–30，成绩 0–100；已完成课程必须有成绩。0 学分课程保留记录但不影响 GPA。含逗号的名称必须用 CSV 引号包围。单次文件最大 5 MB。

## 结构

```text
app.py                    # API、初始化与旧库升级
models.py                 # Course / Record / Milestone / Settings
services/                 # GPA、评价、CSV 解析
static/index.html         # 页面结构
static/js/                # API、展示与持续记录交互
static/css/               # 主界面与简历打印样式
tests/                    # API、升级、导入、备份回归测试
docs/data-model.md        # 字段与接口约定
docs/roadmap.md           # 后续工作
```

## 测试

```bash
python -m unittest discover -v
```

测试使用临时数据库，不会修改个人数据。

## 使用范围

当前是单人本机工具；尚未实现登录、多用户隔离、云同步和学校培养方案校验。PDF 通过浏览器打印生成，并非自动下载；最终分页与浏览器打印设置有关。

原 `prd-academic-growth_副本.html` 是 Qt/C++ 桌面版本的历史需求文档；当前实现采用本 README 所述 Flask + SQLite 架构。

## 许可证

MIT，见 LICENSE。

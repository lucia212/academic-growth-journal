# 数据结构与接口

- Course：id、name、credits、score（可空）、semester、status、created_at。
- Record：id、type（competition/internship/research/project）、name、semester、status、time（旧版备注）、start_date、end_date、role、description、outcome、evidence_url、created_at。
- Milestone：id、target_type（course/record）、target_id、date、content、evidence_url、next_step。删除关联记录时一并删除成果。
- Settings：毕业学分、绩点规则、姓名、专业。单人设置 ID 为 1。

状态：planned/ongoing/completed。日期使用 YYYY-MM-DD，成果链接只接受 http/https。学期是自由文本，例如 2026秋。

GPA 与已修学分只计算 completed 且 score 非空的课程。线性4分制：max(0,min(4,score/10-5))；分段4分制：90/85/82/78/75/72/68/64/60 对应 4/3.7/3.3/3/2.7/2.3/2/1.5/1。两种均需用户核对学校规则。

| 方法 | 路径 | 用途 |
|---|---|---|
| GET/POST | /api/courses | 列表/新增 |
| PUT/DELETE | /api/courses/:id | 编辑/删除 |
| POST | /api/courses/import | multipart file、preview=true/false、duplicates=skip/error |
| GET/POST | /api/records | 分类列表/新增 |
| PUT/DELETE | /api/records/:id | 编辑/删除 |
| GET/POST | /api/milestones | 倒序列表/新增 |
| PUT/DELETE | /api/milestones/:id | 编辑/删除 |
| GET/PUT | /api/settings | 读取/更新设置 |
| GET | /api/stats、/api/eval | 统计/规则评价 |
| GET | /api/backup | version=1 的 JSON 备份 |
| POST | /api/backup/restore | 备份内容加 mode=replace，全量校验后替换 |
| POST | /api/demo | 空白库显式加载示例 |

新增返回 201；无效输入返回 400；不存在返回 404。错误为 {error:文本}。CSV 预览不写数据库；提交有错误时全部不保存。同名同学期视为重复。

备份包含设置、课程、经历、成果及稳定 ID。恢复保留 ID 与业务字段，创建时间重新生成；恢复前校验版本、所有字段、重复 ID 与成果关联。恢复前建议下载现有备份。

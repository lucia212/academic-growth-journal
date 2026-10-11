#!/usr/bin/env python3
"""Single-user local academic journal. Run: python app.py."""
import math
import os
import re
from datetime import date, datetime
from urllib.parse import urlparse
from flask import Flask, jsonify, request, send_from_directory
from sqlalchemy import inspect, text
from werkzeug.exceptions import HTTPException
from models import db, Course, Record, Milestone, Settings, serialize
from services.gpa import calc_total_gpa, calc_total_credits, RULES
from services.evaluation import get_eval_tags, generate_summary
from services.import_export import parse_csv

TYPES = ('competition', 'internship', 'research', 'project')
STATUSES = ('planned', 'ongoing', 'completed')

def string(data, key, limit=100, required=False):
    value = data.get(key, '')
    if value is None and not required:
        value = ''
    if not isinstance(value, str):
        raise ValueError(f'{key} 必须为文本')
    value = value.strip()
    if (required and not value) or len(value) > limit:
        raise ValueError(f'{key} 必填且不能超过 {limit} 字符' if required else f'{key} 不能超过 {limit} 字符')
    return value

def number(value, label, low, high):
    if isinstance(value, bool):
        raise ValueError(f'{label} 必须为有效数字')
    try:
        value = float(value)
    except (ValueError, TypeError):
        raise ValueError(f'{label} 必须为有效数字')
    if not math.isfinite(value) or not low <= value <= high:
        raise ValueError(f'{label} 必须在 {low} 至 {high} 之间')
    return value

def url(data):
    value = string(data, 'evidence_url', 2000)
    if value and (urlparse(value).scheme not in ('https', 'http') or not urlparse(value).netloc):
        raise ValueError('成果链接必须为完整的 http 或 https 地址')
    return value

def day(data, key, required=False):
    value = string(data, key, 10, required)
    if value:
        try:
            if date.fromisoformat(value).isoformat() != value:
                raise ValueError()
        except ValueError:
            raise ValueError(f'{key} 格式应为 YYYY-MM-DD')
    return value

def validate_course(data):
    status = data.get('status', 'completed')
    if status not in STATUSES:
        raise ValueError('课程状态无效')
    score = data.get('score')
    score = None if score is None or score == '' else number(score, '成绩', 0, 100)
    if status == 'completed' and score is None:
        raise ValueError('已完成课程必须填写成绩')
    return dict(name=string(data,'name',100,True), credits=number(data.get('credits'),'学分',0,30), score=score,
                semester=string(data,'semester',30), status=status)

def validate_record(data):
    kind = data.get('type')
    status = data.get('status', 'ongoing')
    if kind not in TYPES or status not in STATUSES:
        raise ValueError('经历类型或状态无效')
    start, end = day(data,'start_date'), day(data,'end_date')
    if start and end and end < start:
        raise ValueError('结束日期不能早于开始日期')
    return dict(type=kind, name=string(data,'name',100,True), time=string(data,'time',50), role=string(data,'role',50),
                description=string(data,'description',2000), semester=string(data,'semester',30), status=status,
                start_date=start, end_date=end, outcome=string(data,'outcome',2000), evidence_url=url(data))

def validate_milestone(data):
    kind = data.get('target_type')
    if kind not in ('course','record'):
        raise ValueError('关联类型无效')
    return dict(target_type=kind, target_id=string(data,'target_id',36,True), date=day(data,'date',True),
                content=string(data,'content',2000,True), evidence_url=url(data), next_step=string(data,'next_step',2000))

def validate_settings(data):
    rule = data.get('gpa_rule','linear4')
    if rule not in RULES:
        raise ValueError('绩点规则无效')
    return dict(total_credits=number(data.get('total_credits',160),'毕业学分',1,1000), gpa_rule=rule,
                name=string(data,'name',100), major=string(data,'major',100))

def payload():
    data = request.get_json()
    if not isinstance(data, dict):
        raise ValueError('请求必须为 JSON 对象')
    return data

def initialize():
    # Upgrade the original SQLite tables without deleting existing rows.
    inspector = inspect(db.engine)
    with db.engine.begin() as conn:
        additions = {'course': {'semester': "VARCHAR(30) DEFAULT ''", 'status': "VARCHAR(20) DEFAULT 'completed'"},
                     'record': {'semester': "VARCHAR(30) DEFAULT ''", 'status': "VARCHAR(20) DEFAULT 'ongoing'",
                                'start_date': "VARCHAR(10) DEFAULT ''", 'end_date': "VARCHAR(10) DEFAULT ''",
                                'outcome': "TEXT DEFAULT ''", 'evidence_url': "TEXT DEFAULT ''"}}
        for table, fields in additions.items():
            if table not in inspector.get_table_names():
                continue
            columns = {c['name'] for c in inspector.get_columns(table)}
            for field, definition in fields.items():
                if field not in columns:
                    conn.execute(text(f'ALTER TABLE {table} ADD COLUMN {field} {definition}'))
        if 'course' in inspector.get_table_names() and next(c for c in inspector.get_columns('course') if c['name']=='score')['nullable'] is False:
            conn.execute(text('CREATE TABLE course_upgrade (id VARCHAR(36) PRIMARY KEY, name VARCHAR(100) NOT NULL, credits FLOAT NOT NULL, score FLOAT, semester VARCHAR(30), status VARCHAR(20), created_at DATETIME)'))
            conn.execute(text('INSERT INTO course_upgrade SELECT id,name,credits,score,semester,status,created_at FROM course'))
            conn.execute(text('DROP TABLE course'))
            conn.execute(text('ALTER TABLE course_upgrade RENAME TO course'))
    db.create_all()
    if db.session.get(Settings,1) is None:
        db.session.add(Settings(id=1))
        db.session.commit()

def create_app(config=None):
    app = Flask(__name__)
    app.config.update(SQLALCHEMY_DATABASE_URI=os.getenv('JOURNAL_DATABASE_URL','sqlite:///academic_growth.db'),
                      SQLALCHEMY_TRACK_MODIFICATIONS=False, MAX_CONTENT_LENGTH=5*1024*1024)
    if config:
        app.config.update(config)
    db.init_app(app)
    with app.app_context():
        initialize()

    @app.errorhandler(ValueError)
    def bad_input(error):
        db.session.rollback()
        return jsonify(error=str(error)),400

    @app.errorhandler(HTTPException)
    def http_error(error):
        return jsonify(error=error.description),error.code

    def find(model, identifier):
        item = db.session.get(model,identifier)
        if item is None:
            from flask import abort
            abort(404,description='记录不存在')
        return item

    def change(item, values):
        for key, value in values.items():
            setattr(item,key,value)
        db.session.commit()
        return jsonify(serialize(item))

    @app.route('/api/courses',methods=['GET','POST'])
    def courses():
        if request.method == 'GET':
            return jsonify([serialize(c) for c in Course.query.order_by(Course.created_at).all()])
        item=Course(**validate_course(payload()))
        db.session.add(item)
        return change(item,{}),201

    @app.route('/api/courses/<identifier>',methods=['PUT','DELETE'])
    def course(identifier):
        item=find(Course,identifier)
        if request.method=='PUT':
            return change(item,validate_course({**serialize(item),**payload()}))
        Milestone.query.filter_by(target_type='course',target_id=identifier).delete()
        db.session.delete(item)
        db.session.commit()
        return jsonify(success=True)

    @app.route('/api/records',methods=['GET','POST'])
    def records():
        if request.method=='GET':
            result={kind:[] for kind in TYPES}
            for item in Record.query.order_by(Record.created_at).all():
                result.setdefault(item.type,[]).append(serialize(item))
            return jsonify(result)
        item=Record(**validate_record(payload()))
        db.session.add(item)
        return change(item,{}),201

    @app.route('/api/records/<identifier>',methods=['PUT','DELETE'])
    def record(identifier):
        item=find(Record,identifier)
        if request.method=='PUT':
            return change(item,validate_record({**serialize(item),**payload()}))
        Milestone.query.filter_by(target_type='record',target_id=identifier).delete()
        db.session.delete(item)
        db.session.commit()
        return jsonify(success=True)

    @app.route('/api/milestones',methods=['GET','POST'])
    def milestones():
        if request.method=='GET':
            return jsonify([serialize(m) for m in Milestone.query.order_by(Milestone.date.desc(),Milestone.id).all()])
        values=validate_milestone(payload())
        find(Course if values['target_type']=='course' else Record,values['target_id'])
        item=Milestone(**values)
        db.session.add(item)
        return change(item,{}),201

    @app.route('/api/milestones/<identifier>',methods=['PUT','DELETE'])
    def milestone(identifier):
        item=find(Milestone,identifier)
        if request.method=='PUT':
            values=validate_milestone({**serialize(item),**payload()})
            find(Course if values['target_type']=='course' else Record,values['target_id'])
            return change(item,values)
        db.session.delete(item)
        db.session.commit()
        return jsonify(success=True)

    @app.route('/api/settings',methods=['GET','PUT'])
    def settings():
        item=db.session.get(Settings,1)
        if request.method=='PUT':
            return change(item,validate_settings({**serialize(item),**payload()}))
        return jsonify({**serialize(item),'rules':RULES})

    @app.get('/api/stats')
    def stats():
        rows=Course.query.all()
        rule=db.session.get(Settings,1).gpa_rule
        return jsonify(gpa=calc_total_gpa(rows,rule),credits=calc_total_credits(rows),courseCount=len(rows),
                       **{kind+'Count':Record.query.filter_by(type=kind).count() for kind in TYPES})

    @app.get('/api/eval')
    def evaluation():
        rows,entries=Course.query.all(),Record.query.all()
        return jsonify(tags=get_eval_tags(rows,entries,db.session.get(Settings,1).gpa_rule),summary=generate_summary(rows,entries,db.session.get(Settings,1).gpa_rule))

    @app.post('/api/courses/import')
    def import_courses():
        file=request.files.get('file')
        if not file:
            raise ValueError('请选择 CSV 文件')
        policy=request.form.get('duplicates','skip')
        if policy not in ('skip','error'):
            raise ValueError('重复处理方式无效')
        existing={(c.name,c.semester) for c in Course.query.all()}
        valid,errors,skipped=[],[],0
        for line,data in parse_csv(file.read()):
            try:
                values=validate_course(data)
                key=(values['name'],values['semester'])
                if key in existing:
                    if policy=='error':
                        raise ValueError('同名同学期课程已存在或文件内重复')
                    skipped+=1
                    continue
                existing.add(key)
                valid.append(values)
            except ValueError as error:
                errors.append({'line':line,'error':str(error)})
        preview=request.form.get('preview','true')=='true'
        if not preview and errors:
            return jsonify(error='请修正错误行后重试，未保存任何课程',errors=errors),400
        if not preview:
            db.session.add_all([Course(**values) for values in valid])
            db.session.commit()
        return jsonify(preview=preview,rows=valid,errors=errors,skipped=skipped,imported=0 if preview else len(valid))

    @app.get('/api/backup')
    def backup():
        return jsonify(version=1,exported_at=datetime.now().isoformat(),settings=serialize(db.session.get(Settings,1)),
                       courses=[serialize(c) for c in Course.query.all()],records=[serialize(r) for r in Record.query.all()],
                       milestones=[serialize(m) for m in Milestone.query.all()])

    @app.post('/api/backup/restore')
    def restore():
        data=payload()
        if data.get('version') != 1:
            raise ValueError('不支持的备份版本')
        if data.get('mode') != 'replace':
            raise ValueError('恢复需要明确指定 replace 模式')
        validated={}
        for key,validator in [('courses',validate_course),('records',validate_record),('milestones',validate_milestone)]:
            rows=data.get(key)
            if not isinstance(rows,list) or len(rows)>10000:
                raise ValueError('备份数据格式或数量无效')
            seen=set()
            validated[key]=[]
            for row in rows:
                if not isinstance(row,dict):
                    raise ValueError('备份条目必须为对象')
                identifier=string(row,'id',36,True)
                if not re.fullmatch(r'[A-Za-z0-9_-]{1,36}', identifier):
                    raise ValueError('备份 ID 格式无效')
                if identifier in seen:
                    raise ValueError('备份 ID 重复')
                seen.add(identifier)
                validated[key].append({'id':identifier,**validator(row)})
        settings_data=data.get('settings')
        if not isinstance(settings_data,dict):
            raise ValueError('备份缺少设置')
        setting_values=validate_settings(settings_data)
        ids={('course',r['id']) for r in validated['courses']} | {('record',r['id']) for r in validated['records']}
        if any((m['target_type'],m['target_id']) not in ids for m in validated['milestones']):
            raise ValueError('阶段成果关联的课程或经历不存在')
        Milestone.query.delete()
        Course.query.delete()
        Record.query.delete()
        for key,model in [('courses',Course),('records',Record),('milestones',Milestone)]:
            db.session.add_all([model(**row) for row in validated[key]])
        return change(db.session.get(Settings,1),setting_values)

    @app.post('/api/demo')
    def demo():
        if Course.query.first() or Record.query.first() or Milestone.query.first():
            raise ValueError('仅可在空白记录库加载示例')
        db.session.add(Course(name='高等数学',credits=4,score=92,status='completed',semester='2026春'))
        db.session.add(Record(type='project',name='校园学习工具',status='ongoing',semester='2026秋'))
        db.session.commit()
        return jsonify(success=True)

    @app.get('/')
    def index():
        return send_from_directory(app.static_folder,'index.html')
    return app

if __name__=='__main__':
    create_app().run(host='127.0.0.1',port=8080,debug=os.getenv('JOURNAL_DEBUG')=='1')

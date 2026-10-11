import os
import sqlite3
from app import create_app
from tests.support import JournalBase

class ApiTests(JournalBase):
    def test_persistence_and_ungraded(self):
        self.course(credits=2.5)
        self.course(name='在修课',status='ongoing',score=None)
        self.assertEqual(self.client.get('/api/stats').json['credits'],2.5)
        second=create_app({'TESTING':True,'SQLALCHEMY_DATABASE_URI':self.uri}).test_client()
        self.assertEqual(len(second.get('/api/courses').json),2)
        self.assertEqual(second.get('/api/stats').json['gpa'],4)
    def test_validation_and_error_status(self):
        for value in [-1,101,'bad',True]:
            self.assertEqual(self.client.post('/api/courses',json={'name':'课','credits':3,'score':value}).status_code,400)
        self.assertEqual(self.client.post('/api/records',json={'name':'坏类型','type':'wrong'}).status_code,400)
        self.assertEqual(self.client.get('/api/records').json['competition'],[])
        self.assertEqual(self.client.put('/api/courses/missing',json={}).status_code,404)
    def test_record_edit_and_milestone_cascade(self):
        r=self.client.post('/api/records',json={'name':'项目','type':'project'}).json
        response=self.client.put('/api/records/'+r['id'],json={'outcome':'完成原型','status':'completed'})
        self.assertEqual(response.json['outcome'],'完成原型')
        m=self.client.post('/api/milestones',json={'target_type':'record','target_id':r['id'],'date':'2026-10-11','content':'完成第一阶段'})
        self.assertEqual(m.status_code,201,m.json)
        self.assertEqual(self.client.put('/api/milestones/'+m.json['id'],json={'next_step':'用户测试'}).status_code,200)
        self.client.delete('/api/records/'+r['id'])
        self.assertEqual(self.client.get('/api/milestones').json,[])
    def test_settings_and_demo(self):
        self.assertEqual(self.client.get('/api/courses').json,[])
        self.course(score=85)
        self.client.put('/api/settings',json={'gpa_rule':'bands4','total_credits':120})
        self.assertAlmostEqual(self.client.get('/api/stats').json['gpa'],3.7)
        self.assertEqual(self.client.post('/api/demo').status_code,400)
    def test_legacy_migration(self):
        path=os.path.join(self.folder.name,'old.db')
        connection=sqlite3.connect(path)
        connection.executescript("CREATE TABLE course(id VARCHAR(36) PRIMARY KEY,name VARCHAR(100) NOT NULL,credits FLOAT NOT NULL,score FLOAT NOT NULL,created_at DATETIME); INSERT INTO course VALUES('old','旧课程',3,88,'2026-06-15 10:00:00'); CREATE TABLE record(id VARCHAR(36) PRIMARY KEY,type VARCHAR(20) NOT NULL,name VARCHAR(100) NOT NULL,time VARCHAR(20),role VARCHAR(50),description TEXT,created_at DATETIME);")
        connection.close()
        upgraded=create_app({'TESTING':True,'SQLALCHEMY_DATABASE_URI':'sqlite:///'+path}).test_client()
        self.assertEqual(upgraded.get('/api/courses').json[0]['name'],'旧课程')
        self.assertEqual(upgraded.post('/api/courses',json={'name':'新课','credits':3,'score':None,'status':'ongoing'}).status_code,201)
        create_app({'TESTING':True,'SQLALCHEMY_DATABASE_URI':'sqlite:///'+path})



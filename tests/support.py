import os
import sqlite3
import tempfile
import unittest
from app import create_app

class JournalBase(unittest.TestCase):
    def setUp(self):
        self.folder=tempfile.TemporaryDirectory()
        self.uri='sqlite:///'+os.path.join(self.folder.name,'journal.db')
        self.app=create_app({'TESTING':True,'SQLALCHEMY_DATABASE_URI':self.uri})
        self.client=self.app.test_client()
    def tearDown(self):
        from models import db
        with self.app.app_context():
            db.session.remove(); db.engine.dispose()
        self.folder.cleanup()
    def course(self,**extra):
        response=self.client.post('/api/courses',json={'name':'数学','credits':3,'score':90,**extra})
        self.assertEqual(response.status_code,201,response.json)
        return response.json

from tests import support

class BackupTests(support.JournalBase):
    def test_round_trip(self):
        course=self.course()
        self.client.post('/api/milestones',json={'target_type':'course','target_id':course['id'],'date':'2026-10-11','content':'复盘','next_step':'练习'})
        backup=self.client.get('/api/backup').json
        self.client.delete('/api/courses/'+course['id'])
        result=self.client.post('/api/backup/restore',json={**backup,'mode':'replace'})
        self.assertEqual(result.status_code,200,result.json)
        self.assertEqual(self.client.get('/api/courses').json[0]['id'],course['id'])
        self.assertEqual(self.client.get('/api/milestones').json[0]['next_step'],'练习')
    def test_invalid_restore_preserves_data(self):
        self.course()
        backup=self.client.get('/api/backup').json
        backup['courses'][0]['score']=101
        self.assertEqual(self.client.post('/api/backup/restore',json={**backup,'mode':'replace'}).status_code,400)
        self.assertEqual(self.client.get('/api/courses').json[0]['score'],90)
        backup=self.client.get('/api/backup').json
        backup['milestones']=[{'id':'a','target_type':'record','target_id':'missing','date':'2026-10-11','content':'x'}]
        self.assertEqual(self.client.post('/api/backup/restore',json={**backup,'mode':'replace'}).status_code,400)
        self.assertEqual(len(self.client.get('/api/courses').json),1)

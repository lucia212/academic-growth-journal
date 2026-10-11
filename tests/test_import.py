import io
from tests import support

class ImportTests(support.JournalBase):
    def send(self,content,preview='true',policy='skip',encoding='utf-8'):
        return self.client.post('/api/courses/import',data={'file':(io.BytesIO(content.encode(encoding)),'courses.csv'),'preview':preview,'duplicates':policy})
    def test_preview_and_persistence(self):
        text='课程名称,学分,成绩,学期,修读状态\n"数学,基础",2.5,90,2026秋,已修读\n'
        self.assertEqual(self.send(text).json['rows'][0]['name'],'数学,基础')
        self.assertEqual(self.client.get('/api/courses').json,[])
        self.assertEqual(self.send(text,'false',encoding='gb18030').json['imported'],1)
        self.assertEqual(self.send(text,'false').json['skipped'],1)
        self.assertEqual(self.send(text,policy='error').json['errors'][0]['line'],2)
    def test_atomic_invalid_import(self):
        text='课程名称,学分,成绩\n正确课程,3,90\n错误课程,3,101\n'
        result=self.send(text,'false')
        self.assertEqual(result.status_code,400)
        self.assertEqual(self.client.get('/api/courses').json,[])
    def test_internal_duplicates_and_headers(self):
        result=self.send('课程名称,学分,成绩\n数学,3,90\n数学,3,80\n')
        self.assertEqual(result.json['skipped'],1)
        self.assertEqual(self.send('a,b\nx,y').status_code,400)

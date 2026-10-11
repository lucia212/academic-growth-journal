"""CSV decoding/parsing independent of persistence."""
import csv
import io

def parse_csv(raw):
    try:
        text = raw.decode('utf-8-sig')
    except UnicodeDecodeError:
        text = raw.decode('gb18030')
    reader = csv.DictReader(io.StringIO(text))
    if not reader.fieldnames or not {'课程名称', '学分', '成绩'}.issubset(reader.fieldnames):
        raise ValueError('CSV 必须包含：课程名称、学分、成绩；可选：学期、修读状态')
    rows = []
    for line, row in enumerate(reader, 2):
        state = row.get('修读状态', '已修读')
        rows.append((line, {'name': row.get('课程名称'), 'credits': row.get('学分'), 'score': row.get('成绩') or None,
                            'semester': row.get('学期', ''), 'status': {'已修读':'completed','在修':'ongoing','计划':'planned'}.get(state, state)}))
    return rows

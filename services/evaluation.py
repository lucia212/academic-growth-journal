from services.gpa import calc_total_gpa

def get_eval_tags(courses, records, rule="linear4"):
    """获取智能画像标签"""
    tags = []
    gpa = calc_total_gpa(courses, rule)
    practice_total = len([r for r in records if r.type in ['competition', 'internship', 'research', 'project']])
    
    if gpa is not None and gpa > 3.8:
        tags.append({'name': '学神', 'type': 'rose'})
    elif gpa is not None and gpa > 3.0:
        tags.append({'name': '学霸', 'type': 'sage'})
    
    if practice_total > 3:
        tags.append({'name': '实践达人', 'type': 'sage'})
    
    research_count = len([r for r in records if r.type == 'research'])
    if research_count >= 2:
        tags.append({'name': '科研新星', 'type': 'rose'})
    
    if gpa is not None and gpa > 3.0 and practice_total > 3:
        tags.append({'name': '全面发展', 'type': 'warm'})
    
    return tags

def generate_summary(courses, records, rule="linear4"):
    """生成评价文字"""
    gpa = calc_total_gpa(courses, rule)
    gpa_str = f"{gpa:.2f}" if gpa is not None else '--'
    course_count = len(courses)
    record_count = len([r for r in records if r.type in ['competition', 'internship', 'research', 'project']])
    
    if course_count == 0 and record_count == 0:
        return ''
    
    s = f"你目前共记录了 {course_count} 门课程"
    if gpa is not None:
        s += f", GPA {gpa_str}"
    if record_count > 0:
        s += f", 以及 {record_count} 项实践经历"
    s += '。'
    
    if gpa is not None and gpa > 3.8:
        s += ' 学业表现卓越，堪称学神级别！'
    elif gpa is not None and gpa > 3.0:
        s += ' 学业成绩优异，继续保持！'
    elif gpa is not None and gpa > 0:
        s += ' 继续努力，未来可期！'
    
    if record_count > 5:
        s += ' 实践经历丰富，综合能力突出。'
    elif record_count > 0:
        s += ' 实践经历正在积累中，加油！'
    
    return s


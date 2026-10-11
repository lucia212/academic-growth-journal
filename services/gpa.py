"""Explicit GPA rules; only completed, graded courses count."""
RULES = {'linear4': '线性4分制（原项目规则）', 'bands4': '分段4分制（示例规则，请核对学校规定）'}
def calc_gpa(score, rule='linear4'):
    if score is None:
        return 0
    if rule == 'bands4':
        for lower, value in [(90,4), (85,3.7), (82,3.3), (78,3), (75,2.7), (72,2.3), (68,2), (64,1.5), (60,1)]:
            if score >= lower:
                return value
        return 0
    return max(0, min(4, score / 10 - 5))
def completed(courses):
    return [c for c in courses if c.status == 'completed' and c.score is not None]
def calc_total_gpa(courses, rule='linear4'):
    rows = completed(courses)
    credits = sum(c.credits for c in rows)
    return sum(calc_gpa(c.score, rule) * c.credits for c in rows) / credits if credits else None

def calc_total_credits(courses):
    return sum(c.credits for c in completed(courses))

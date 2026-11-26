import json
from ast import literal_eval
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'src' / 'assets'

def rows(path):
    ws = openpyxl.load_workbook(path, data_only=True).active
    headers = [c.value for c in ws[1]]
    return [dict(zip(headers, row)) for row in ws.iter_rows(min_row=2, values_only=True) if row[0]]

def rel(path):
    return path.relative_to(ASSETS).as_posix()

def paths(folder, prefixes):
    return [rel(p) for p in sorted(folder.iterdir()) if p.is_file() and any(p.stem.startswith(prefix) for prefix in prefixes) and p.suffix.lower() in IMAGE_TYPES]

IMAGE_TYPES = {'.png', '.jpg', '.jpeg', '.jfif', '.svg'}

def tags(value):
    if not value:
        return []
    try:
        return list(literal_eval(value))
    except (ValueError, SyntaxError):
        return [part.strip() for part in value.strip('[]').split(',') if part.strip()]

def doc(file, url, previews):
    url = url if isinstance(url, str) and url.startswith(('https://', 'http://')) else None
    return {'file': rel(file) if file.is_file() else None, 'downloadUrl': url, 'previews': previews} if file.is_file() or previews or url else None

case_rows = {r['id']: r for r in rows(ASSETS / 'cases' / 'cases.xlsx')}
case_out = []
for case_id, r in case_rows.items():
    folder = ASSETS / 'cases' / case_id
    if r['categoryId'] not in {'body-confidence', 'tech-explore', 'humanities', 'survey-tool'}:
        raise ValueError(f'Invalid category: {case_id}: {r["categoryId"]}')
    thumbnail = next((p for p in folder.iterdir() if p.stem == 'thumbnail'), None)
    carousel = [rel(p) for p in sorted(folder.iterdir()) if p.is_file() and p.stem.startswith('carousel-')]
    if not thumbnail or not carousel:
        raise ValueError(f'Missing case thumbnail or carousel: {case_id}')
    lesson_previews = paths(folder, ('lesson-plan-page-', 'lesson-plan-'))
    course_previews = paths(folder, ('course-pdf-page-', 'course-page-', 'course-'))
    lesson_file = folder / 'lesson-plan.pdf'
    course_file = folder / 'course.pdf'
    item = {
        'id': folder.name,
        'name': r['name'], 'teacher': r['teacher'],
        'summary': r['summary'], 'description': r['description'],
        'categoryId': r['categoryId'], 'gradeRange': r['gradeRange'],
        'durationMinutes': int(r['durationMinutes']), 'tags': tags(r['tags']),
        'thumbnail': rel(thumbnail) if thumbnail else None, 'carousel': carousel,
        'lessonPlan': doc(lesson_file, r.get('lessonPlan.downloadUrl'), lesson_previews),
        'coursePdf': doc(course_file, r.get('coursePdf.downloadUrl'), course_previews),
    }
    case_out.append(item)

resource_out = []
for r in rows(ASSETS / 'resources' / 'resources.xlsx'):
    folder = ASSETS / 'resources' / r['id']
    files = list(folder.iterdir()) if folder.exists() else []
    image = next((p for p in files if p.stem == 'image'), None)
    thumb = next((p for p in files if p.stem == 'thumbnail'), None)
    resource_out.append({'id': r['id'], 'name': r['name'], 'organization': r['organization'], 'summary': r['summary'], 'description': r['description'], 'tags': tags(r['tags']), 'image': rel(image), 'thumbnail': rel(thumb), 'link': r.get('link')})

for path, data in [(ASSETS / 'cases' / 'cases.jsonl', case_out), (ASSETS / 'resources' / 'resources.jsonl', resource_out)]:
    path.write_text('\n'.join(json.dumps(item, ensure_ascii=False, separators=(',', ':')) for item in data) + '\n', encoding='utf-8')

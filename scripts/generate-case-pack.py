from pathlib import Path
import json
import shutil
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'src' / 'assets' / 'cases'
GENERATED = ROOT / 'src' / 'generated-assets' / 'cases'
OUT = ROOT / 'src' / 'data' / 'generated-case-pack.ts'
GROUPS = ROOT / 'src' / 'data' / 'case-pack-groups.json'
PACK_COUNT = 12


def q(value):
    return json.dumps(value, ensure_ascii=False)


def title(case_id):
    return ' '.join(part.capitalize() for part in case_id.split('-'))


def prepare_image(path, case_id, cover=False):
    target_dir = GENERATED / case_id
    target_dir.mkdir(parents=True, exist_ok=True)
    if path.suffix.lower() in {'.png', '.jpg', '.jpeg', '.jfif'}:
        target = target_dir / (path.stem + ('-card' if cover else '') + '.jpg')
        with Image.open(path) as image:
            image.thumbnail((180, 180) if cover else (640, 1100), Image.Resampling.LANCZOS)
            if image.mode in {'RGBA', 'LA'}:
                rgba = image.convert('RGBA')
                flattened = Image.new('RGB', rgba.size, 'white')
                flattened.paste(rgba, mask=rgba.getchannel('A'))
                image = flattened
            image.convert('RGB').save(target, format='JPEG', quality=35 if cover else 46, optimize=True, progressive=True)
    elif path.suffix.lower() == '.svg':
        target = target_dir / path.name
        if not target.exists():
            if path.stem == 'thumbnail' and (target_dir / 'carousel-001.svg').exists():
                target = target_dir / 'carousel-001.svg'
            else:
                shutil.copyfile(path, target)
    else:
        raise ValueError(f'Unsupported case image: {path}')
    return target


manifest = [json.loads(line) for line in (ASSETS / 'cases.jsonl').read_text(encoding='utf-8').splitlines() if line.strip()]
rows = {row['id']: row for row in manifest}
prepared = []
for case_id, row in rows.items():
    case_dir = ASSETS / case_id
    def asset(relative):
        path = (ASSETS.parent / relative).resolve()
        if not path.is_relative_to(case_dir.resolve()) or not path.is_file():
            raise ValueError(f'Invalid asset for {case_id}: {relative}')
        return path

    thumbnail = asset(row['thumbnail'])
    carousel = [asset(path) for path in row['carousel']]
    lesson_pages = [asset(path) for path in (row.get('lessonPlan') or {}).get('previews', [])]
    course_pages = [asset(path) for path in (row.get('coursePdf') or {}).get('previews', [])]
    cover = prepare_image(thumbnail, case_id, cover=True)
    gallery = [prepare_image(path, case_id) for path in carousel]
    lessons = [prepare_image(path, case_id) for path in lesson_pages]
    courses = [prepare_image(path, case_id) for path in course_pages]
    detail_assets = sorted(set([*gallery, *lessons, *courses]) - {cover})
    prepared.append({'id': case_id, 'row': rows.get(case_id, {}), 'dir': case_dir, 'cover': cover, 'gallery': gallery,
                     'lessons': lessons, 'courses': courses, 'detail_assets': detail_assets})

packs = [{'name': f'pack-{index:02d}', 'bytes': 0, 'assets': []} for index in range(1, PACK_COUNT + 1)]
for item in sorted(prepared, key=lambda entry: -sum(path.stat().st_size for path in entry['detail_assets'])):
    pack = min(packs, key=lambda entry: (entry['bytes'], entry['name']))
    pack['assets'].extend(path.relative_to(GENERATED).as_posix() for path in item['detail_assets'])
    pack['bytes'] += sum(path.stat().st_size for path in item['detail_assets'])
    item['pack'] = pack['name']

imports, cases, documents, routes = [], [], [], {}
for index, item in enumerate(prepared):
    case_id, row, case_dir, pack = item['id'], item['row'], item['dir'], item['pack']
    cover_name = f'cover_{index}'
    imports.append(f"import {cover_name} from '../generated-assets/cases/{case_id}/{item['cover'].name}'")

    def detail_url(path):
        return cover_name if path == item['cover'] else q(f'/case-packs/{pack}/assets/cases/{case_id}/{path.name}')

    routes[case_id] = pack
    for kind, pages, resource, label in [
        ('lesson-plan', item['lessons'], row.get('lessonPlan'), '课程教案'),
        ('course-pdf', item['courses'], row.get('coursePdf'), '课程 PDF'),
    ]:
        pdf_name = 'lesson-plan.pdf' if kind == 'lesson-plan' else 'course.pdf'
        pdf = case_dir / pdf_name
        url = resource.get('downloadUrl') if resource else None
        if pdf.exists() or pages or url:
            preview_pages = ', '.join(f'{{ pageNumber: {number}, image: {detail_url(path)} }}' for number, path in enumerate(pages, 1))
            source_file = q(f'assets/cases/{case_id}/{pdf_name}') if pdf.exists() else 'null'
            documents.append(f"  {{ id: {q(case_id + '-' + kind)}, caseId: {q(case_id)}, kind: {q(kind)}, title: {q(title(case_id) + label)}, format: 'pdf', previewPages: [{preview_pages}], sourceFile: {source_file}, fileUrl: {q(url) if url else 'null'}, status: 'published' }},")
    duration = row['durationMinutes']
    teacher = row.get('teacher') or '课程教师'
    tags = row.get('tags') or ['课程资源']
    gallery_urls = ', '.join(detail_url(path) for path in item['gallery'])
    cases.append(f"  {{ id: {q(case_id)}, slug: {q(case_id)}, title: {q(row['name'])}, summary: {q(row['summary'])}, description: {q(row['description'])}, coverImage: {cover_name}, galleryImages: [{gallery_urls}], author: {q(teacher)}, categoryId: {q(row['categoryId'])}, gradeRange: {q(row['gradeRange'])}, durationMinutes: {int(duration)}, tags: {q(tags)}, sortOrder: {index * 10 + 10}, status: 'published', documentIds: [{q(case_id + '-lesson-plan')}, {q(case_id + '-course-pdf')}] }},")

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text("import { Case, DocumentAsset } from '../domain/models'\n" + '\n'.join(imports) +
               '\n\nexport const casePackageById: Record<string, string> = ' + q(routes) +
               '\n\nexport const generatedDocuments: DocumentAsset[] = [\n' + '\n'.join(documents) +
               '\n]\n\nexport const generatedCases: Case[] = [\n' + '\n'.join(cases) + '\n]\n', encoding='utf-8')
GROUPS.write_text(json.dumps({
    'covers': [item['cover'].relative_to(GENERATED).as_posix() for item in prepared],
    'packages': {pack['name']: pack['assets'] for pack in packs},
}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print('Case subpackages:', ', '.join(f"{pack['name']}={pack['bytes'] // 1024}KB" for pack in packs))

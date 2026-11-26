"""Build compact home images and resource data from the delivered assets."""

import json
import re
from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'src' / 'assets'
GENERATED = ROOT / 'src' / 'generated-assets'
MANIFEST = ASSETS / 'resources' / 'resources.jsonl'
OUTPUT = ROOT / 'src' / 'data' / 'generated-resource-pack.ts'
IMAGE_TYPES = {'.jpg', '.jpeg', '.jfif', '.png', '.svg'}


def optimize(source: Path, target: Path, width: int, quality: int = 68) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        image.thumbnail((width, width * 2), Image.Resampling.LANCZOS)
        if image.mode in {'RGBA', 'LA'} or (image.mode == 'P' and 'transparency' in image.info):
            rgba = image.convert('RGBA')
            flattened = Image.new('RGB', rgba.size, 'white')
            flattened.paste(rgba, mask=rgba.getchannel('A'))
            image = flattened
        if target.suffix == '.webp':
            image.convert('RGB').save(target, format='WEBP', quality=quality, method=6)
        else:
            image.convert('RGB').save(target, format='JPEG', quality=quality, optimize=True, progressive=True)


def asset_path(record: dict, field: str) -> Path:
    value = record.get(field)
    expected = f"resources/{record['id']}/"
    if not isinstance(value, str) or not value.startswith(expected) or '\\' in value or '..' in Path(value).parts:
        raise ValueError(f"Invalid {field} path for {record['id']}: {value!r}")
    source = ASSETS / value
    if not source.is_file() or source.suffix.lower() not in IMAGE_TYPES:
        raise FileNotFoundError(source)
    if source.read_bytes()[:4].lower() == b'<svg':
        svg_source = source.with_suffix('.svg')
        if not svg_source.is_file():
            raise ValueError(f'{source} contains SVG data but no matching .svg file exists')
        return svg_source
    return source


def main() -> None:
    home = ASSETS / 'home'
    slides = sorted(home.glob('carousel-*'))
    numbers = [int(match.group(1)) for source in slides if (match := re.fullmatch(r'carousel-(\d{3})\.(?:jpg|jpeg|jfif|png)', source.name))]
    if len(numbers) != len(slides) or numbers != list(range(1, len(slides) + 1)):
        raise ValueError('Home carousel files must be numbered consecutively from 001')
    home_imports = []
    for number, source in zip(numbers, slides):
        target = GENERATED / 'home' / f'carousel-{number:03}.jpg'
        with Image.open(source) as photo:
            # Keep the original pixel grid. Re-encode for the mini program's package limit.
            photo = ImageOps.exif_transpose(photo).convert('RGB')
            target = target.with_suffix('.webp')
            target.parent.mkdir(parents=True, exist_ok=True)
            for quality in range(35, -1, -5):
                photo.save(target, format='WEBP', quality=quality, method=4)
                if target.stat().st_size <= 160 * 1024:
                    break
        home_imports.append((f'homeCarousel{number:03}', f'../generated-assets/home/{target.name}'))

    postcard_imports = []
    postcards = sorted((ASSETS / 'postcards').glob('*.png'))
    for index, front in enumerate((file for file in postcards if file.stem.endswith('1')), 1):
        back = front.with_name(front.stem[:-1] + '2.png')
        if not back.is_file():
            raise FileNotFoundError(back)
        sides = []
        for side, source in [('Front', front), ('Back', back)]:
            target = GENERATED / 'postcards' / source.with_suffix('.webp').name
            optimize(source, target, 540, quality=42)
            sides.append((f'postcard{index}{side}', f'../generated-assets/postcards/{target.name}'))
        postcard_imports.append(sides)
    if len(postcard_imports) * 2 != len(postcards):
        raise ValueError('Postcards must be supplied in front and back pairs')

    records = []
    for line_number, line in enumerate(MANIFEST.read_text(encoding='utf-8').splitlines(), 1):
        if line.strip():
            try:
                records.append(json.loads(line))
            except json.JSONDecodeError as error:
                raise ValueError(f'{MANIFEST}:{line_number}: {error}') from error

    imports = [*home_imports, *(side for pair in postcard_imports for side in pair)]
    resources = []
    seen = set()
    for order, record in enumerate(records, 1):
        resource_id = record['id']
        if resource_id in seen:
            raise ValueError(f'Duplicate resource ID: {resource_id}')
        seen.add(resource_id)
        image = asset_path(record, 'image')
        thumbnail = asset_path(record, 'thumbnail')
        names = []
        for label, source, width in [('image', image, 540), ('thumbnail', thumbnail, 200)]:
            suffix = '.svg' if source.suffix.lower() == '.svg' else '.jpg'
            target = GENERATED / 'resources' / resource_id / f'{label}{suffix}'
            if suffix == '.svg':
                if not target.is_file():
                    raise FileNotFoundError(f'Run assets:prepare to create {target}')
            else:
                optimize(source, target, width, quality=58)
            variable = f'resource{order}{label.capitalize()}'
            imports.append((variable, f'../generated-assets/resources/{resource_id}/{target.name}'))
            names.append(variable)
        resource = {
            'id': resource_id,
            'name': record['name'],
            'organization': record['organization'],
            'summary': record['summary'],
            'description': record['description'],
            'tags': record.get('tags') or [],
            'link': record.get('link'),
            'internalTarget': {'type': 'resource-info', 'resourceId': resource_id},
            'sortOrder': order * 10,
            'status': 'published',
        }
        fields = ', '.join(f'{key}: {json.dumps(value, ensure_ascii=False)}' for key, value in resource.items())
        resources.append(f'  {{ {fields}, logo: {names[1]}, coverImage: {names[0]} }},')

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    content = "import { Resource } from '../domain/models'\n" + ''.join(f"import {name} from '{path}'\n" for name, path in imports)
    content += '\nexport const homeCarouselImages = [' + ', '.join(name for name, _ in home_imports) + ']\n'
    content += '\nexport const homePostcards = [\n' + ''.join(
        f'  {{ front: {front[0]}, back: {back[0]} }},\n' for front, back in postcard_imports
    ) + ']\n'
    content += '\nexport const generatedResources: Resource[] = [\n' + '\n'.join(resources) + '\n]\n'
    OUTPUT.write_text(content, encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()

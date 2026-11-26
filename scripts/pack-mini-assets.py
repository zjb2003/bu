"""Place case previews in their declared WeChat subpackages after a Taro build."""
from pathlib import Path
import json
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = (ROOT / 'src' / 'generated-assets' / 'cases').resolve()
DIST = (ROOT / 'dist').resolve()
MAIN_CASES = (DIST / 'generated-assets' / 'cases').resolve()
GROUPS = ROOT / 'src' / 'data' / 'case-pack-groups.json'
# Use decimal bytes to leave room under WeChat's per-package and provider limits.
PACKAGE_LIMIT = 2_000_000
TOTAL_LIMIT = 20_000_000

if not DIST.is_dir() or not (DIST / 'app.json').is_file():
    raise RuntimeError('Build dist before packing case assets')
if not MAIN_CASES.is_relative_to(DIST) or MAIN_CASES == DIST:
    raise RuntimeError('Unsafe generated-assets target')

manifest = json.loads(GROUPS.read_text(encoding='utf-8'))
app_config = json.loads((DIST / 'app.json').read_text(encoding='utf-8'))
app_config['subPackages'] = [{'root': f'case-packs/{pack}', 'pages': ['index']} for pack in manifest['packages']]
(DIST / 'app.json').write_text(json.dumps(app_config, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

# The Taro output directory may retain files from an older build. Recreate only
# the generated case-assets subtree; never touch source assets or other dist files.
if MAIN_CASES.exists():
    shutil.rmtree(MAIN_CASES)
for relative in manifest['covers']:
    source = (SOURCE / relative).resolve()
    if not source.is_relative_to(SOURCE) or not source.is_file():
        raise RuntimeError(f'Missing case cover: {relative}')
    target = MAIN_CASES / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)

for pack, files in manifest['packages'].items():
    pack_root = (DIST / 'case-packs' / pack).resolve()
    if not pack_root.is_relative_to(DIST) or pack_root == DIST:
        raise RuntimeError(f'Unsafe subpackage target: {pack}')
    if pack_root.exists():
        shutil.rmtree(pack_root)
    pack_root.mkdir(parents=True)
    # A native entry loads this package before redirecting to the shared Taro detail page.
    (pack_root / 'index.js').write_text("Page({onLoad:function(options){var id=options&&options.id?encodeURIComponent(options.id):'';wx.redirectTo({url:'/pages/case-detail/index?id='+id})}});\n", encoding='utf-8')
    (pack_root / 'index.json').write_text('{"navigationBarTitleText":"课程详情"}\n', encoding='utf-8')
    (pack_root / 'index.wxml').write_text('<view>正在打开课程…</view>\n', encoding='utf-8')
    (pack_root / 'index.wxss').write_text('view{padding:32rpx;color:#666}\n', encoding='utf-8')
    asset_root = pack_root / 'assets' / 'cases'
    for relative in files:
        source = (SOURCE / relative).resolve()
        if not source.is_relative_to(SOURCE) or not source.is_file():
            raise RuntimeError(f'Missing case preview: {relative}')
        target = asset_root / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)

def package_bytes(root):
    return sum(path.stat().st_size for path in root.rglob('*') if path.is_file())

package_roots = [DIST / item['root'] for item in app_config['subPackages']]
total_bytes = package_bytes(DIST)
sizes = {root.name: package_bytes(root) for root in package_roots}
sizes = {'main': total_bytes - sum(sizes.values()), **sizes}
for name, size in sizes.items():
    print(f'{name}: {size:,} bytes ({size / 1024:.0f} KiB)')
    if size > PACKAGE_LIMIT:
        raise RuntimeError(f'{name} exceeds WeChat 2 MB package limit')
print(f'total: {total_bytes:,} bytes ({total_bytes / 1024**2:.2f} MiB)')
if total_bytes > TOTAL_LIMIT:
    raise RuntimeError('Total exceeds the 20 MB budget for service-provider projects')

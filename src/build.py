# -*- coding: utf-8 -*-
"""把 src/ 下的基座页面、改造后的游戏脚本、扩展层与 b11 合照重新组装成自包含的 index.html。

用法（在项目根目录或任意目录）：
    python src/build.py
依赖：Python 3.8+（仅标准库）。修改 src/extra_*.js、src/game_src.js、src/extra.css、
src/extra_hud.html、src/extra_modals.html 后重新运行本脚本即可。
"""
import base64, glob, io, json, os, re

SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(SRC)


def read(path, binary=False):
    with io.open(path, 'rb' if binary else 'r', encoding=None if binary else 'utf-8') as f:
        return f.read()


orig = read(os.path.join(SRC, 'original_index.html'))
game = read(os.path.join(SRC, 'game_src.js'))
extra = '\n'.join(read(p) for p in sorted(glob.glob(os.path.join(SRC, 'extra_*.js'))))
extra_css = read(os.path.join(SRC, 'extra.css'))
extra_hud = read(os.path.join(SRC, 'extra_hud.html'))
extra_modals = read(os.path.join(SRC, 'extra_modals.html'))

# 旧版 A13 生日幻灯片已停用：仅当 game_src 里仍保留占位符时才回填（保持构建兼容）
if '/*__A13_SLIDES_LINE__*/' in game:
    slides_line = None
    for line in orig.split('\n'):
        if line.startswith(' slides:[{"id":"page01"'):
            slides_line = line
            break
    assert slides_line, 'original_index.html 中未找到 A13 幻灯片数据行'
    game = game.replace('/*__A13_SLIDES_LINE__*/', slides_line, 1)

# 33 个班级 + 内嵌合照：供 33 间教室后墙毕业合影与合照弹窗使用（file:// 直接打开也能加载）
classes_js = read(os.path.join(ROOT, 'client', 'js', 'classes.js'))
match = re.search(r'window\.CAMPUS_CLASSES\s*=\s*(\[.*?\]);', classes_js, re.S)
assert match, 'client/js/classes.js 中未找到 CAMPUS_CLASSES'
classes = json.loads(match.group(1))
try:
    from PIL import Image
except Exception:  # 没有 Pillow 时直接内嵌原图
    Image = None


def photo_uri(path, max_w=940, quality=76):
    raw = read(path, binary=True)
    if Image is not None:
        try:
            im = Image.open(io.BytesIO(raw)).convert('RGB')
            if im.width > max_w:
                im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
            buf = io.BytesIO()
            im.save(buf, 'JPEG', quality=quality, optimize=True, progressive=True)
            if buf.tell() < len(raw):
                raw = buf.getvalue()
        except Exception:
            pass
    return 'data:image/jpeg;base64,' + base64.b64encode(raw).decode('ascii')


total = 0
for c in classes:
    path = os.path.join(ROOT, 'client', 'assets', 'classes', os.path.basename(c['photo']))
    c['photo'] = photo_uri(path)
    total += len(c['photo'])
b11_uri = next((c['photo'] for c in classes if c.get('id') == 'b11'), '')
game = ('window.CAMPUS_CLASSES=' + json.dumps(classes, ensure_ascii=False, separators=(',', ':')) + ';\n'
        + 'window.B11_PHOTO_SRC=' + json.dumps(b11_uri) + ';\n' + game)
print('embedded classes', len(classes), 'photos', total // 1024, 'KB (base64)')

# 扩展层脚本必须插在首次 frame() 启动之前，保证钩子（window.Features）已就绪
marker = 'birthdayControls()\nframe(performance.now())'
assert marker in game, 'game_src.js 中未找到启动标记'
game = game.replace(marker, extra + '\n' + marker, 1)

# 注入 CSS / HUD / 弹窗
css_end = orig.find('</style>')
assert css_end > 0
out = orig[:css_end] + '\n' + extra_css + '\n' + orig[css_end:]

toast_tag = '<div id="toast" role="status"></div>'
assert toast_tag in out
out = out.replace(toast_tag, extra_hud + '\n' + toast_tag, 1)

load_tag = '<div id="loading">'
assert load_tag in out
out = out.replace(load_tag, extra_modals + '\n' + load_tag, 1)

# 更新标题与移动端 meta
out = out.replace('<title>商城高中 · 滨河路本部 | 3D 校园漫游</title>',
                  '<title>商城高中 · 滨河路本部 | 3D 校园漫游 · 联机对战</title>')
out = out.replace('<meta name="apple-mobile-web-app-capable" content="yes">',
                  '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">', 1)

# 替换第三段脚本（游戏主体）为改造后的版本
start_tag = '<script>// Metres in a local frame'
i = out.find(start_tag)
assert i > 0
j = out.find('</script>', i)
assert j > i
out = out[:i] + '<script>' + game + out[j:]

out_path = os.path.join(ROOT, 'index.html')
with io.open(out_path, 'w', encoding='utf-8', newline='\n') as f:
    f.write(out)
print('built', out_path, len(out), 'bytes')

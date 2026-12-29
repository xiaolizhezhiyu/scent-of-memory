"""Build and read back the portable exhibition and optional Windows experiment."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

root = Path(__file__).resolve().parents[1]
p = ArgumentParser(description=__doc__)
p.add_argument('--out', type=Path, default=root/'output')
p.add_argument('--runtime', type=Path, help='Directory with stock Godot.exe and Godot-LICENSE.txt')
p.add_argument('--windows-only', action='store_true')
args = p.parse_args()
args.out.mkdir(exist_ok=True, parents=True)
if args.windows_only and not args.runtime:
    p.error('--windows-only needs --runtime')

def write(name, files):
    out = args.out/name
    tmp = out.with_suffix('.zip.part')
    with ZipFile(tmp,'w',compression=ZIP_DEFLATED, compresslevel=6) as z:
        for label, file in sorted(files.items()):
            assert not label.startswith('/') and '..' not in label.split('/')
            if isinstance(file,bytes):
                z.writestr(label,file)
            else:
                assert file.is_file() and not file.is_symlink(), file
                store = file.suffix.lower() in ('.mp4','.jpg','.mp3','.woff2')
                z.write(file, label, compress_type=ZIP_STORED if store else ZIP_DEFLATED)
    with ZipFile(tmp) as z:
        assert set(z.namelist())==set(files)
        for label, file in files.items():
            originals = file if isinstance(file,bytes) else file.read_bytes()
            assert sha256(z.read(label)).digest() == sha256(originals).digest(), label
    tmp.replace(out)
    print('Verified', out.name, len(files), 'files,', out.stat().st_size, 'bytes',flush=True)

if not args.windows_only:
    docs = root/'docs'
    allowed = {'.css','.html','.js','.jpg','.png','.mp3','.mp4','.md','.txt','.ttf','.svg','.woff2','.webp'}
    web = {}
    for f in docs.rglob('*'):
        if f.is_dir() or f.name in ('Thumbs.db','.DS_Store','desktop.ini'):continue
        rel = f.relative_to(docs).as_posix()
        if f.suffix not in allowed or any(x.startswith('.') for x in rel.split('/')):
            raise ValueError('Unexpected file in docs: '+rel)
        if f.suffix in ('.mp3','.mp4') and rel not in (
            {'media/'+n+'.mp4' for n in ('film','loop','gallery')} |
            {'sounds/'+n+'.mp3' for n in ('wind','water','ambient','slide','vinyl','lid','key','step')}
        ):raise ValueError('Unexpected media: '+rel)
        web[rel] = f
    assert {'index.html','room/index.html','media/film.mp4','room/data/model.js','licenses/CREDITS.md'} <= set(web)
    write('Room-317-Web.zip',web)

if args.runtime:
    native=root/'native'
    win={'native/'+s:native/s for s in (
        'Dawn.gd','Dawn.tscn','Breeze.gd','Pianist.gd','Trace317.gd','project.godot','rays.glsl.txt',
        'assets/.gdignore','assets/room.glb','assets/world.bin','assets/ambient.mp3','assets/wind.mp3',
        'assets/lid.mp3','assets/key.mp3','assets/slide.mp3')}
    for s in ('Godot.exe','Godot-LICENSE.txt'):
        win['runtime/'+s]=args.runtime/s
    win['licenses/CREDITS.md']=root/'licenses/CREDITS.md'
    win['licenses/three.txt']=root/'licenses/three.txt'
    win['licenses/hands.md']=root/'licenses/hands.md'
    win['Room-317.cmd']=b'@echo off\r\nsetlocal\r\npushd "%~dp0" || exit /b 1\r\nstart "" "runtime\\Godot.exe" --path "%CD%\\native"\r\npopd\r\n'
    win['README.txt']=('记忆嗅觉  /  317 号房     Windows x64 · Godot 4.8\r\n\r\n'
        '完整解压后双击 Room-317.cmd。需要 Vulkan 和受支持的显卡驱动。首次启动可能需要编译着色器。\r\n'
        'F2 切换光追，F3 切换画质，左上角显示实际渲染状态。设备不支持时使用光栅化。\r\n'
        'WASD 移动，按住鼠标左键环顾，数字 1–7 切换机位，T 自动运镜，M 切换晨昏。\r\n'
        'E 开窗，L 台灯，K 琴盖，P 钢琴机位，H 隐藏界面，F11 全屏，Esc 退出。\r\n\r\n'
        '这份实验版专用于实时房间。完整短片、回忆场景和自由弹奏请使用 Room-317-Web.zip。\r\n'
        '内附 Godot 引擎与许可，见 runtime/Godot-LICENSE.txt。素材说明见 licenses/CREDITS.md。\r\n'
    ).encode('utf-8-sig')
    write('Room-317-Windows-RTX.zip',win)

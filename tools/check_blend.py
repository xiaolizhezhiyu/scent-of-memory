"""blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P tools/check_blend.py"""
from pathlib import Path
import bpy
root=Path(__file__).resolve().parents[1]
for name in ('Morning','Memory','Take'):
    bpy.ops.wm.open_mainfile(filepath=str(root/(name+'.blend')),load_ui=False,use_scripts=False)
    d=bpy.data
    assert not (d.sounds or d.movieclips or d.libraries or d.texts), name
    def safe(path):
        normalized=path.replace(chr(92),'/')
        return normalized.startswith('//art/') and '/' not in normalized[6:] and bool(Path(normalized[6:]).suffix) and '..' not in normalized and ':' not in normalized
    bad=[(i.name,i.filepath) for i in d.images if i.source=='FILE' and
         (not i.packed_file or not safe(i.filepath) or not all(safe(f.filepath) for f in i.packed_files))]
    assert not bad, (name,bad)
    assert all(not s.sequence_editor for s in d.scenes)
    assert bpy.context.scene.camera and len(d.objects)>1000
    print(name,len(d.objects),'objects',len(d.images),'images',len(d.actions),'actions, packed, no sounds',flush=True)

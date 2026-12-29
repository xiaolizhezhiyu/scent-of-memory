"""Create portable, packed scene copies using Blender in background mode.
blender --background --factory-startup --disable-autoexec --python tools/scenes.py -- <production-folder> <output-folder>
"""
from pathlib import Path
import bpy, sys, json, os
args=sys.argv[sys.argv.index('--')+1:]
source,dest=map(lambda p:Path(p).resolve(),args)
assert source!=dest
dest.mkdir(exist_ok=True,parents=True)
for name in ['Morning','Memory','Take']:
    bpy.ops.wm.open_mainfile(filepath=str(source/(name+'.blend')),load_ui=False,use_scripts=False)
    data=bpy.data
    print('AUDIT',name,'sounds',len(data.sounds),'movies',len(data.movieclips),'libraries',len(data.libraries),'texts',len(data.texts),'scripts',len(data.scripts) if hasattr(data,'scripts') else 0,flush=True)
    for scene in data.scenes:
        if scene.sequence_editor:
            strips=list(scene.sequence_editor.strips)
            if any(s.type!='SOUND' for s in strips):raise RuntimeError('Non-audio strips require review')
            scene.sequence_editor_clear()
    for sound in list(data.sounds):
        data.sounds.remove(sound,do_unlink=True)
    if data.libraries or data.movieclips or data.sounds or data.texts:raise RuntimeError('Review external data before packing')
    for img in data.images:
        if img.source not in ('FILE','SEQUENCE','MOVIE'):continue
        if img.source!='FILE' or not img.packed_file:raise RuntimeError('Review non-packed data '+img.name)
        # Clear absolute library paths in both the packed copy and image block.
        filename=Path(img.filepath.replace('\\','/')).name
        if not Path(filename).suffix:filename=img.name
        if not Path(filename).suffix:filename+='.png'
        assert '/' not in filename and chr(92) not in filename and ':' not in filename
        img.filepath_raw='//art/'+filename
        for pack in img.packed_files:pack.filepath='//art/'+filename
    for sc in data.scenes:
        sc.render.filepath='//output/'+name+'/'
        sc.use_nodes=False if sc.node_tree is None else sc.use_nodes
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(dest/(name+'.blend')),compress=True,relative_remap=False)
    print('PORTABLE',name,'images',len(data.images),'objects',len(data.objects),'animated',len(data.actions),flush=True)

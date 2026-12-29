"""Pack the shared measured finger shapes and smooth normals as GPU-readable texture rows."""
import json,struct,numpy as np,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[1]
b=(root/'art/Keys.bin').read_bytes()
n=struct.unpack_from('<I',b)[0];meta=json.loads(b[4:4+n]);buf=b[4+n:]
def unpack(ref,kind):
 a,k=ref;return np.frombuffer(buf,dtype=kind,count=k,offset=a)
for i,m in enumerate(meta):
 v=m['count'];F=unpack(m['faces'],'<u2').reshape(-1,3)
 def normals(p):
  t=p[F];fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0])
  a=np.zeros_like(p)
  for j in range(3):np.add.at(a,F[:,j],fn)
  return a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-10)
 out=np.zeros((len(m['shapes'])*9,v*2,4),dtype='<f2')
 for j,ref in enumerate(m['shapes']):
  shapes=unpack(ref,'<i2').reshape(-1,v,3)[:,:,[1,2,0]].astype('f4')*.00001
  rest=shapes[0];base=normals(rest)
  for k,s in enumerate(shapes):
   out[j*9+k,:v,:3]=s
   if k==0:a=base
   elif k%2:a=normals(rest+s)-base
   else:a=normals(rest+shapes[k-1]+s)-normals(rest+shapes[k-1])
   out[j*9+k,v:,:3]=a
 p=root/'native/assets'/('hand%d.bin'%i)
 t=json.dumps(m['timeline'],separators=(',',':')).encode()
 p.write_bytes(struct.pack('<IIII',v,len(F)*3,len(t),len(out))+F[:,::-1].astype('<i4').tobytes()+t+out.tobytes())
 print(p,p.stat().st_size)
shutil.copyfile(root/'licenses/hands.md',root/'native/Hands-LICENSE.md')


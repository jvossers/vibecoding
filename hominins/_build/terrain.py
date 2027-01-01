"""Builds ../height.png and ../relief.webp from the AWS Terrain Tiles (terrarium, zoom 4).
Both are equirectangular, 360 deg wide, latitude 84 (top) to -84 (bottom).
  height.png   8-bit grey: metres + 140, clamped (so -140 m..+115 m). The shader floods this by sea level.
  relief.webp  R: land height or sea depth, G: hillshade.
Usage: pip install numpy pillow scipy; python3 terrain.py
"""
import io, os, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from scipy import ndimage as nd
Z=4; N=2**Z; W=4096; TOP=84; H=int(W*168/360)
here=os.path.dirname(os.path.abspath(__file__))
def tile(xy):
    u=f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{xy[0]}/{xy[1]}.png"
    a=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(u,timeout=60).read())).convert("RGB")).astype(np.float32)
    return xy,a[...,0]*256+a[...,1]+a[...,2]/256-32768
merc=np.zeros((N*256,N*256),np.float32)
with ThreadPoolExecutor(12) as ex:
    for (x,y),a in ex.map(tile,[(x,y) for x in range(N) for y in range(N)]): merc[y*256:y*256+256,x*256:x*256+256]=a
lat=np.radians(TOP-(np.arange(H)+.5)*168/H)
row=(1-np.arcsinh(np.tan(lat))/np.pi)/2*N*256-.5
h=nd.map_coordinates(merc,np.meshgrid(row,np.arange(W),indexing="ij"),order=1,mode="nearest")
# Dry land below sea level (Qattara, Death Valley...) must not flood; enclosed seas must not drain.
lab,n=nd.label(h<0); size=nd.sum(np.ones_like(h),lab,range(n+1))
def at(lo,la): return lab[int((TOP-la)*H/168),int((lo+180)*W/360)]
caspian,black=at(51,39.5),at(34,43)
ocean={at(-30,0),at(160,0),at(-150,0),at(75,-10),at(18,35)}
for i in range(1,n+1):
    if i in ocean or i in (caspian,black): continue
    m=lab==i if size[i]>400 else None
    if m is not None: print("dry basin",i,int(size[i]),[int(v) for v in nd.center_of_mass(m)])
keep=np.isin(lab,list(ocean|{caspian,black}))
h=np.where((h<0)&~keep,3,h)
yy,xx=np.mgrid[0:H,0:W]; lon=(xx+.5)*360/W-180; la=TOP-(yy+.5)*168/H
h=np.where((lon>46)&(lon<55)&(la>36)&(la<48)&(h<-26),h-150,h)
Image.fromarray(np.clip(np.round(h+140),0,255).astype(np.uint8)).save(here+"/../height.png",optimize=True)
k=np.maximum(np.cos(np.radians(la)),.25); s=nd.gaussian_filter(h,1.0)
gy,gx=np.gradient(s); gx/=k; z=1/900.
nx,ny,nz=-gx*z,gy*z,1.; L=np.array([-.6,.6,.55]); L/=np.linalg.norm(L)
sh=(nx*L[0]+ny*L[1]+nz*L[2])/np.sqrt(nx*nx+ny*ny+1)
sh=np.clip(.5+(sh-L[2])*.75,0,1)
tone=np.where(h>=0,128+127*np.sqrt(np.clip(h/6000,0,1)),128-128*np.sqrt(np.clip(-h/7000,0,1)))
im=np.stack([tone,sh*255,np.zeros_like(h)],-1).astype(np.uint8)
im=Image.fromarray(im).resize((2048,H//2),Image.LANCZOS); im.save(here+"/../relief.webp",quality=82,method=6)

# Monta a tira de cada papel e os pontos de animação. uso: assa.py <ids> <pasta>
import importlib,sys,json
from motor import *
import numpy as np
out=sys.argv[2];meta=json.load(open('./base/meta.json'))
def lim(v): return [round(v[0]),round(v[1])]
for id in sys.argv[1].split(','):
    for n,f in importlib.import_module('r_'+id).S.items():
        ks=[k for k in meta[id] if k!='r']+[f'r{i}' for i in range(len(RP[id]))];M_={};fr=[];x=0
        for k in ks:
            F=Quadro(id,k,getattr(f,'var',''));F.fx={};f(F);im=np.asarray(F.pronto() if k not in getattr(f,'espelha',()) else vira(F.pronto()));ox,oy=M[0]*C,M[1]*C
            if k[0]=='r': im=im[oy:oy+320,ox:ox+320];M_[k]=[x,320,320];fr.append((x,im));x+=322;continue
            im=im[:oy+F.h0];a=im[...,3]>8;xs=np.where(a.any(0))[0];ys=np.where(a.any(1))[0];x0,x1,y0=xs[0],xs[-1]+1,ys[0];im=im[y0:,x0:x1]
            fx={}
            for q,v in F.fx.items():
                p=[lim((a_[0]+ox-x0,a_[1]+oy-y0)) for a_ in (v if isinstance(v,list) else [v])];fx[q]=p
            M_[k]=[x,im.shape[1],im.shape[0],F.h0,int(ox-x0),fx];fr.append((x,im));x+=im.shape[1]+2
        H=max(i.shape[0] for _,i in fr);T=np.zeros((H,x,4),np.uint8)
        for X,i in fr:T[H-i.shape[0]:,X:X+i.shape[1]]=i
        Image.fromarray(T).save(f'{out}/{id}_{n}.webp',quality=88,method=4,alpha_quality=100);json.dump(M_,open(f'./json/{id}_{n}.json','w'),separators=(',',':'));print(id,n,T.shape)

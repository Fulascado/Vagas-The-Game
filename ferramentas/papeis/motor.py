import json, math, colorsys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
C=4; ESC=4  # tamanho do pixel gordo; superamostragem
M=(26,34,26,6)  # sobra em células: esq, cima, dir, baixo
meta=json.load(open('./base/meta.json'))
G={ # medidas da cabeça a partir da linha dos olhos: topo do cabelo, meia largura, desvio dos olhos em 3/4, linha do chapéu, queixo
 'rodrigo':dict(topo=66,hw=54,of=20,aba=34,queixo=52,meio=88),'cinegrafista':dict(topo=88,hw=58,of=14,aba=36,queixo=48,meio=62),
 'octaviano':dict(topo=70,hw=54,of=14,aba=32,queixo=40,meio=50),'danilo':dict(topo=74,hw=60,of=22,aba=38,queixo=48,meio=50),
 'lusga':dict(topo=80,hw=61,of=17,aba=34,queixo=48,meio=52),'muriludo':dict(topo=44,hw=54,of=16,aba=32,queixo=48,meio=50),
 'pradola':dict(topo=72,hw=58,of=16,aba=44,queixo=54,meio=54),'zelington':dict(topo=100,hw=68,of=18,aba=44,queixo=46,meio=50),
 'gato':dict(topo=36,hw=43,of=6,aba=18,queixo=36,meio=60)}
LUTA={
 'rodrigo':[(96,66,0),(100,66,0),(100,65,0),(100,65,0),(165,80,0),(136,68,0),(54,64,-18),(151,57,-3)],
 'octaviano':[(80,72,0),(78,72,0),(61,75,0),(84,74,0),(103,70,0),(133,69,0),(97,78,8),(56,68,0)],
 'danilo':[(90,77,0),(95,76,3,-1),(74,77,0),(92,76,0),(88,75,0),(98,76,0),(101,92,-8),(70,72,0)],
 'lusga':[(95,80,0),(95,82,0),(88,82,0),(97,82,0),(112,82,0),(62,77,-14),(84,82,12),(59,119,-12)],
 'muriludo':[(70,86,0),(71,84,0),(103,86,0),(110,86,0),(107,83,2),(145,82,-3),(74,87,-12),(123,84,0)],
 'pradola':[(72,72,0),(60,72,0),(65,72,0),(63,75,0),(108,71,0),(118,71,3),(82,66,-10),(62,75,0)],
 'zelington':[(92,102,0),(105,101,12),(160,104,0,-1),(97,102,0),(102,102,0),(102,100,0),(162,92,8,-1),(87,98,-6)],
 'gato':[(138,59,0),(163,59,0),(171,68,18),(197,72,10),(237,76,0),(245,56,0),(210,100,0),(126,58,0)]}
# corpo: ângulo do tronco em cada pose de luta
TA={'rodrigo':[0,0,0,0,0,5,-24,0],'octaviano':[0,0,0,0,4,0,-8,0],'danilo':[0,0,0,0,0,0,-18,0],'lusga':[0,0,0,0,0,-8,6,-10],
 'muriludo':[0,0,-3,0,6,10,-16,0],'pradola':[0,0,0,0,0,14,-14,0],'zelington':[0,4,0,0,0,0,-10,0],'gato':[0]*8}
TORSO={'zelington':{'l0':(100,185),'l1':(106,185),'l2':(162,184),'l3':(99,185),'l4':(100,180),'l5':(98,180),'l6':(138,172),'l7':(96,185)},'lusga':{'l0':(90,182),'l1':(88,184),'l2':(82,176),'l3':(100,182),'l4':(114,172),'l5':(98,168),'l6':(72,168),'l7':(84,203),'a0':(68,175),'a1':(68,175),'a2':(70,175),'a3':(68,175),'a4':(76,175)},'rodrigo':{'l0':(88,170),'l1':(92,170),'l2':(84,170),'l3':(86,175),'l4':(167,178),'l5':(84,152),'l6':(120,150),'l7':(158,165)}}
ANDAR={'gato':[(138,60,0),(225,105,0),(262,92,0),(187,50,0)]}
EY={'rodrigo':66,'cinegrafista':90,'octaviano':76,'danilo':72,'lusga':76,'muriludo':80,'pradola':76,'zelington':96}
VISTA={'rodrigo':'ffccllllft','cinegrafista':'ffcllll'}
def hexa(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def rampa(cor,forca=1.0):
    """cinco tons do mais escuro ao mais claro, sombra puxando para o roxo e luz para o amarelo"""
    r,g,b=[x/255 for x in hexa(cor)];h,l,s=colorsys.rgb_to_hls(r,g,b);o=[]
    for k in (-2,-1,0,1,2):
        L=l*(1+0.27*forca*k) if k<0 else l+(1-l)*0.24*forca*k
        alvo=0.72 if k<0 else 0.13; d=((alvo-h+0.5)%1)-0.5; H=(h+d*0.05*abs(k))%1 if s>0.05 else h
        o.append(tuple(int(255*x) for x in colorsys.hls_to_rgb(H,max(0.03,min(0.97,L)),min(1,s*(1.05 if k<0 else 0.95)))))
    return o
K=(28,16,24)
def hls(a):
    a=a.astype(np.float32)/255;mx=a.max(-1);mn=a.min(-1);l=(mx+mn)/2;d=mx-mn;s=np.where(d<1e-6,0,d/(1-np.abs(2*l-1)+1e-6));dd=np.where(d<1e-6,1,d)
    r,g,b=a[...,0],a[...,1],a[...,2];h=np.where(mx==r,((g-b)/dd)%6,np.where(mx==g,(b-r)/dd+2,(r-g)/dd+4))*60;h=np.where(d<1e-6,0,h);return h,s,l
class Camada:
    def __init__(s,w,h): s.a=np.zeros((h,w,4),np.uint8);s.w=w;s.h=h
    def por(s,m,cor): s.a[m]=(*cor,255)
class Pincel:
    """desenha em coordenadas locais (px do boneco), com origem, giro e espelho; tudo cai na grade de pixel gordo"""
    def __init__(s,F,cam,ox,oy,ang=0,esc=1,vira=1,clip=None): s.F,s.cam,s.ox,s.oy,s.ang,s.esc,s.vira,s.clip=F,cam,ox,oy,math.radians(ang),esc,vira,clip
    def com(s,**k): n=Pincel(s.F,s.cam,s.ox,s.oy,0,s.esc,s.vira,s.clip);n.ang=s.ang;n.__dict__.update(k);return n
    def em(s,x,y,ang=0,esc=1): X,Y=s.px(x,y);n=s.com(ox=X,oy=Y);n.ang=s.ang+math.radians(ang*s.vira);n.esc=s.esc*esc;return n
    def px(s,x,y): x*=s.esc*s.vira;y*=s.esc;c,k=math.cos(s.ang),math.sin(s.ang);return s.ox+x*c-y*k,s.oy+x*k+y*c
    def cel(s,x,y): X,Y=s.px(x,y);return X/C+M[0],Y/C+M[1]
    def _masc(s,des):
        im=Image.new('L',(s.cam.w*ESC,s.cam.h*ESC),0);des(ImageDraw.Draw(im));a=np.asarray(im,np.float32).reshape(s.cam.h,ESC,s.cam.w,ESC).mean((1,3))/255;m=a>=0.5
        return m
    def poli(s,pts,**k): p=[tuple(v*ESC for v in s.cel(*q)) for q in pts];return s._pinta(s._masc(lambda d:d.polygon(p,fill=255)),**k)
    def curva(s,pts,n=8,**k): return s.poli(suave(pts,n),**k)
    def elipse(s,x,y,rx,ry,**k): return s.poli([(x+rx*math.cos(t),y+ry*math.sin(t)) for t in np.linspace(0,2*math.pi,40,endpoint=False)],**k)
    def ret(s,x,y,w,h,**k): return s.poli([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],**k)
    def traco(s,pts,larg=4,suav=False,**k):
        if suav: pts=suave(pts,6,False)
        p=[tuple(v*ESC for v in s.cel(*q)) for q in pts];w=max(1,int(round(larg*s.esc/C*ESC)))
        def des(d):
            d.line(p,fill=255,width=w,joint='curve')
            if w>5:
                for q in p:d.ellipse((q[0]-w/2,q[1]-w/2,q[0]+w/2,q[1]+w/2),fill=255)
        return s._pinta(s._masc(des),**k)
    def pt(s,x,y,cor,n=1,m=1):
        X,Y=s.cel(x,y);X=int(math.floor(X));Y=int(math.floor(Y));q=np.zeros((s.cam.h,s.cam.w),bool);q[max(0,Y):Y+m,max(0,X):X+n]=True;return s._pinta(q,cor=cor,borda=False)
    def _pinta(s,m,cor=None,r=None,luz='relevo',borda=True,clip=None,textura=None,tom=0,so=False,bcor=None,alfa=None):
        cl=clip if clip is not None else s.clip
        if cl is not None: m=m&cl
        if so or not m.any(): return m
        A=s.cam.a
        if borda:
            o=nd.binary_dilation(m)&~m
            if cl is not None:o&=cl
            A[o]=(*(bcor or K),255)
        if cor is not None: A[m]=(*hexa(cor),255) if isinstance(cor,str) else (*cor,255);return m
        R=np.array(r if isinstance(r,list) else rampa(r),np.uint8);ys,xs=np.nonzero(m);H,W=m.shape
        if luz=='liso': t=np.full(m.shape,2.0)
        else:
            d=nd.distance_transform_edt(m);lim=5 if luz=='relevo' else 40;h=np.sqrt(np.clip(d,0,lim)*2);h=nd.gaussian_filter(h,1.0 if luz=='relevo' else 1.6);gy,gx=np.gradient(h)
            t=2.0+(-(gx*-0.62+gy*-0.78)*-1)*0 # base
            t=2.0+(gx*0.62+gy*0.78)*(3.6 if luz=='relevo' else 3.2)
            if luz=='bola':
                y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max();yy,xx=np.mgrid[:H,:W];nx=(xx-(x0+x1)/2)/max(1,(x1-x0)/2);ny=(yy-(y0+y1)/2)/max(1,(y1-y0)/2);t=2.3-(nx*0.62+ny*0.78)*1.75-np.clip(nx*nx+ny*ny-.55,0,1)*1.2
            if luz=='cil':
                yy,xx=np.mgrid[:H,:W];x0,x1=xs.min(),xs.max();nx=(xx-(x0+x1)/2)/max(1,(x1-x0)/2);t=2.4-nx*1.3-np.clip(np.abs(nx)-.55,0,1)*2.2+np.where(np.abs(nx+0.42)<.12,.9,0)
        if textura is not None:
            yy,xx=np.mgrid[:H,:W];t=t+textura(xx,yy)
        t=np.clip(np.round(t+tom),0,4).astype(int);A[m]=np.concatenate([R[t[m]],np.full((m.sum(),1),255,np.uint8)],1);return m
def suave(p,n=8,fecha=True):
    p=[np.array(q,float) for q in p];N=len(p);o=[]
    for i in range(N if fecha else N-1):
        a,b,c,d=(p[(i-1)%N],p[i],p[(i+1)%N],p[(i+2)%N]) if fecha else (p[max(0,i-1)],p[i],p[i+1],p[min(N-1,i+2)])
        for t in np.linspace(0,1,n,endpoint=False):o.append(tuple(0.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    if not fecha:o.append(tuple(p[-1]))
    return o
def ruido(sem=0,f=.9):
    def g(x,y): v=np.sin((x*12.9898+y*78.233+sem)*1.0)*43758.5453;return ((v-np.floor(v))-.5)*2*f
    return g
class Quadro:
    def __init__(s,id,k,var=''):
        s.id,s.k=id,k;k=s.k=k if k!='r' else 'r0';i=Image.open(f'./base/{id}{var if k[0]!="r" else ""}_{k}.png').convert('RGBA');w,h,ref,ax=meta[id][k] if k[0]!='r' else (320,320,320,None);s.g=G[id]
        base=ref if k[0]!='a' else meta[id]['a0'][1];R=246 if id=='gato' else 320;e=1 if k[0]!='a' else R/base
        if e!=1:i=i.resize((round(w*e),round(h*e)),Image.LANCZOS)
        s.ax=(ax if ax is not None else w/2)*e;s.ref=base*e;w,h=i.size;s.w0,s.h0=w,h
        cw=math.ceil(w/C)+M[0]+M[2];ch=math.ceil(h/C)+M[1]+M[3];s.cw,s.ch=cw,ch;s.oy0=M[1]*C;s.ox0=M[0]*C
        b=np.zeros((ch*C,cw*C,4),np.uint8);b[M[1]*C:M[1]*C+h,M[0]*C:M[0]*C+w]=np.asarray(i);s.b=b
        n=int(k[1:]) if len(k)>1 else 0;s.vira=1
        if k[0]=='l':
            L=LUTA[id][n];s.v='t';s.cx,s.ey,s.ang=L[:3];s.vira=L[3] if len(L)>3 else 1;s.ta=TA[id][n]
        elif k[0]=='a':
            s.v=(VISTA.get(id) or 'fffcclll')[n];s.ang=0;s.ta=0
            if id=='gato':s.v='t' if n!=2 else 'l';s.cx,s.ey,s.ang=ANDAR['gato'][n]
            else:
                al=np.asarray(i)[...,3]>60;l=al[int(h*.06):int(h*.2)];xs=np.nonzero(l.any(0))[0]
                if id=='cinegrafista':xs=np.nonzero(al[4:40].any(0))[0]
                s.cx=(xs.min()+xs.max())/2;s.ey=EY[id]
                if id=='rodrigo' and n in(5,6):s.vira=-1
                if id=='cinegrafista' and n==6:s.vira=-1
                if id=='rodrigo' and n==9:s.cx,s.ang=112,-6
        else: s.v,s.vira,s.cx,s.ey,s.ang,s.re=RP[id][n];s.ta=0
        s.re=getattr(s,'re',1)
        H,S,L=hls(b[...,:3]);s.H,s.S,s.L=H,S,L;s.op=b[...,3]>90;s.pele=s.op&(((H>4)&(H<(29 if id=='octaviano' else 31 if id=='muriludo' else 38))&(S>.28)&(L>.36)&(L<.93)))
        if id=='muriludo':s.pele&=(L>=.635)|(H<21)
        s.tras=Camada(cw,ch);s.frente=Camada(cw,ch);s._corpo()
        s.cab=Pincel(s,s.frente,s.cx,s.ey,s.ang,s.re,s.vira);s.cabT=s.cab.com(cam=s.tras)
        s.tor=Pincel(s,s.frente,s.tx,s.ty,s.ta,s.re,s.vira);s.torT=s.tor.com(cam=s.tras)
        s.cam_c=reduz(s.camisa);s.op_c=reduz(s.op)
        s.rp=s.tor.com(clip=s.cam_c)
        s.uc={'t':12,'f':0,'l':26,'c':0}[s.v]
    def _corpo(s):
        id=s.id;H,S,L=s.H,s.S,s.L;yy,xx=np.mgrid[:s.ch*C,:s.cw*C];yy=yy-s.oy0;xx=xx-s.ox0;s.xx,s.yy=xx,yy
        regra={'rodrigo':(L<.33)&((S<.2)|((H>170)&(H<300)&(S<.45))),'cinegrafista':(S<.16)&(L>.26)&(L<.8),'octaviano':(H>=29)&(H<66)&(L>.5)&((S<.62)|(H>38)),'danilo':((H>322)|(H<8))&(S>.25)&(L<.5),
          'lusga':((H>338)|(H<13))&(S>.42)&(L<.68),'muriludo':(H>=21)&(H<50)&(S>.5)&(L>.22)&(L<.635)&~((s.k in('a0','a1','a2'))&(((xx-49)/22.)**2+((yy-181)/24.)**2<1)),'pradola':(S<.2)&(L>.22)&(L<.8),'zelington':(L<.34)&(S<.35)&((s.k[0]!='r')|(S<.2)),'gato':L>-1}[id]&s.op
        topo,base=(114,238) if id=='rodrigo' else (142,236) if id=='cinegrafista' else (112,236)
        if s.k[0]=='r': topo,base=_R(id,s)[4],400
        if id=='gato': s.tx,s.ty=s.cx,s.ey+60;s.camisa=regra&False;s.calca=s.camisa;s.m0,s.m1=-40,40;s.u=(xx-s.tx)/s.re;s.vv=(yy-s.ty)/s.re;return
        if s.k in TORSO.get(id,{}): s.tx,s.ty=TORSO[id][s.k]
        else:
            dy=(s.ey-LUTA[id][0][1]) if s.k[0]=='l' else 0;faixa=regra&(yy>topo+dy*.6)&(yy<base+dy*.2);cs=[];ys=[]
            for y in range(s.oy0+int(topo),min(s.b.shape[0],s.oy0+base),4):
                r=np.nonzero(faixa[y])[0]
                if len(r)<14:continue
                g=np.split(r,np.nonzero(np.diff(r)>9)[0]+1);g=max(g,key=len)
                if len(g)>24:cs.append((g[0]+g[-1])/2);ys.append(y)
            s.tx=(np.median(cs) if cs else s.w0/2+s.ox0)-s.ox0;s.ty=(np.median(ys) if ys else 175+s.oy0)-s.oy0
            if id=='zelington':s.ty=178
            if s.k[0]=='r': s.tx=s.cx;s.ty=_R(id,s)[5]
        a=math.radians(s.ta);dx,dy=xx-s.tx,yy-s.ty;s.u=(dx*math.cos(a)+dy*math.sin(a))*s.vira/s.re;s.vv=(-dx*math.sin(a)+dy*math.cos(a))/s.re
        # meia altura da camisa em cada um
        alto=_R(id,s)[6] if s.k[0]=='r' else 74 if id in('rodrigo','lusga') else 60
        if id=='cinegrafista':regra=regra&((yy>142) if s.k[0]!='r' else ~((xx<165)&(yy<262)))
        ca=math.radians(s.ang);hx,hy=xx-s.cx,yy-s.ey;lx=(hx*math.cos(ca)+hy*math.sin(ca))/s.re;ly=(-hx*math.sin(ca)+hy*math.cos(ca))/s.re;regra=regra&~((ly<s.g['queixo']-3)&(np.abs(lx)<s.g['hw']*(.62 if id=='lusga' else .95)))
        nuc=nd.binary_opening(regra,np.ones((9,9)));regra=regra&nd.binary_dilation(nuc,np.ones((3,3)),iterations=3)
        m=regra&(s.vv>-alto)&(s.vv<(63 if id=='rodrigo' else 45 if id=='zelington' and s.k[0]!='r' else 66));lab,n=nd.label(nd.binary_dilation(m,iterations=5))
        if n:
            tam=nd.sum(m,lab,range(1,n+1));perto=(np.abs(s.u)<(44 if id=='rodrigo' else 100 if id=='lusga' else 66))&(np.abs(s.vv)<56);bons=[i+1 for i in range(n) if tam[i]>300*s.re and (perto&(lab==i+1)&m).sum()>60];m&=np.isin(lab,bons)
        s.camisa=nd.binary_closing(m,iterations=3)&s.op&~s.pele&~((L<.11)&(id not in('rodrigo','zelington')))
        s.calca=s.op&~s.pele&~s.camisa&(s.vv>(40 if id=='zelington' else 50))&(yy<s.h0-24)&(L<.55)&(L>.09)&(np.abs(s.u)<95)
        if id in('lusga','muriludo','pradola'):s.calca&=(H>185)&(H<265)&(S>.12)
        lab,n=nd.label(nd.binary_dilation(s.calca,iterations=2))
        if n:
            tam=nd.sum(s.calca,lab,range(1,n+1));me=[nd.mean(np.abs(s.u),lab*(s.calca),i+1) for i in range(n)];s.calca&=np.isin(lab,[i+1 for i in range(n) if tam[i]>250 and me[i]<(84 if id=='lusga' else 62)])
        f=s.camisa&(s.vv>30)&(s.vv<56);us=s.u[f];s.m0,s.m1=(np.percentile(us,3),np.percentile(us,97)) if len(us)>60 else (-38,38)
        if id=='pradola':s.m0,s.m1=(-27,27) if s.v=='l' else (-40,40)
        s.pe=s.op&(yy>s.h0-30)
    def tecido(s,masc,r,contraste=1.0,est=None,tom=0):
        """repinta o pano guardando as dobras: o tom vem do claro e escuro do desenho original"""
        if not masc.any(): return
        R=np.array(r if isinstance(r,list) else rampa(r),np.uint8);l=nd.uniform_filter(np.where(s.op,s.L,0),5)[masc]*.5+nd.median_filter(s.L,5)[masc]*.5;med=np.median(l);dp=max(.04,l.std())
        t=2+np.clip((l-med)/dp,-2.4,2)*.9*contraste+tom
        cu=np.floor(s.u[masc]/C).astype(int);cv=np.floor(s.vv[masc]/C).astype(int);cor=None
        if est is not None:
            e=est(cu,cv);t=t+e[0]
            if len(e)>1:cor=e[1]
        t=np.clip(np.round(t),0,4).astype(int);out=R[t]
        if cor is not None:
            for sel,rr in cor: rr=np.array(rr if isinstance(rr,list) else rampa(rr),np.uint8);out[sel]=rr[t[sel]]
        s.b[...,:3][masc]=out
    def barra(s,masc,r,lado='baixo',larg=5):
        """debrum: pinta a beirada de baixo (ou os punhos) do pano"""
        vizinho=np.roll(masc,-larg,0) if lado=='baixo' else np.roll(masc,larg,0);m=masc&~vizinho;s.tecido(m,r);return m
    def pronto(s):
        def g(c): return np.repeat(np.repeat(c.a,C,0),C,1)
        o=g(s.tras);m=s.b[...,3:4].astype(np.float32)/255;o=o.astype(np.float32);a=o[...,3:4]/255
        rgb=s.b[...,:3]*m+o[...,:3]*(1-m);al=np.maximum(m,a);f=g(s.frente);fm=f[...,3]>0;rgb[fm]=f[...,:3][fm];al[fm]=1
        out=np.concatenate([np.where(al>0,rgb,0),al*255],-1).clip(0,255).astype(np.uint8);return Image.fromarray(out)
def reduz(m): h,w=m.shape;return m.reshape(h//C,C,w//C,C).mean((1,3))>=.5
RET={}
def _R(id,s): return RET[id]
def _ret(cx,ey,esc,gola,ang=0): return (cx,ey,ang,esc,gola-8,gola+55*esc,75)
RET.update(rodrigo=_ret(160,152,1.6,268),cinegrafista=_ret(208,130,1.5,240),octaviano=_ret(156,140,1.85,268),danilo=_ret(160,140,1.75,268),lusga=_ret(158,138,1.5,238),muriludo=_ret(160,142,1.52,262),pradola=_ret(160,138,1.68,250),zelington=_ret(152,136,1.45,235),gato=_ret(172,158,2.1,240))

RP=dict(rodrigo=[('f',1,160,152,0,1.6),('t',-1,178,155,0,1.6),('f',1,182,168,-13,1.55),('f',1,160,145,0,1.6),('t',-1,228,150,0,1.95),('f',1,160,155,0,1.55)],
 cinegrafista=[('f',1,208,130,0,1.5),('f',1,196,135,0,1.5),('f',1,172,135,0,1.6),('f',1,202,130,0,1.5)],
 octaviano=[('f',1,156,140,0,1.85),('t',-1,165,145,0,1.85),('t',-1,132,172,-6,2.1),('f',1,156,140,0,1.85)],
 danilo=[('f',1,160,140,0,1.75),('f',1,170,135,-3,1.75),('t',-1,190,128,0,1.7),('f',1,158,148,0,1.75)],
 lusga=[('f',1,158,138,0,1.5),('t',-1,152,142,-4,1.5),('f',1,160,145,0,1.5),('f',1,160,138,0,1.5)],
 muriludo=[('f',1,160,142,0,1.52),('t',-1,160,142,-4,1.52),('f',1,160,145,0,1.52),('f',1,160,142,4,1.52)],
 pradola=[('f',1,160,138,0,1.68),('t',-1,160,142,0,1.7),('f',1,157,140,0,1.68),('f',1,160,138,0,1.68)],
 zelington=[('f',1,150,134,0,1.45),('f',1,140,133,-3,1.45),('f',1,142,130,-2,1.45),('f',1,147,136,0,1.45)],gato=[('f',1,172,158,0,2.1)])
import os
if not os.path.exists('./base/gato_r0.png'): raise SystemExit('falta retrato')

def vira(im):
    """espelha só o miolo do retrato (a sobra em volta fica no lugar)"""
    x,y=M[0]*C,M[1]*C;m=im.crop((x,y,x+320,y+320)).transpose(Image.FLIP_LEFT_RIGHT);im=im.copy();im.paste(m,(x,y));return im

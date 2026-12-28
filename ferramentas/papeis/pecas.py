from motor import *
def lados(F): return {'t':(1,.72),'f':(1,1),'l':(.55,.2),'c':(1,1)}[F.v]
def lapela(F,cor,camisa=None,ate=14,larg=30,forro=None):
    """gola aberta em V: camisa de baixo no meio e duas lapelas"""
    if F.v=='c':return
    P,u=F.rp,F.uc;e,d=lados(F)
    if camisa: P.poli([(u-13*e,-70),(u+13*d,-70),(u+1,ate)],r=camisa,borda=False)
    P.poli([(u-10*e,-70),(u-larg*e,-52),(u-(larg+4)*e,-34),(u-(larg-8)*e,-30),(u,ate+3)],r=cor);P.poli([(u+10*d,-70),(u+larg*d,-52),(u+(larg+4)*d,-34),(u+(larg-8)*d,-30),(u+2,ate+3)],r=cor)
def botoes(F,cor,ys,x=0,brilho='#ffffff'):
    if F.v=='c':return
    for y in ys:
        F.rp.pt(F.uc+x,y,hexa(cor),2,2);F.rp.pt(F.uc+x,y,hexa(brilho))
def linha_meio(F,cor=K,de=0,ate=70):
    if F.v!='c':F.rp.traco([(F.uc,de),(F.uc,ate)],4,cor=cor,borda=False)
def capa(F,cor,comp=112,larg=66,forro=None,arminho=None,ondas=5):
    L=F.v;P=(F.tor if L=='c' else F.torT);x0={'f':0,'c':0,'t':-14,'l':-22}[L];o=42 if L!='l' else 20;la=larg if L!='l' else larg*.55
    if F.id=='rodrigo' and L!='l':o+=10;la+=12
    b=[]
    for i in range(ondas*2+1): b.append((x0+la-2*la*i/(ondas*2),comp-(7 if i%2 else 0)))
    P.poli([(x0*.4-o,-58),(x0*.4+o,-58)]+b,r=cor)
    for i in range(1,ondas): 
        f=i/ondas;P.traco([(x0*.4-o+2*o*f,-34),(x0-la+2*la*f,comp-8)],4,cor=rampa(cor)[1 if i%2 else 3],borda=False)
    if arminho:
        P.poli([(q[0],q[1]-9) for q in b]+[(b[-1][0],b[-1][1]+2)]+[(q[0],q[1]+2) for q in b[::-1]],r='#f4efe2',borda=False)
        for i in range(ondas*2):P.pt(x0-la+la*(i+.7)/ondas,comp-7,K)
def gola_pelo(F,cor,larg=50,y=-56,alt=11,sem=3):
    d={'l':.6}.get(F.v,1)
    if F.id=='rodrigo':larg+=8
    pts=[]
    n=11
    for i in range(n+1):
        x=-larg*d+2*larg*d*i/n;pts.append((x,y+4+(14*(1-(x/(larg*d))**2) if F.v!='c' else 3)-alt+(0 if i%2 else -3)))
    for i in range(n,-1,-1):
        x=-larg*d+2*larg*d*i/n;pts.append((x,y+4+(14*(1-(x/(larg*d))**2) if F.v!='c' else 3)+alt+(0 if i%2 else 5)))
    F.tor.poli(pts,r=cor,textura=ruido(sem,1.1))
def oculos(F,forma,cor,lente,dist=22,y=0,tam=1,haste=True):
    """óculos em qualquer vista; forma(P, x, y, esc, cor, lente)"""
    if F.v=='c':return
    P,o=F.cab,F.g['of'];w=F.g['hw']
    if F.v=='l':
        if haste:P.traco([(-6,y-3),(w*.62,y-3)],4,cor=cor,borda=False)
        forma(P,w*.72,y,tam*.72,cor,lente);return
    x=o if F.v=='t' else 0;a,b=(1,.86) if F.v=='t' else (1,1)
    if haste and F.v=='t':P.traco([(x-dist,y-3),(-w*.55,y-6)],4,cor=cor)
    P.traco([(x-6,y-3),(x+6,y-3)],4,cor=cor);forma(P,x-dist*a,y,tam*a,cor,lente);forma(P,x+dist*b,y,tam*b,cor,lente)
def estrela(P,x,y,tm,rr=.48,n=5,ang=-90,**k): return P.poli([(x+(tm if i%2==0 else tm*rr)*math.cos(math.radians(ang+i*180/n)),y+(tm if i%2==0 else tm*rr)*math.sin(math.radians(ang+i*180/n))) for i in range(n*2)],**k)
def coracao(P,x,y,tm,**k):
    return P.poli([(x+tm*.0625*16*math.sin(t)**3,y-tm*.0625*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in np.linspace(0,2*math.pi,36,endpoint=False)],**k)
def cinto(F,cor,fivela='#ffcf3a',y=60,h=9,desenho=None):
    if F.id=='zelington' and F.v=='c':return
    a,b=F.m0-3,F.m1+3;fx=F.tor.com(clip=reduz(nd.binary_dilation(F.op&~F.pele,iterations=2)))
    fx.ret(a,y,b-a,h,r=cor,luz='liso',borda=False);fx.traco([(a,y),(b,y)],4,cor=K,borda=False);fx.traco([(a,y+h),(b,y+h)],4,cor=K,borda=False)
    if F.v!='c' and fivela:fx.ret(min(F.uc,b-8)-8,y-2,16,h+3,r=fivela)
def brilhos(F,masc,cor,passo=7,sem=1):
    pass

def saia(F,cor,comp=104,abre=7,larg=None):
    """abas de casaco comprido por cima da perna, emendadas no pano da camisa"""
    P=F.tor;a,b=F.m0-1,F.m1+1;y=50;D=rampa(cor);cl=reduz(F.op&~F.pele)
    def aba(pts,dobras):
        P.poli(pts,r=cor,luz='liso');P.poli([(q[0],q[1]) for q in pts[:2]]+[(pts[1][0],pts[1][1]+5),(pts[0][0],pts[0][1]+5)],cor=D[1],borda=False,clip=P.poli(pts,r=cor,so=True))
        P.ret(pts[0][0]+4,43,pts[1][0]-pts[0][0]-8,11,cor=D[2],borda=False,clip=cl)
        for (x0,y0),(x1,y1),t in dobras:P.traco([(x0,y0),(x1,y1)],4,cor=D[t],borda=False)
    if F.v=='c':aba([(a,y),(b,y),(b+8,comp),(4,comp+3),(1,76),(-3,comp+3),(a-8,comp)],[((a*.5,58),(a*.55,comp-5),1),((b*.5,58),(b*.55,comp-5),1),((a*.8,60),(a*.95,comp-8),3)]);return
    if F.v=='l':aba([(a,y),(b-8,y),(b-16,comp),(a-9,comp-3)],[((a+12,58),(a+5,comp-6),1),((a+20,58),(a+15,comp-10),3)]);return
    u=F.uc*.7;aba([(a,y),(u-1,y),(u-abre,comp),(a-7,comp-4)],[((a*.5+u*.4,58),(a*.55+u*.2,comp-7),1),((a*.8,60),(a*.95,comp-9),3)]);aba([(u+1,y),(b,y),(b+7,comp-4),(u+abre+3,comp)],[((b*.55+u*.3,58),(b*.62+u*.3,comp-7),1),((u+8,60),(u+11,comp-9),3)])
def flor(P,x,y,c='#ff5a7a',tm=8):
    for a in range(5):P.elipse(x+tm*.7*math.cos(a*1.257),y+tm*.7*math.sin(a*1.257),tm*.55,tm*.55,r=c)
    P.elipse(x,y,tm*.4,tm*.4,cor='#ffe27a',borda=False)
# ---- detalhes finos (v53) ----
def carimbo(P,x,y,linhas,cores,n=1):
    """desenho pequeno feito ponto a ponto; cada letra de `linhas` é uma cor de `cores`. (x,y) é o meio"""
    A=P.cam.a;X,Y=P.cel(x,y);h=len(linhas);w=max(map(len,linhas));X=int(round(X-w*n/2));Y=int(round(Y-h*n/2))
    for j,l in enumerate(linhas):
        for i,c in enumerate(l if P.vira>0 else l.ljust(w)[::-1]):
            if c not in cores:continue
            for b in range(n):
                for a in range(n):
                    yy,xx=Y+j*n+b,X+i*n+a
                    if 0<=yy<A.shape[0] and 0<=xx<A.shape[1] and (P.clip is None or P.clip[yy,xx]):A[yy,xx]=(*hexa(cores[c]),255)
def tam(F): return 2 if F.k[0]=='r' else 1
def costura(P,pts,cor,passo=7):
    """pesponto: tracinhos de linha ao longo do caminho"""
    d=0
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        L_=math.hypot(x1-x0,y1-y0);k=0
        while k<L_:P.pt(x0+(x1-x0)*k/L_,y0+(y1-y0)*k/L_,hexa(cor));k+=passo
def sapato(F,cor,sola=None,bico=None):
    """repinta o calçado, guardando o desenho; a sola fica com a cor de `sola`"""
    m=F.op&~F.pele&~F.calca&~F.camisa&((F.yy>F.h0-27) if F.k!='l6' else (F.vv>74)&(np.abs(F.u)<130)&(F.yy>F.h0*.7))&(np.abs(F.u)<118)
    if F.k!='l6':m|=F.op&~F.pele&~F.calca&~F.camisa&(F.yy>F.h0-54)&(F.S<.3)&(F.L>.3)&(np.abs(F.u)<118)
    if F.k[0]=='r' or not m.any():return m
    F.tecido(m&(F.L>.1),cor,contraste=1.1)
    if sola and F.k!='l6':
        z=m&(F.yy>F.h0-9)&(F.L>.1);F.b[...,:3][z]=hexa(sola)
    return m
def ombreira(P,x,y,s=1,cor='#e0a83a',e=1):
    """dragona com franja"""
    for i in range(5):P.traco([(x+s*(-9+i*5)*e,y+3),(x+s*(-9+i*5.6)*e,y+13+(i%2)*2)],4,cor=rampa(cor)[1 if i%2 else 3],borda=False)
    P.curva([(x-14*e,y+4),(x-9*e,y-6),(x+4*s,y-8),(x+13*e,y-2),(x+14*e,y+5)],r=cor,n=4)

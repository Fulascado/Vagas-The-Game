from pecas import *
def capuz(F,cor,est=None,borda=None,contraste=1.0):
    """o moletom inteiro, capuz incluso"""
    m=F.op&(F.S<.2)&(F.L>.2)&(F.L<.86)&(F.yy<F.ty+72)&~F.pele;m=nd.binary_opening(m,np.ones((5,5)))|F.camisa
    lab,n=nd.label(nd.binary_dilation(m,iterations=2));
    if n:tam=nd.sum(m,lab,range(1,n+1));m&=np.isin(lab,[i+1 for i in range(n) if tam[i]>900 and abs(nd.mean(F.xx,lab,i+1)-F.tx)<75*F.re])
    if F.k=='l6':m&=~((F.yy<F.ey+34)&(F.xx>F.cx-46))
    if F.k[0]=='r':m&=F.op&((F.L>.24))
    F.tecido(m,cor,est=est,contraste=contraste);return m
def gala(F):
    capuz(F,'#ff7fb0',est=lambda u,v:(((u+v*2)%17==0)*1.6,));F.tecido(F.calca,'#f3eef2');R=F.rp;P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];q=F.tor
    gola_pelo(F,'#fff3f6',larg=46,y=-52,alt=12)
    if F.v!='c':
        u=F.uc;coracao(R,u,-2,17,r='#e8304a');R.pt(u-8,-8,hexa('#ffd0dc'),2,1);R.traco([(u-22,8),(u+20,-14)],4,cor='#ffe27a',borda=False);R.poli([(u+17,-19),(u+27,-18),(u+20,-9)],cor='#ffe27a',borda=False)
        cinto(F,'#d8b23a','#fff0b8',y=56,h=8)
    def cor_(P,x,y,e,c,l):coracao(P,x,y,19*e,r=c);coracao(P,x,y-1,12*e,r=l,borda=False);P.pt(x-7*e,y-7*e,hexa('#ffffff'),1,1)
    oculos(F,cor_,'#d8246a','#ff9ac4',dist=20,y=1)
    if F.v!='c':
        x={'f':2,'t':18,'l':38}[F.v];P.traco([(x-6,31),(x+24,27)],4,cor='#3f8a3a',borda=False);P.poli([(x+6,28),(x+12,20),(x+15,28)],cor='#5cb04a',borda=False);flor(P,x+28,25,'#e8203a',8);F.fx={'coracoes':P.px(w*.6,-t*.6),'brilho':[P.px(-10,-2),P.px(30,-8)]}
def laminas(F):
    capuz(F,'#2d3350',contraste=1.2);F.tecido(F.calca,'#23263a');R=F.rp;P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];q=F.tor;u=F.uc if F.v!='c' else 0
    # bandoleira com facas e gomos de laranja
    a,b=(u-44,-46),(u+36,46)
    if F.v=='l':a,b=(u-48,-46),(u,44)
    R.traco([a,b],13,r='#7a4526',luz='cil')
    for i in range(4):
        f=(i+.7)/4.4;x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f;m=R.em(x,y,8)
        if i%2:m.elipse(0,0,8,8,r='#ff9a2f',luz='bola');[m.traco([(0,0),(6*math.cos(k),6*math.sin(k))],4,cor='#ffd9a0',borda=False) for k in(0,2.1,4.2)]
        else:m.poli([(-4,-16),(3,-13),(4,3),(-4,3)],r='#dfe8f4');m.ret(-5,3,10,12,r='#b8242c')
    cinto(F,'#5a3420','#ff9a2f',y=54,h=9)
    # máscara de bandana e faixa na testa por cima do capuz
    if F.v!='c' and not(F.id=='pradola' and F.k=='l6'):
        x={'f':0,'t':F.g['of']+2,'l':34}[F.v];l=34 if F.v!='l' else 19;P.curva([(x-l,8),(x-l*.3,12),(x+l*.3,12),(x+l,8),(x+l*.8,30),(x,50),(x-l*.8,30)],r='#c9283a',n=4);[P.pt(x-l*.6+i*l*.3,20+(i%2)*9,hexa('#ffffff')) for i in range(5)]
    b=-ab+(9 if F.k!='l6' else 4);P.poli([(-w*.9,b-8),(w*.9,b-8),(w*.95,b+5),(-w*.95,b+5)],r='#c9283a',luz='cil');
    if F.v!='c':
        x={'f':0,'t':12,'l':w*.5}[F.v];P.ret(x-17,b-9,34,15,r='#cfd9e6');P.elipse(x,b-2,5,5,r='#ff9a2f',borda=False)
        F.fx={'fita':P.px(-w,b-2) if F.v!='f' else P.px(-w,b),'reflexo':[P.px(x-17,b-9),P.px(x+17,b-9),P.px(x+17,b+6),P.px(x-17,b+6)]}
    else:P.elipse(0,b-2,8,7,r='#c9283a');F.fx={'fita':P.px(0,b)}
def terapeuta(F):
    capuz(F,'#8fb79a');R=F.rp;P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];q=F.tor;F.tecido(F.calca,'#8a6f55')
    tri=lambda X,Y:((X+(Y%4<2))%2==0)*-.9
    # cardigã de tricô por cima do moletom
    if F.v!='c':
        u=F.uc;e=.7 if F.v=='l' else 1
        R.poli([(u-10,-60),(u-54,-60),(u-54,62),(u-6,62)],r='#c9824a',textura=tri);R.poli([(u+12,-60),(u+56,-60),(u+56,62),(u+8,62)],r='#c9824a',textura=tri)
        q2=R;q2.poli([(u-12,-62),(u-26,-48),(u-14,10),(u-4,40),(u-3,20)],r='#e2a268');q2.poli([(u+14,-62),(u+27,-48),(u+16,10),(u+6,40),(u+4,20)],r='#e2a268')
        for y in(30,46):R.elipse(u-12,y,3.5,3.5,r='#5a3420')
        if F.v!='l':R.ret(u-46,18,24,24,r='#b8733e',textura=tri);R.traco([(u-40,8),(u-38,24)],4,cor='#2f7fd6',borda=False)
        R.elipse(u+34,-20,9,9,r='#fff0b8') if F.v!='l' else 0
        if F.v!='l':R.pt(u+30,-24,K);R.pt(u+36,-24,K);R.traco([(u+30,-17),(u+34,-14),(u+38,-17)],4,cor=K,borda=False)
    else:R.ret(-60,-60,120,124,r='#c9824a',textura=tri);coracao(R,0,-6,18,r='#e2a268')
    # gorro de lã com pompom, orelheira e trancinha
    b=-ab-2
    P.curva([(-w*1.0,b),(-w*.98,-t+4),(-w*.5,-t-17),(0,-t-23),(w*.5,-t-17),(w*.98,-t+4),(w*1.0,b),(0,b+4)],r='#4f8f7a',luz='bola',textura=lambda X,Y:((X+Y)%4==0)*-1.0)
    for i in range(-3,4):q3=P.em(i*w*.27,b-25-(3-abs(i))*1.5);q3.poli([(0,-8),(7,0),(0,8),(-7,0)],cor='#ffd9a0' if i%2 else '#ff9a7a',borda=False)
    P.poli([(-w-3,b-9),(w+3,b-9),(w+3,b+8),(-w-3,b+8)],r='#f1e4cc',luz='cil',textura=lambda X,Y:(X%2)*-.9)
    P.elipse(0,-t-32,15,14,r='#ff9a7a',luz='bola',textura=ruido(5,1.3))
    for s in((-1,1) if F.v in'fc' else (-1,)):
        x=s*(w*.94);P.curva([(x-12,b+4),(x+12,b+4),(x+9,b+30),(x,b+39),(x-9,b+30)],r='#4f8f7a',n=4);P.traco([(x,b+40),(x+s*2,b+62)],5,r='#ff9a7a');P.elipse(x+s*2,b+68,6,7,r='#ffd9a0',textura=ruido(3,1.2))
    def red(P,x,y,e,c,l):
        P.traco([(x+16*e*math.cos(k),y+15*e*math.sin(k)) for k in np.linspace(0,6.3,22)],4,cor=c,borda=False);P.traco([(x-7*e,y-7*e),(x-2*e,y-10*e)],4,cor='#ffffff',borda=False)
    oculos(F,red,'#6b3f20',None,dist=19,y=1)
    if F.v!='c' and F.v!='l':
        # caneca de chá presa no cinto
        m=q.em(F.m0+4,64,-6);m.ret(-10,-9,20,18,r='#f7f4ea',luz='cil');m.traco([(10,-5),(17,-2),(16,5),(10,6)],4,cor='#f7f4ea',borda=True);coracao(m,0,1,5,cor='#e8304a',borda=False);F.fx={'cha':m.px(0,-12)}
# ---- deus grego: sem capuz, toga de cetim num ombro só (referência em foto) ----
def _p(*q): return list(q)
BRACOS={ # áreas das mangas do moletom, que viram braço de fora. Medidas no quadro original (andar tem outra escala)
 'l0':[[(-4,196),(-4,112),(30,108),(47,120),(43,146),(35,160),(35,192)],[(106,116),(155,116),(155,192),(106,192),(102,150)]],
 'l1':[[(-4,112),(40,108),(42,130),(37,155),(29,168),(29,208),(-4,208)],[(101,114),(140,114),(140,218),(112,218),(104,160)]],
 'l2':[[(-4,112),(38,108),(40,130),(36,155),(31,168),(31,208),(-4,208)],[(103,114),(155,114),(155,192),(106,192),(102,150)]],
 'l3':[[(-4,112),(36,108),(40,125),(36,150),(62,150),(74,168),(74,184),(40,191),(-4,192)],[(98,114),(140,114),(140,194),(98,194)]],
 'l4':[[(-4,108),(56,108),(66,124),(66,142),(52,162),(-4,168)],[(131,116),(185,122),(185,192),(140,182),(133,150)]],
 'l5':[[(68,108),(100,104),(172,138),(172,182),(110,167),(82,152),(68,136)],[(28,104),(60,104),(54,152),(28,152)]],
 'l6':[[(16,218),(18,165),(42,132),(62,128),(73,140),(68,172),(62,206)],[(130,120),(188,126),(192,168),(150,168),(137,150)]],
 'l7':[[(-4,112),(36,108),(40,125),(36,146),(50,160),(52,190),(20,197),(-4,194)],[(99,114),(140,114),(155,198),(99,198)]],
 'a0':[[(-6,215),(44,212),(58,235),(50,280),(50,390),(-6,390)],[(246,215),(196,212),(182,235),(188,280),(188,390),(246,390)]],
 'a5':[[(30,205),(80,208),(104,250),(103,300),(92,390),(30,390)]],
 'a6':[[(-6,372),(-6,310),(48,240),(74,215),(108,228),(116,272),(62,332),(60,372)],[(182,270),(250,325),(250,380),(184,368)]],
 'a7':[[(76,215),(128,225),(186,320),(210,372),(180,384),(120,318),(76,290)],[(20,290),(60,285),(62,390),(20,390)]],
 'r1':[[(4,326),(38,262),(70,276),(116,300),(112,326)]]}
for k in('a1','a2','a3','a4'):BRACOS[k]=BRACOS['a0']
PELE=['#8a4a34','#c47a55','#eba57a','#fbbf92','#ffd9b4'];CETIM=['#8d85ab','#b7b0cf','#dcd8ea','#f4f2f9','#ffffff'];OURO_=['#6e4a16','#a8782a','#d6a544','#f2cb6c','#fff0b4'];CABELO=['#1d1210','#33211a','#4a3022','#6a4730','#8c6242']
PELE,CETIM,OURO_,CABELO=[[tuple(int(v) for v in hexa(c)) for c in r] for r in(PELE,CETIM,OURO_,CABELO)]
def _hx(r): return np.array([hexa(c) if isinstance(c,str) else c for c in r],np.uint8)
def _area(F,pts,k):
    i=Image.new('L',(F.b.shape[1],F.b.shape[0]),0);ImageDraw.Draw(i).polygon([(x*k+F.ox0,y*k+F.oy0) for x,y in pts],fill=255);return np.asarray(i)>0
def _volume(m,raio=5):
    """luz de cima e da esquerda sobre um pano ou braço, a partir da distância até a beirada (em células)"""
    d=np.minimum(nd.distance_transform_edt(np.pad(m,1))[1:-1,1:-1],raio);d=nd.gaussian_filter(d.astype(float),1.1);gy,gx=np.gradient(d);return gx*.9+gy*1.0
def _pinta(F,masc,rampa_,tom):
    """pinta em pixel gordo: `tom` (0 a 4) por célula"""
    t=np.clip(np.round(tom),0,4).astype(int);cor=np.repeat(np.repeat(_hx(rampa_)[t],C,0),C,1);F.b[...,:3][masc]=cor[masc];F.b[...,3][masc]=255
def _linha(F,masc,cor,dentro=None):
    """contorno de uma área, uma célula para dentro dela"""
    m=reduz(masc);o=m&~nd.binary_erosion(m);o=np.repeat(np.repeat(o,C,0),C,1)&masc
    if dentro is not None:o&=dentro
    F.b[...,:3][o]=hexa(cor)
def grego(F):
    """deus grego da Augusta: toga de cetim num ombro só, faixa dourada larga, louros dourados e sandália"""
    k=1 if F.k[0]!='a' else 320/meta['pradola']['a0'][1];r=F.k[0]=='r';v=F.v;H,S,L=F.H,F.S,F.L;g=F.g;xx,yy=F.xx,F.yy;l6=F.k=='l6'
    a=math.radians(F.ang);hx,hy=xx-F.cx,yy-F.ey;lx=(hx*math.cos(a)+hy*math.sin(a))*F.vira/F.re;ly=(-hx*math.sin(a)+hy*math.cos(a))/F.re
    quente=(H<52)|(H>325);cinza=F.op&~quente|(F.op&(S<.2))
    # rosto e cabelo que já existem
    cab=(np.abs(lx)<72)&(ly<56)&(ly>-80);kp=F.op&quente&((S>.2)|((L<.3)&(S>.1)))&cab
    if F.v=='c':kp&=False
    kp=nd.binary_opening(kp,np.ones((3,3)));kp=nd.binary_fill_holes(nd.binary_closing(kp,np.ones((3,3)),iterations=2));lab,n=nd.label(kp)
    if n:t=nd.sum(kp,lab,range(1,n+1));kp=lab==1+int(np.argmax(t))
    chav=(H>330)&(S>.5)&(L<.5)&(F.vv>42)&(F.vv<98)&(np.abs(F.u)<(46 if v!='l' else 0))
    pele0=F.pele&~kp&~chav
    br=np.zeros(F.op.shape,bool)
    for q in BRACOS.get(F.k,[]):br|=_area(F,q,k)
    corte=46 if not r else 51
    if l6:
        fora=_area(F,[(-6,80),(38,80),(52,106),(66,121),(100,126),(100,130),(62,129),(42,136),(22,158),(-6,152)],1)|_area(F,[(126,100),(168,96),(168,121),(130,124)],1);fora&=~kp&~pele0;F.b[fora]=0
    else:
        fora=(np.abs(lx)<(64 if not r else 66))&(ly<corte)&(ly>-86)&~kp&cinza&~((np.abs(lx)>54)&(L>.8))
        if r:fora|=(np.abs(lx)<66)&(ly<corte)&(ly>-86)&~kp&~pele0&~((H>335)&(S>.5))
        if r:fora|=(ly<corte+(np.abs(lx)-24)*.36+np.maximum(0,np.abs(lx)-64)*.75)&(np.abs(lx)>24)&(np.abs(lx)<112)&(ly>30)&~kp&~pele0&~br
        if r:z=F.op&~fora;z[F.oy0+319:]|=z[F.oy0+318];fora|=F.op&~kp&~pele0&~br&(ly>30)&(np.abs(lx)>24)&(yy<290)&~nd.binary_opening(np.pad(z,40,mode='edge'),np.ones((3,3)),iterations=14)[40:-40,40:-40]
        if r:
            fora&=(xx>7)&(xx<313);y0=F.oy0+150;beira=[]
            for x0,x1,xv in((0,8,10),(313,320,310)): # a moldura do retrato continua onde o ombro saiu
                li=np.nonzero(fora[:,F.ox0+xv]&(yy[:,0]>150))[0]
                for y in li:F.b[y,F.ox0+x0:F.ox0+x1]=F.b[y0,F.ox0+x0:F.ox0+x1];beira.append((y,x0,x1))
        F.b[fora]=0
        if r:
            for y,x0,x1 in beira:fora[y,F.ox0+x0:F.ox0+x1]=True
        if r:
            z=nd.binary_dilation(reduz(fora),iterations=1);F.tras.a[z]=(*[int(c) for c in F.b[F.oy0+12,F.ox0+300,:3]],255)
    if not r:
        lab,n=nd.label(F.b[...,3]>0)
        if n>1:
            t=nd.sum(np.ones(lab.shape),lab,range(1,n+1));cl=nd.mean(L,lab,range(1,n+1))
            for i in range(n):
                if t[i]<420 and cl[i]<.6:F.b[lab==i+1]=0;fora|=lab==i+1
    corpo=F.op&~fora&~kp&~pele0
    man=br&corpo&(cinza|(L<.2))&(~F.calca)&(yy<F.ty+(80 if not r else 200))
    tronco=corpo&~man&cinza&(F.vv<62)&(F.vv>-92)&(np.abs(F.u)<(56 if v!='l' else 40) if not r else True)&(ly>corte-2 if not l6 else True)
    if r:tronco=corpo&~man&cinza&(ly>corte-2)&(L>.17)
    tronco=nd.binary_closing(tronco,iterations=2)&~kp&~pele0&~man&~fora
    # toga: do ombro de cá (direita de quem olha) até debaixo do outro braço
    su=-1 if F.k=='r1' else 1;u,vv=F.u*su,F.vv;e={'l':.62}.get(v,1)
    if v=='l':diag=vv>-46+(24-u)*.95
    else:diag=vv>-60+(34-u)*.78
    if r:diag=vv>-52+(46-u)*.55
    pano=tronco&diag;peito=tronco&~diag
    cel=lambda m:reduz(m)
    def desce(m):
        if r:q=(F.oy0+320)//C-1;m=m.copy();m[q:]=m[q-1]
        return m
    U=u[::C,::C]+2;V=F.vv[::C,::C]+2
    # braços e ombro de fora
    ma=cel(man|pele0);_pinta(F,man,PELE,2.25+_volume(ma,4)*1.5);_pinta(F,peito,PELE,2.35+_volume(desce(cel(tronco|man)),6)*.9)
    if v!='c' and peito.any():
        f=F.tor.com(clip=reduz(peito))
        if v!='l':f.traco([(-30,-47),(-12,-43)],4,cor=PELE[1],borda=False);f.traco([(4,-47),(12,-51)],4,cor=PELE[1],borda=False)
    # cetim: dobras que saem do ombro preso e abrem até a cintura
    ox,oy=(36*e,-66);an=np.degrees(np.arctan2(V-oy,U-ox));on=np.sin(an*.42)+.75*np.sin(an*.19+1.7);_pinta(F,pano,CETIM,2.75+on*1.15+_volume(desce(cel(pano)),5)*.7)
    _linha(F,pano,'#5d5480');
    if pano.any():
        bd=nd.binary_dilation(peito,iterations=C)&pano;F.b[...,:3][bd]=hexa('#ffffff');bd=nd.binary_dilation(pano,iterations=C)&peito;F.b[...,:3][bd]=PELE[1]
    _linha(F,man,'#5a2a22',~nd.binary_dilation(pele0,iterations=2*C))
    P=F.tor
    if not r:
        # perna e sandália
        pe=F.op&(yy>F.h0-30)&~F.calca&~pele0;cal=F.calca|chav|(corpo&(vv>50)&(yy<F.h0-24)&(H>190)&(H<290)&(np.abs(u)<100)&~man)
        cal&=~man;_pinta(F,cal,PELE,1.9+_volume(cel(cal),4)*1.5);_linha(F,cal,'#5a2a22')
        yc=np.arange(F.ch)[:,None]*C-F.oy0;tira=(((yc-F.h0+30)//C)%4==0)&(yc>F.h0-62);tira=np.repeat(np.repeat(np.broadcast_to(tira,(F.ch,F.cw)),C,0),C,1);F.b[...,:3][cal&tira]=hexa('#c98a2a')
        t=np.clip(np.round(L*4.6),0,4).astype(int);sap=pe&(L>.12);F.b[...,:3][sap]=_hx(['#4a2c12','#7a4a1e','#a86c2a','#e0ac48','#ffe09a'])[t][sap]
        # saia: cobre as pernas linha por linha, então acompanha o passo e o chute
        m=cel(cal|tronco);y0=int((F.ty+40+F.oy0)//C);y1=int((F.ty+ {'l5':86,'l6':92}.get(F.k,108)+F.oy0)//C);sa=np.zeros_like(m);E_=[]
        for y in range(y0,min(y1,F.ch)):
            xs=np.nonzero(m[y]&(np.abs(U[y])<92))[0]
            E_.append((xs.min(),xs.max()) if len(xs) else (E_[-1] if E_ else (0,0)))
        E_=np.array(E_,float)
        for c in(0,1):E_[:,c]=nd.uniform_filter1d(E_[:,c],5,mode='nearest')
        n=len(E_)
        for i,(p,q) in enumerate(E_):
            f=i/n;b0,b1=int(round(p-1.6*f)),int(round(q+1.6*f));sa[y0+i,b0:b1+1]=True
            if i>=n-1:sa[y0+i,b0:b1+1]=(np.arange(b0,b1+1)%6)<4
        sp=np.repeat(np.repeat(sa,C,0),C,1)&~pele0&~man
        x0=np.full(F.ch,0.);w_=np.full(F.ch,1.);x0[y0:y0+n]=E_[:,0];w_[y0:y0+n]=np.maximum(4,E_[:,1]-E_[:,0]);fr=(np.arange(F.cw)[None]-x0[:,None])/w_[:,None]
        on=np.sin(fr*19+ (V/40))+.6*np.sin(fr*43+1);_pinta(F,sp,CETIM,2.55+on*1.1+(.4-fr)*.8);_linha(F,sp,'#5d5480')
        # barrado grego
        for y,tp in((n-4,0),(n-3,1),(n-2,0)):
            z=np.zeros_like(sa);z[y0+y]=sa[y0+y]&nd.binary_erosion(sa,np.ones((1,3)))[y0+y]
            if tp:z[y0+y]&=(np.arange(F.cw)%4)<2
            F.b[...,:3][np.repeat(np.repeat(z,C,0),C,1)&sp]=hexa('#d6a544')
        # faixa larga de cetim dourado
        fx=(vv>34)&(vv<54)&(nd.binary_dilation(sp|pano|tronco,iterations=4))&~pele0&~man&(np.abs(u)<(48 if v!='l' else 36));fx=np.repeat(np.repeat(cel(fx),C,0),C,1)&~pele0&~man
        on=np.sin(U*.16+V*.3)+.5*np.sin(U*.37-V*.2);_pinta(F,fx,OURO_,2.3+on*1.2-(V-44)*.05);_linha(F,fx,'#4a300c')
        if v!='c':P.com(clip=cel(fx)).traco([(F.uc-20,48),(F.uc+4,42),(F.uc+24,44)],4,cor=OURO_[4],borda=False)
        else:[P.poli(q,r=OURO_,luz='relevo',bcor=(110,74,22)) for q in([(-30,50),(-20,50),(-30,92),(-35,86),(-42,90)],[(-24,50),(-15,50),(-12,84),(-18,79),(-24,85)])];P.poli([(-29,41),(-15,41),(-15,55),(-29,55)],r=OURO_,luz='relevo',bcor=(110,74,22))
    # nó do pano no ombro, com broche
    x,y,tn=(42*su,-50,.85) if r else (33,-38,.75) if l6 else (12,-36,.7) if v=='l' else (34,-44,.8) if F.k[0]=='a' else (33,-34,.8)
    N_=P.em(x,y,20,tn);N_.curva([(-14,8),(-13,-6),(0,-12),(13,-5),(14,8),(0,12)],r=CETIM,n=5);N_.traco([(-6,-6),(-9,6)],4,cor=CETIM[1],borda=False);N_.traco([(6,-7),(8,6)],4,cor=CETIM[1],borda=False);N_.elipse(0,0,6,6,r=OURO_,luz='bola')
    # cabelo, orelha e pescoço por trás do rosto
    P,T=F.cab,F.cabT;w=48
    if not l6:
        cx=0 if v in'fc' else 6 if v=='t' else 2
        T.poli([(cx-17,30),(cx+17,30),(cx+20,66),(cx-20,66)],r=PELE,luz='cil',tom=-1 if v!='c' else 0)
        D=F.cab if v=='c' else T
        onda=lambda X,Y:np.where(np.sin(X*.75+1.7*np.sin(Y*.55+X*.12))>.72,1.1,0)+np.where(np.sin(X*.75+1.7*np.sin(Y*.55+X*.12)+2.6)>.8,-1.1,0)
        if v=='f':
            for s_ in(-1,1):T.elipse(s_*46,8,8,12,r=PELE)
            h=[(-44,8),(-49,-12),(-50,-34),(-45,-50),(-34,-60),(-28,-70),(-16,-66),(-6,-76),(8,-69),(20,-74),(30,-63),(42,-56),(48,-40),(50,-20),(45,8),(38,-12),(-38,-12)]
        elif v=='t':
            h=[(-34,34),(-48,24),(-54,4),(-56,-20),(-51,-42),(-42,-54),(-32,-68),(-18,-66),(-6,-76),(10,-69),(24,-73),(36,-60),(47,-52),(50,-36),(46,-18),(20,-20),(-20,0)]
        elif v=='l':
            h=[(-26,34),(-42,26),(-50,6),(-52,-18),(-47,-40),(-38,-54),(-26,-66),(-12,-66),(0,-75),(16,-68),(30,-70),(40,-58),(47,-44),(40,-26),(14,-20),(4,10)]
        else:
            for s_ in(-1,1):T.elipse(s_*48,6,8,12,r=PELE)
            h=[(-46,14),(-51,-12),(-50,-36),(-42,-54),(-30,-66),(-16,-68),(-4,-76),(10,-69),(24,-72),(36,-60),(46,-48),(51,-26),(50,0),(45,16),(30,30),(18,36),(8,31),(0,38),(-10,32),(-20,36),(-32,28)]
        D.curva(h,r=CABELO,luz='bola',n=3,textura=onda)
        # orelha à mostra
        if v in'tl':
            q=(P if v=='l' else P).em((-36 if r else -29) if v=='t' else -3,7);q.elipse(0,0,7,11,r=PELE);q.traco([(1,-4),(-2,3)],4,cor=PELE[1],borda=False)
    # louros da foto: folhas largas e chatas, uma por cima da outra, em volta da testa
    b=-34 if v!='c' else -30
    if l6:b=-36;w=46
    n=7;le=[]
    for i in range(n):
        f=(i/(n-1))*2-1
        if v=='l':f=f*.98
        X=f*(w+2)+(0 if v!='t' else 1);Y=b+(9*f*f if v!='c' else 6*f*f)-1;le.append((abs(f),X,Y,f))
    P.curva([(X,Y+6) for _,X,Y,_f in le]+[(X,Y+1) for _,X,Y,_f in le[::-1]],r=OURO_,n=3)
    for _,X,Y,f in sorted(le,reverse=True):
        q=P.em(X,Y+5,f*34+(-16 if f<-.05 else 16 if f>.05 else 0),1 if abs(f)<.8 else .85);q.curva([(-4,1),(-9,-8),(-7,-18),(0,-27),(7,-18),(9,-8),(4,1)],r=OURO_,luz='relevo',n=4);q.traco([(0,-3),(0,-19)],4,cor=OURO_[1],borda=False);q.pt(-5,-14,OURO_[4],1,2)
    F.fx={'brilho':[P.px(-w*.8,b-22),P.px(w*.6,b-20)]+([] if r else [F.tor.px(-10 if v!='c' else 12,40)])}
S={'gala':gala,'laminas':laminas,'terapeuta':terapeuta,'grego':grego}

from pecas import *
def _mv(p,dx,dy=0): return [(x+dx,y+dy) for x,y in p]
B0=[(96,98),(150,98),(168,130),(152,186),(106,190),(62,204),(26,196),(32,152),(60,116)]
CORPO={'l0':B0,'a0':B0,'l1':_mv(B0,26),'l7':_mv(B0,-10),'l2':[(118,46),(165,104),(142,132),(128,188),(80,200),(24,190),(22,140),(58,88)],'l3':[(8,95),(8,45),(45,8),(110,8),(148,44),(150,92),(120,120),(40,120)],'l4':[(66,56),(95,8),(150,2),(192,40),(204,96),(150,126),(85,118)],
 'l5':[(74,76),(130,54),(202,48),(214,100),(180,132),(110,140),(80,120)],'l6':[(50,95),(90,62),(152,66),(180,112),(172,162),(110,166),(58,152)],'a1':[(42,112),(90,90),(182,92),(208,132),(200,166),(140,182),(55,172)],'a2':[(58,86),(110,70),(208,70),(232,112),(216,150),(150,160),(72,152)],'a3':[(58,132),(90,88),(142,72),(170,112),(160,162),(120,198),(58,188)],'r':[(40,260),(110,232),(230,232),(262,330),(20,330)]}
COLO={'l0':(133,99,0),'a0':(136,99,0),'l1':(159,99,0),'l2':(152,98,28),'l3':(168,98,30),'l4':(222,112,8),'l5':(226,94,8),'l6':(196,140,10),'l7':(124,99,0),'a1':(214,140,-8),'a2':(246,128,-12),'a3':(182,92,4),'r':(172,240,0)}
def pano(F,cor,est=None,contraste=1.15):
    p=[(x+F.ox0,y+F.oy0) for x,y in CORPO[F.k if F.k[0]!='r' else 'r']];im=Image.new('L',(F.b.shape[1],F.b.shape[0]),0);ImageDraw.Draw(im).polygon(p,fill=255);m=(np.asarray(im)>0)&F.op
    ca=math.radians(F.ang);hx,hy=F.xx-F.cx,F.yy-F.ey;lx=(hx*math.cos(ca)+hy*math.sin(ca))/F.re;ly=(-hx*math.sin(ca)+hy*math.cos(ca))/F.re;F.lx,F.ly=lx,ly
    m&=~((lx/46)**2+((ly+4)/42)**2<1)
    F.L=nd.gaussian_filter(np.where(F.op,F.L,.4),3.2);yy,xx=np.mgrid[:m.shape[0],:m.shape[1]];F.L=F.L*.5+np.clip(nd.distance_transform_edt(m),0,26)/26*.22+(1-(yy-yy[m].min())/max(1,np.ptp(yy[m])))*.16
    F.tecido(m,cor,est=est,contraste=contraste)
    # contorno e barra do pano
    b=m&~nd.binary_erosion(m,iterations=4)&~nd.binary_dilation(~F.op,iterations=3);F.barra_m=b;F.pano=m;return m
def cabeca(F,sel,cor):
    m=F.op&((F.lx/47)**2+((F.ly+2)/46)**2<1)&sel(F.lx,F.ly)&~((F.H<20)&(F.S>.25)&(F.L>.5));F.tecido(m,cor,contraste=.7);return m
def cor_barra(F,c): F.b[...,:3][F.barra_m]=hexa(c)
def ninja(F):
    # espada nas costas
    x,y,a=COLO[F.k if F.k[0]!='r' else 'r'];T=Pincel(F,F.tras,x,y,a,F.re)
    dx={'l3':-60,'l4':-70,'l5':-60,'l6':-55,'a1':-70,'a2':-72}.get(F.k,-34);s=T.em(dx,-8,-38);s.ret(-4,-66,9,52,r='#2b2f3e',luz='cil');[s.pt(-2,-62+i*10,hexa('#ffcf3a')) for i in range(5)];s.ret(-14,-15,29,8,r='#ffcf3a');s.ret(-4,-7,9,80,r='#7e1c2a',luz='cil')
    pano(F,'#343a62',est=lambda u,v:(np.where(((u+v)%9==0)|((u-v)%9==0),-1.2,0),));cor_barra(F,'#c9283a')
    P=F.cab;cabeca(F,lambda x,y:y<-13,'#343a62');cabeca(F,lambda x,y:y>11,'#2c3156')
    w=43;P.poli([(-w-1,-25),(w+1,-25),(w+1,-13),(-w-1,-13)],r='#d8323f',luz='cil');P.ret(-10,-27,22,14,r='#cfd9e6');P.pt(-1,-22,K,1,1);P.pt(-1,-18,K,2,1)
    q=Pincel(F,F.frente,x,y,a,F.re);q.curva([(-36,-8),(0,2),(36,-8),(38,6),(0,17),(-38,6)],r='#d8323f',n=5);q.poli([(-26,6),(-14,10),(-20,34),(-32,30)],r='#b8242c')
    F.fx={'fita':P.px(-w,-19)}
def rei(F):
    x,y,a=COLO[F.k if F.k[0]!='r' else 'r']
    pano(F,'#8a2340',est=lambda u,v:(np.zeros(len(u)),[((((u//1)%8==0)&(v%8==0))|(((u+4)%8==0)&((v+4)%8==0)),'#ffcf3a')]))
    m=F.pano;ar=m&~nd.binary_erosion(m,iterations=10)&~nd.binary_dilation(~F.op,iterations=2);n=(((F.xx//4)*7+(F.yy//4)*3)%17==0);F.b[...,:3][ar]=(246,240,226);F.b[...,:3][ar&n]=K
    q=Pincel(F,F.frente,x,y,a,F.re);pts=[(-42+i*8.4,-10+(12*(1-((i-5)/5)**2))+(-2 if i%2 else 0)) for i in range(11)]+[(42-i*8.4,8+(12*(1-((i-5)/5)**2))+(4 if i%2 else 0)) for i in range(11)]
    q.poli(pts,r='#f6f0e2',textura=lambda X,Y:((X*7+Y*3)%17==0)*-5);q.elipse(4,20,10,10,r='#ffcf3a',luz='bola');q.elipse(4,20,5,5,r='#d8323f',luz='bola')
    P=F.cab;w=33;b=-24
    P.poli([(-w,b+4),(-w-6,b-30),(-w*.5,b-13),(-w*.28,b-38),(0,b-17),(w*.28,b-38),(w*.5,b-13),(w+6,b-30),(w,b+4),(0,b+9)],r='#ffcf3a',luz='relevo')
    P.poli([(-w,b-6),(w,b-6),(w,b+4),(0,b+9),(-w,b+4)],r='#e8a020',luz='cil')
    for i,c in enumerate(('#4a78d8','#d8323f','#3fae5a')):P.elipse(-20+i*20,b,4.5,4.5,r=c,luz='bola')
    for i,(px,py) in enumerate(((-w-6,b-32),(-w*.28,b-40),(w*.28,b-40),(w+6,b-32))):P.elipse(px,py,4,4,r='#ffffff' if i%2 else '#ff8a9a',luz='bola')
    F.fx={'brilho':[P.px(-w*.28,b-40),P.px(w+6,b-32),P.px(0,b),q.px(4,18)]}
def colo(F):
    x,y,a=COLO[F.k if F.k[0]!='r' else 'r']
    def tri(u,v):
        T=['.........','.a..a....','aaaaaa...','.aaaa....','..aa.....','.........','bbbbbbbbb','.........','ccccccccc'];g=np.array([list(t) for t in T])[v%9,u%9];return (np.where((u+(v%2))%2==0,-.5,.4),[(g=='a','#fff3f6'),(g=='b','#ff5a8a'),(g=='c','#ffd9a0')])
    pano(F,'#ff9dc0',est=tri);cor_barra(F,'#d84a80')
    q=Pincel(F,F.frente,x,y,a,F.re);q.curva([(-36,-7),(0,3),(36,-7),(37,3),(0,13),(-37,3)],r='#ff5a8a',n=5,textura=lambda X,Y:(X%2)*-.8)
    q.poli([(0,10),(-18,2),(-17,20)],r='#8fd4ff');q.poli([(0,10),(18,2),(17,20)],r='#8fd4ff');q.elipse(0,14,7,7,r='#ffcf3a',luz='bola');q.pt(-1,16,K,1,1)
    P=F.cab;P.elipse(0,-44,20,19,r='#7fd0c0',luz='bola')
    for k in(-12,-4,4,12):P.traco([(k-6,-58),(k+2,-44),(k-2,-29)],4,True,cor='#4a9a8c' if k%8 else '#c8f4e8',borda=False,clip=P.elipse(0,-44,18,17,so=True))
    P.traco([(14,-32),(28,-22),(40,-26),(48,-8),(44,14)],4,True,cor='#7fd0c0',borda=True)
    m=P.em(-2,-50,0);m.traco([(-26,-14),(18,16)],4,cor='#e0a860');m.elipse(-27,-15,4,4,r='#ff8a9a')
    cabeca(F,lambda x,y:False,'#ffffff');F.fx={'zzz':P.px(30,-46),'coracoes':P.px(-30,-30)}
S={'ninja':ninja,'rei':rei,'colo':colo}

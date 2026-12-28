from pecas import *
_S=Image.open('/home/user/jogo/assets/hotline_turma.png').convert('RGBA')
def _tv(x0,y0,x1,y1):
    k=_S.width/2000;i=_S.crop((int(x0*k),int(y0*k),int(x1*k),int(y1*k)));a=np.asarray(i).copy();r,g,b=[a[...,j].astype(int) for j in range(3)]
    a[((r>140)&(b>140)&(g<120))|((r-g>60)&(b-g>60))]=0
    # tira o que não encosta na TV (mão)
    lab,n=nd.label(a[...,3]>0);t=nd.sum(a[...,3]>0,lab,range(1,n+1));a[~np.isin(lab,[1+int(np.argmax(t))])]=0;return Image.fromarray(a),k
TV_F,KF=_tv(61,132,234,300.5);TV_T,KT=_tv(290,136,481,301)
TELA_F=(81,196,187,283);TELA_T=(341,199,439,282)
def tv(F):
    F.tecido(F.camisa,'#3b3550',contraste=1.25);F.tecido(F.calca,'#2f3350');R=F.rp;q=F.tor;u=F.uc if F.v!='c' else 0
    if F.v!='c':
        R.traco([(u-4,-60),(u-4,42)],4,cor='#8df0ff',borda=False)
        for i in range(3):R.pt(u-26,-16+i*9,hexa(('#ff5a4a','#ffe05a','#6be07a')[i]),2,1);R.pt(u+18,-16+i*9,hexa('#8df0ff'),2,1)
        cinto(F,'#2b2f3e','#8df0ff',y=42,h=8)
    if F.k[0]=='r':
        im=_S.crop(tuple(int(v*_S.width/2000) for v in(82,644,482,1044))).resize((320,320),Image.LANCZOS);im=np.asarray(im).copy();n=int(F.k[1:]);D=ImageDraw.Draw(ii:=Image.fromarray(im))
        if 1:
            for y in range(104,172,4):D.rectangle((70,y,194,y+3),fill=((44,94,66,255),(40,88,62,255))[(y//4)%2])
            V=(158,240,120,255);T=lambda *p:D.line(p,fill=V,width=6)
            if n==0:[D.rectangle((x,108,x+11,131),fill=V) for x in(92,154)];T(100,146,112,156,152,156,164,146)
            elif n==1:[T(x,126,x+14,112,x+28,126) for x in(84,146)];T(104,148,118,162,146,162,160,148)
            elif n==2:[D.polygon([(x,118),(x+8,110),(x+15,118),(x+22,110),(x+30,118),(x+15,138)],fill=(255,120,160,255)) for x in(82,146)];T(112,152,124,160,140,160,152,152)
            else:[D.ellipse((x,108,x+26,134),outline=V,width=6) for x in(84,146)];T(100,158,112,150,124,158,136,150,148,158,160,150)
        F.b[M[1]*C:M[1]*C+320,M[0]*C:M[0]*C+320]=np.asarray(ii);F.frente.a[:]=0;F.tras.a[:]=0;return
    ca=math.radians(F.ang);hx,hy=F.xx-F.cx,F.yy-F.ey;lx=(hx*math.cos(ca)+hy*math.sin(ca))*F.vira;ly=-hx*math.sin(ca)+hy*math.cos(ca)
    fora=((lx/78)**2+((ly+30)/84)**2<1)&(ly<42);F.b[fora]=0
    # pescoço
    P=F.cab;x={'f':0,'c':0,'t':0,'l':4}[F.v];P.com(cam=F.tras).ret(x-15,26,30,34,r='#a8623c')
    larg=150
    if F.v=='c':
        b=P;b.traco([(-6,-58),(-38,-92)],4,cor='#aeb6c6');b.traco([(6,-58),(38,-92)],4,cor='#aeb6c6');b.elipse(-39,-94,4,4,r='#dfe6f2');b.elipse(39,-94,4,4,r='#dfe6f2');b.poli([(-18,-57),(-12,-66),(12,-66),(18,-57)],r='#8a94a8')
        b.poli([(-75,-57),(75,-57),(75,48),(-75,48)],r='#a85f28',textura=lambda X,Y:((Y+(X//7)%2)%5==0)*-.9);b.poli([(-56,-42),(56,-42),(48,32),(-48,32)],r='#4a3a34')
        for i in range(6):b.traco([(-38,-30+i*8),(38,-30+i*8)],4,cor='#1f1614',borda=False)
        b.elipse(0,38,5,5,r='#ffe05a');b.traco([(4,40),(22,52),(26,70)],4,True,cor='#1b1722',borda=False);F.fx={};return
    im,kk,te,org=(TV_F,KF,TELA_F,(61,132)) if F.v=='f' else (TV_T,KT,TELA_T,(290,136))
    e=larg/((234-61)*kk);im2=im.resize((round(im.width*e),round(im.height*e)),Image.LANCZOS)
    if F.vira<0:im2=im2.transpose(Image.FLIP_LEFT_RIGHT)
    w,h=im2.size;lado=max(w,h)*2;t=Image.new('RGBA',(lado,lado));t.paste(im2,(lado//2-w//2,lado//2-(h-46)));t=t.rotate(-F.ang,Image.BICUBIC,center=(lado/2,lado/2))
    X,Y=round(F.cx+F.ox0),round(F.ey+F.oy0);base=Image.fromarray(F.b);base.alpha_composite(t,(X-lado//2,Y-lado//2)) if X-lado//2>=0 and Y-lado//2>=0 else base.alpha_composite(t.crop((max(0,lado//2-X),max(0,lado//2-Y),lado,lado)),(max(0,X-lado//2),max(0,Y-lado//2)));F.b=np.asarray(base).copy()
    def loc(sx,sy): return ((sx-org[0])*kk*e-w/2, (sy-org[1])*kk*e-(h-46))
    a,b=loc(te[0],te[1]),loc(te[2],te[3]);F.fx={'tela':[P.px(a[0],a[1]),P.px(b[0],a[1]),P.px(b[0],b[1]),P.px(a[0],b[1])],'antena':[P.px(-44,-98),P.px(44,-98)]}
def dj(F):
    def neon(u,v): return (np.zeros(len(u)),[((np.abs(np.abs(u)-11)<1)&(v>-6),'#ff4fc8'),((v%9==0)&(np.abs(u)>12),'#7a3fd8')])
    F.tecido(F.camisa,'#3a2a62',est=neon,contraste=1.25);F.barra(F.camisa,'#ff4fc8',larg=4);F.tecido(F.calca,'#241d3a',est=lambda u,v:(np.zeros(len(u)),[(np.abs(np.abs(u)-9)<1,'#4ff0ff')]));q=F.tor;R=F.rp
    if F.v!='c':
        u=F.uc;q.ret(u-17,-26,34,24,r='#17131f');[q.ret(u-13+i*7,-5-h,5,h,cor=c,borda=False) for i,(h,c) in enumerate(((8,'#4ff0ff'),(15,'#ff4fc8'),(11,'#ffe05a'),(6,'#4ff0ff')))];F.fx={'eq':[q.px(u-14,-23),q.px(u+14,-23),q.px(u+14,-5),q.px(u-14,-5)]}
        q.traco([(u-26,-52),(u-14,-30),(u+14,-30),(u+26,-52)],5,True,r='#ffcf3a',textura=lambda X,Y:((X+Y)%2)*-1.6)
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];f=w*.8;b=-ab+2
    # boné para trás segurando o black, com fone gigante
    P.curva([(-f-3,b+2),(-w*.96,-t+38),(-w*.72,-t+4),(0,-t-9),(w*.72,-t+4),(w*.96,-t+38),(f+3,b+2),(0,b+4)],r='#7a2fd0',luz='bola');P.traco([(0,-t-7),(0,b-14)],4,cor='#4b1690',borda=False);P.traco([(-w*.45,-t+2),(-w*.55,b-14)],4,cor='#4b1690',borda=False);P.traco([(w*.45,-t+2),(w*.55,b-14)],4,cor='#4b1690',borda=False)
    P.poli([(-f-4,b-13),(f+4,b-13),(f+4,b+3),(-f-4,b+3)],r='#4ff0ff',luz='cil');P.elipse(0,-t-9,6,4,r='#ff4fc8')
    if F.v!='c':
        q2=P.em(w*.3 if F.v!='f' else 0,-t+30);q2.elipse(0,0,15,14,r='#17131f');q2.elipse(0,0,5,5,r='#ff4fc8');q2.traco([(-10,-4),(-5,-10)],4,cor='#8a7ab0',borda=False)
    if F.v in'tl':P.poli([(-f,b-10),(-f-26,b-2),(-f-24,b+7),(-f,b+3)],r='#5a1fa8')
    P.traco([(-w*.98,-4),(-w*1.08,-t+34),(-w*.6,-t-8),(0,-t-20),(w*.6,-t-8),(w*1.08,-t+34),(w*.98,-4)] if F.v in'fc' else [(-w*.35,-6),(-w*.5,-t+30),(-w*.3,-t-6),(w*.12,-t-16)],9,True,r='#23202e')
    for s in((-1,1) if F.v in'fc' else (-.4,)):
        x=s*w*.92;P.curva([(x-15,-20),(x+15,-20),(x+15,24),(x-15,24)],r='#23202e',n=6);P.elipse(x,2,12,15,r='#ff4fc8',luz='bola');P.elipse(x,2,6,8,r='#4ff0ff',borda=False)
    def led(P,x,y,e,c,l):P.ret(x-19*e,y-9,38*e,17,r='#17131f');[P.traco([(x-14*e+i*9*e,y-5),(x-14*e+i*9*e,y+4)],4,cor=('#4ff0ff','#ff4fc8')[i%2],borda=False) for i in range(4)]
    oculos(F,led,'#17131f',None,dist=20,y=-1)
def tecnico(F):
    def refl(u,v): return (np.zeros(len(u)),[((v>5)&(v<10),'#eef6d0'),((np.abs(np.abs(u)-9)<1.5)&(v<6),'#eef6d0'),((v==4)|(v==10),'#ffe05a')])
    F.tecido(F.camisa,'#ff7a1f',est=refl,contraste=1.1);F.tecido(F.calca,'#2f4a78');q=F.tor;R=F.rp
    if F.v!='c':
        u=F.uc;R.traco([(u,-58),(u,60)],4,cor=K,borda=False);R.ret(u+16,-26,19,15,r='#f7f4ea',luz='liso') if F.v!='l' else 0;R.traco([(u+19,-20),(u+30,-20)],4,cor='#2f7fd6',borda=False) if F.v!='l' else 0
    cinto(F,'#6b4426','#ffcf3a',y=40,h=11)
    if F.v!='c':
        xs=(F.m0+4,F.m0+20,F.m1-12) if F.v!='l' else (F.m0+8,)
        for i,x in enumerate(xs):
            m=q.em(x,52,4-i*3);
            if i==0:m.ret(-3,-14,6,14,r='#d6323c');m.ret(-2,-24,4,12,r='#c3cddd')
            elif i==1:m.traco([(-3,-2),(-6,-18)],4,r='#2f7fd6');m.traco([(3,-2),(6,-18)],4,r='#2f7fd6')
            else:m.elipse(0,-10,8,8,r='#2b2b38');m.elipse(0,-10,3,3,cor='#ffcf3a',borda=False)
            m.poli([(-9,-2),(9,-2),(8,20),(-8,20)],r='#8a5a34')
        # rolo de cabo no ombro
        x=-40 if F.v!='l' else -22;q.elipse(x,-30,17,24,r='#ffcf3a');q.elipse(x,-30,12,18,cor=K,borda=False);q.elipse(x,-30,9,14,r='#f2b53a',borda=False);q.elipse(x,-30,4,8,cor=K,borda=False)
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab+4;f=w*.84
    P.curva([(-f,b),(-w*.98,-t+36),(-w*.7,-t+2),(0,-t-12),(w*.7,-t+2),(w*.98,-t+36),(f,b),(0,b+4)],r='#f7b52f',luz='bola');P.curva([(-9,b-6),(-10,-t),(0,-t-17),(10,-t),(9,b-6)],r='#ffcf5a',n=6)
    for s in(-1,1):P.traco([(s*w*.45,b-10),(s*w*.52,-t+12)],5,cor='#c47f16',borda=False)
    x={'f':0,'t':6,'l':14,'c':0}[F.v];P.curva([(x-f-10,b+2),(x-f*.6,b-8),(x+f*.6,b-8),(x+f+12,b+2),(x+f*.5,b+9),(x-f*.5,b+9)],r='#e09a1c')
    if F.v!='c':
        x={'f':0,'t':22,'l':50}[F.v];P.ret(x-14,b-36,28,24,r='#3a3f52');P.elipse(x,b-24,10,10,r='#fff6b8',luz='bola');F.fx={'lampada':P.px(x,b-24),'faisca':q.px(F.m0+4,40)}
        # óculos de proteção
        def pr(P,x,y,e,c,l):P.elipse(x,y,17*e,14,r='#8a94a8');P.elipse(x,y,12*e,9,r='#7fe0c8',luz='bola',bcor=(60,70,90));P.pt(x-5*e,y-5,hexa('#ffffff'),2,1)
        oculos(F,pr,'#3a3f52',None,dist=19,y=0)
def vampiro(F):
    """vampiro glamouroso: capa de cetim, gola alta, jabô, broche arco-íris e purpurina"""
    A=['#e8304a','#f28a2c','#ffd23f','#2f9a58','#2f86d8','#8a4fb0']
    O='#ffcf3a';n=tam(F);sapato(F,'#2a2238',sola='#e8304a');capa(F,'#1d1830',comp=116,larg=62)
    if F.v=='c':
        # morcego bordado, costura de ouro e barra de cetim na capa
        T=F.tor;carimbo(T,0,24,['p.......p.......p','pp.....ppp.....pp','ppp.p.ppppp.p.ppp','pppppppyppyppppppp','.pppppppppppppppp','..pppppppppppppp.','..pp.pppppp.ppp..','......pppp.......','.......pp........'],{'p':'#e0246e','y':'#fff0a0'})
        for s in(-1,1):costura(T,[(s*40,-26),(s*56,100)],O,8)
        for i in range(-6,7):T.pt(i*9,100-(i%2)*3,hexa('#e0246e'),2,1);T.pt(i*9,94-(i%2)*3,hexa(O))
    if F.v!='c':
        P2=F.torT;P2.poli([(-42,-50),(42 if F.v!='l' else 14,-50),(50 if F.v!='l' else 10,100),(-54,100)],r='#d6246e',luz='relevo');[P2.traco([(x*.8,-40),(x,94)],4,cor='#8f1248',borda=False) for x in(-36,-18,20,38) if F.v!='l' or x<10]
    F.tecido(F.camisa,'#5a2a96',contraste=1.1,est=lambda u,v:(np.where((u*5+v*11)%23==0,2,0),[((u*5+v*11)%47==0,'#ffb8ec')]));F.tecido(F.calca,'#241f38',est=lambda u,v:(np.where((u*7+v*5)%41==0,2.4,0),));R=F.rp;T=F.tor;u=F.uc if F.v!='c' else 0;e={'l':.5}.get(F.v,1)
    if F.v!='c':
        lapela(F,'#1d1830',ate=30,larg=24,camisa='#3a1866')
        # colete de brocado com botão de rubi, debrum na lapela, corrente e rosa
        for s in(-1,1):costura(R,[(u+s*28*e,-32),(u+s*4*e,26)],O,6)
        for y in(4,18):R.pt(u-2,y,hexa(O),2,2);R.pt(u-2,y,hexa('#ff6a8a'))
        if F.k[0]!='r':
            T.traco([(u+6,24),(u+16*e,33),(u+28*e,28)],4,cor=O,borda=False)
            q=T.em(u-30*e,-24);q.traco([(0,6),(4,15)],4,cor='#2f9a58',borda=False);q.elipse(0,0,9,8,r='#e8304a',luz='bola');q.traco([(-3,1),(0,-4),(4,0),(0,3)],4,cor='#8a1230',borda=False)
        # faixa arco-íris na cintura
        a,b=F.m0-3,F.m1+3;fx=T.com(clip=reduz(nd.binary_dilation((F.op&~F.pele) if F.k!='l6' else F.camisa|F.calca,iterations=2)))
        for i,c in enumerate(A):fx.ret(a,40+i*4,b-a,4.2,cor=c,borda=False)
        for i in range(5):x=a+(b-a)*(i+.6)/5;fx.traco([(x,41),(x-3,63)],4,cor=(255,255,255),borda=False,clip=np.indices((F.ch,F.cw)).sum(0)%2==0) if i%2 else None
        # nó da faixa com as duas pontas caindo
        if F.k[0]!='r' and F.k!='l6':
            for j,(x1,y1) in enumerate(((a+3,96),(a+17,90))):
                for i,c in enumerate(A[::2] if j else A[1::2]):T.traco([(a+8+i*4,62),(x1+i*4-3,y1)],4,cor=c,borda=False)
            T.elipse(a+12,53,9,10,r='#ffd23f',luz='bola')
        fx.traco([(a,39),(b,39)],4,cor=K,borda=False);fx.traco([(a,65),(b,65)],4,cor=K,borda=False)
        q=T.em(u,-46 if n>1 else -37,0,1 if n>1 else .92);LV=[(168,150,210),(218,206,240),(246,241,255),(255,255,255),(255,255,255)]
        # jabô em três camadas de renda
        for y,l_ in((27,17),(15,14),(4,11)):q.poli([(-l_*.6,y-6),(l_*.6,y-6)]+[(l_-2*l_*i/6,y+(14 if i%2 else 10)) for i in range(7)],r=LV,luz='relevo',bcor=(96,78,140));[q.pt(l_*(-.6+i*.6)-1,y+6,hexa('#a894cc')) for i in range(3)]
        q.elipse(0,0,10,9,r=O,luz='bola');coracao(q,0,1,6,r='#e8304a',bcor=(120,16,40))
    # gola alta da capa
    d={'l':.62}.get(F.v,1)
    if F.v=='c':T.curva([(-50,-44),(-58,-84),(-30,-72),(0,-66),(30,-72),(58,-84),(50,-44),(0,-36)],r='#1d1830',n=5);T.curva([(-44,-46),(-49,-70),(-28,-63),(0,-58),(28,-63),(49,-70),(44,-46),(0,-40)],r='#a81a58',n=5,borda=False);T.traco([(-55,-80),(-30,-69),(0,-63),(30,-69),(55,-80)],4,cor=O,borda=False)
    else:
        for s in((-1,1) if F.v!='l' else (-1,)):
            G_=T if F.v!='l' else T;G_.poli([(s*24*d,-46),(s*46*d,-54),(s*76*d,-88),(s*60*d,-46),(s*38*d,-34)],r='#d6246e');G_.traco([(s*46*d,-54),(s*76*d,-88),(s*60*d,-46),(s*38*d,-36)],5,cor='#1d1830',borda=False);G_.traco([(s*43*d,-49),(s*70*d,-80)],4,cor='#ff7ab0',borda=False);G_.traco([(s*32*d,-42),(s*54*d,-49)],4,cor='#8f1248',borda=False);G_.elipse(s*30*d,-40,5,5,r=O,luz='bola')
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab
    # mecha platinada e coroa de morceguinhos
    # tiara fina de ouro com um morcego de rubi no meio
    P.poli([(-w*.74,b-1),(w*.74,b-1),(w*.75,b+4),(-w*.75,b+4)],r='#ffcf3a',luz='cil');[P.pt(w*x_,b+4,hexa(c_),n,n) for x_,c_ in((-.62,'#5ad0ff'),(-.42,'#ff6ac8'),(-.22,'#8affb0'),(.2,'#8affb0'),(.4,'#ff6ac8'),(.6,'#5ad0ff'))]
    if F.v!='c':
        q=P.em({'f':0,'t':F.g['of']*.6,'l':w*.5}[F.v],b-4,0,1.25);q.poli([(0,-3),(-5,-13),(-9,-6),(-21,-13),(-18,2),(-10,-1),(-5,7),(0,3),(5,7),(10,-1),(18,2),(21,-13),(9,-6),(5,-13)],r='#e0246e');q.traco([(-17,-7),(-11,-3)],4,cor='#ff8ab8',borda=False);q.traco([(12,-3),(17,-7)],4,cor='#8f1248',borda=False);q.pt(-5,-3,hexa('#fff0a0'));q.pt(2,-3,hexa('#fff0a0'))
    if F.v!='c':
        o={'f':0,'t':F.g['of'],'l':w*.74}[F.v]
        # presinhas e sombra nos olhos
        for s in(-1,1):
            if F.v=='l' and s>0:continue
            y=33 if F.k[0]=='r' else 25;P.poli([(o+s*7-3,y),(o+s*7+3,y),(o+s*7,y+8)],cor='#ffffff',borda=False);P.traco([(o+s*22-6,-14),(o+s*22+5,-15)],4,cor='#d85ab0',borda=False) if F.v!='l' and s<0 else None
        F.fx={'brilho':[P.px(-w*.7,b-34),T.px(u+30*e,-20),T.px(-46*d,70)],'coracoes':P.px(w*.9,-t+6)}
S={'tv':tv,'dj':dj,'tecnico':tecnico,'vampiro':vampiro}

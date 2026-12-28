from pecas import *
def largo(F,k=.2):
    """peito largo: estica cada linha do tronco a partir do meio, só o tronco"""
    b=F.b;H,W=b.shape[:2];cx=F.tx+F.ox0
    for Y in range(H):
        v=(Y-F.oy0-F.ty)/F.re
        q=1+k*max(0,1-abs(v+12)/62)
        if q<=1.001:continue
        x=np.arange(W);s=np.round(cx+(x-cx)/q).astype(int);ok=(s>=0)&(s<W);l=np.zeros((W,4),np.uint8);l[ok]=b[Y,s[ok]];b[Y]=l
def fumante(F):
    def folhas(u,v): 
        T=['..a......','.aaa...c.','aabaa.cyc','.aaa...c.','..a......','.........','.....a...','.c..aaa..','cyc.aba..','.c...a...'];x=(u+(v//10)*4)%9;y=v%10
        g=np.array([list(t) for t in T])[y,x];return (np.zeros(len(u)),[(g=='a','#a9dd8c'),(g=='b','#6fae5c'),(g=='c','#ffd9e6'),(g=='y','#ffcf3a')])
    F.tecido(F.camisa,'#2e8f86',est=folhas);F.barra(F.camisa,'#1f6a66')
    lapela(F,'#48b3a4',camisa='#f4efe2',ate=-22,larg=26);
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];x=6 if F.v in'tl' else 0
    # chapéu de pescador de crochê
    P.curva([(x-w-12,-ab+12),(x-w*.8,-ab-10),(x+w*.8,-ab-10),(x+w+14,-ab+10),(x+w*.5,-ab+17),(x-w*.5,-ab+17)],r='#3f8f63',textura=lambda X,Y:((X+Y)%3==0)*-.9)
    P.curva([(x-w*.86,-ab-4),(x-w*.8,-t-8),(x-w*.4,-t-19),(x+w*.4,-t-19),(x+w*.8,-t-8),(x+w*.86,-ab-4),(x,-ab+3)],r='#4fa873',luz='bola',textura=lambda X,Y:(X%3==Y%2)*-.8)
    P.poli([(x-w*.88,-ab-13),(x+w*.88,-ab-13),(x+w*.88,-ab-2),(x,-ab+4),(x-w*.88,-ab-2)],r='#8a55c4',luz='cil')
    for i in range(-3,4):P.pt(x+i*13,-ab-8,hexa('#ffe27a'),1,1)
    if F.v!='c':
        q=P.em(x+(18 if F.v!='l' else 30),-t-1);q.poli([(0,9),(-10,3),(-9,-5),(-4,-3),(0,-12),(4,-3),(9,-5),(10,3)],r='#9be07a')
        # mangueira do narguilé dando a volta no pescoço
    R=F.tor
    R.traco([(-40,-54),(-22,-38),(F.uc,-32),(28,-40),(44,-54)] if F.v!='c' else [(-42,-54),(0,-44),(42,-54)],9,True,r='#8c3fa8',textura=lambda X,Y:((X+Y)%3==0)*1.6)
    if F.v!='c':
        x=F.uc+6;R.traco([(x+14,-37),(x+20,-12),(x+16,10)],8,True,r='#8c3fa8',textura=lambda X,Y:((X+Y)%3==0)*1.6);R.poli([(x+11,8),(x+22,8),(x+20,26),(x+13,26)],r='#ffcf3a',luz='cil')
        F.fx={'fumaca':R.px(x+16,28)}
def bombado(F):
    F.tecido(F.calca,'#3b3f52');F.barra(F.camisa,'#f4efe2')
    faixa=lambda u,v:(np.zeros(len(u)),[((np.abs(u)>15)&(np.abs(u)<18),'#ffffff')])
    F.tecido(F.camisa,'#d3323a',est=faixa,contraste=1.3)
    # regata: ombro de fora
    if F.k[0]=='r':
        om=F.camisa&(np.abs(F.u)>48)&(np.abs(F.u)<60);F.b[...,:3][om]=np.array(rampa('#f7f4ea'),np.uint8)[3]
    elif F.v!='l':
        om=F.camisa&(np.abs(F.u)>34)&(F.vv<-22);R=np.array(rampa('#f0a883'),np.uint8);l=F.L[om]
        if om.any():
            q=np.clip(np.round(2.3+(l-np.median(l))/max(.02,l.std())*.8),0,4).astype(int);F.b[...,:3][om]=R[q]
    else:
        om=F.camisa&(F.vv<-20)&(F.u<14)&(F.u>-20);F.b[...,:3][om]=np.array(rampa('#f0a883'),np.uint8)[2]
    P=F.rp
    if F.v!='c':
        u=F.uc;P.ret(u-14,-14,28,5,r='#f7f4ea');[P.ret(u+s*17-4,-21,8,18,r='#2b2f3e') for s in(-1,1)]
        P.traco([(u-20,-34),(u-4,-28),(u-2,-20)],4,cor=rampa('#d3323a')[0],borda=False);P.traco([(u+22,-34),(u+6,-28)],4,cor=rampa('#d3323a')[0],borda=False)
    if F.k[0]!='r':largo(F,.16)
    cinto(F,'#6b4426',y=44,h=15)
    Q,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo']
    Q.poli([(-w-3,-ab-8),(w+3,-ab-8),(w+3,-ab+6),(-w-3,-ab+6)],r='#d3323a',luz='cil',textura=lambda X,Y:(X%2)*-.5);Q.traco([(-w-2,-ab-1),(w+2,-ab-1)],4,cor='#f7f4ea',borda=False)
    if F.v=='c' or F.v in 'tl':
        x=-w-2 if F.v!='c' else 0;Q.poli([(x,-ab-3),(x-14,-ab+12),(x-8,-ab+16),(x,-ab+5)],r='#d3323a');Q.poli([(x,-ab-3),(x-18,-ab+1),(x-16,-ab+7),(x,-ab+4)],r='#d3323a')
    F.fx={'suor':Q.px(w*.7,-ab+4)}
def metal(P,*a,**k): return P
def cavaleiro(F):
    capa(F,'#a3283a',comp=118)
    F.tecido(F.camisa,'#77839a',est=lambda u,v:(np.where((u+v)%2==0,.8,-.7),));F.tecido(F.calca,'#5b6478',est=lambda u,v:(np.where(v%4==0,-1.2,.2),))
    R=F.tor
    if F.v!='c':
        u=F.uc;e=.7 if F.v=='l' else 1;P=F.rp
        P.curva([(u-34*e,-44),(u+32*e,-44),(u+36*e,6),(u+26*e,36),(u-28*e,36),(u-38*e,6)],r='#b9c4d6',luz='bola',n=5)
        P.curva([(u-25*e,-34),(u+24*e,-34),(u+27*e,4),(u+19*e,27),(u-20*e,27),(u-28*e,4)],r='#d5ddea',luz='relevo',n=5)
        for x,y in((-30,-37),(28,-37),(-26,30),(24,30)):P.pt(u+x*e,y,hexa('#5a6578'),2,2);P.pt(u+x*e,y,hexa('#ffffff'))
        # colher de pau de brasão
        P.elipse(u,-15,8,10,r='#c98a4a');P.traco([(u,-6),(u,18)],5,r='#c98a4a')
    # ombreiras de tampa de panela
    for s in((-1,1) if F.v!='l' else (-.1,)):
        x=s*(56 if F.v!='l' else 50);q=R.em(x,-44);q.elipse(0,0,19,15,r='#c3cddd',luz='bola');q.elipse(0,-2,9,7,r='#e3eaf4',luz='bola',bcor=(108,120,144));q.ret(-3,-14,6,7,r='#3a2a22')
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo']
    # panela com alça
    if F.v=='c':P.traco([(0,-t+16),(0,-t+30)],12,r='#3a2a22',luz='liso')
    lado=-1 if F.v in'tl' else 1
    if F.v!='c':P.poli([(lado*w,-ab-26),(lado*(w+40),-ab-34),(lado*(w+42),-ab-25),(lado*w,-ab-14)],r='#4a3529');P.elipse(lado*(w+34),-ab-29,3,3,cor='#c3cddd',borda=False)
    P.poli([(-w-1,-ab+2),(-w+3,-t-18),(-w+12,-t-26),(w-12,-t-26),(w-3,-t-18),(w+1,-ab+2)],r='#b4bfd2',luz='cil')
    P.poli([(-w-5,-ab-4),(w+5,-ab-4),(w+5,-ab+7),(-w-5,-ab+7)],r='#dbe3ee',luz='cil')
    for i in range(-3,4):P.pt(i*15,-ab+1,hexa('#5a6578'),1,1)
    P.traco([(-w+16,-t-14),(-w+14,-ab-14)],7,cor='#eef3fa',borda=False);P.traco([(w-13,-t-10),(w-11,-ab-10)],4,cor='#6f7c94',borda=False)
    if F.v!='c':  # escorredor de viseira levantada
        x=6 if F.v!='f' else 0;P.poli([(x-w*.62,-ab-8),(x+w*.78,-ab-8),(x+w*.7,-ab-25),(x-w*.52,-ab-25)],r='#97a3b8')
        for i in range(6):
            for j in range(2):P.pt(x-w*.46+i*w*.21,-ab-20+j*8,K)
    # penacho de espanador
    P.curva([(-4,-t-24),(-13,-t-42),(-4,-t-56),(10,-t-50),(14,-t-38),(6,-t-24)],r='#d8323f',textura=ruido(5,1.4))
    F.fx={'reflexo':[P.px(-w,-t-10),P.px(w,-t-10),P.px(w,-ab),P.px(-w,-ab)],'reflexo2':R.px(F.uc,-10)}
def gala(F):
    def paete(u,v): 
        q=np.sin(u*12.9+v*78.2)*43758.5;q=q-np.floor(q);return (np.where((u+v)%2==0,.9,-.6)+(q>.86)*2.0,)
    F.tecido(F.camisa,'#e0a326',est=paete);F.tecido(F.calca,'#23202e',est=lambda u,v:(np.zeros(len(u)),))
    lapela(F,'#231c2c',camisa='#fbf7ee',ate=26,larg=28)
    if F.v!='c':
        u=F.uc;P=F.rp;[P.pt(u,y,hexa('#231c2c'),1,1) for y in(-22,-8,6)]
        q=F.tor.em(u,-46);q.poli([(0,0),(-19,-10),(-17,10)],r='#d23a6c');q.poli([(0,0),(17,-10),(15,10)],r='#d23a6c');q.ret(-4,-5,8,10,r='#f0628e')
        coracao(P,u-30,-16,7,r='#ff5a7a') if F.v!='l' else 0;P.poli([(u-36,-22),(u-24,-22),(u-30,-10)],r='#fbf7ee',borda=False) if F.v!='l' else 0
        botoes(F,'#ffcf3a',(36,48))
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo']
    # topete
    x=0 if F.v=='f' else 8
    if F.v!='c':P.curva([(x-w*.7,-ab-12),(x-w*.75,-t-2),(x-w*.2,-t-20),(x+w*.5,-t-24),(x+w*.95,-t-8),(x+w*.8,-ab-10),(x+w*.3,-ab-16)],r='#5a3826',textura=lambda X,Y:((X+Y//2)%5==0)*-1.2+((X+Y//2)%5==2)*.9)
    else:P.curva([(-w*.8,-ab-12),(-w*.75,-t-2),(0,-t-16),(w*.75,-t-2),(w*.8,-ab-12)],r='#5a3826',textura=lambda X,Y:((X+Y//3)%5==0)*-1.2)
    def est(P,x,y,e,cor,lente):
        estrela(P,x,y,25*e,.52,r=cor);estrela(P,x,y+1,15*e,.55,r=lente,borda=False);P.pt(x-6*e,y-5*e,hexa('#ffffff'),2,1)
    oculos(F,est,'#ffcf3a','#c2307a',dist=23,y=1)
    F.fx={'brilho':[F.tor.px(-26,-30),F.tor.px(20,20),F.tor.px(34,-20),P.px(-w*.5,-t),P.px(w*.8,-8)]}
def bochecha(F):
    """menino mimado da vila: roupa de marinheiro, bermuda, bonezinho colorido e bochecha de balão"""
    A='#2b3f9a';n=tam(F);sapato(F,'#2b3f9a',sola='#fbf7ec');F.tecido(F.camisa,A,est=lambda u,v:(np.where((u+v)%9==0,.5,0),));F.barra(F.camisa,'#fbf7ec',larg=6)
    F.tecido(F.calca,'#f2b53a',est=lambda u,v:(np.zeros(len(u)),[((v>23)&(v%4<2),'#d8323f'),((v>23)&(v%4>=2),'#fbf7ec'),((v>20)&(v<=23),'#c98a1e')]));R=F.rp;u=F.uc if F.v!='c' else 0;e={'l':.55}.get(F.v,1);T=F.tor
    if F.v=='c':
        R.poli([(-44,-60),(44,-60),(42,-14),(-42,-14)],r='#fbf7ec',luz='liso');R.traco([(-37,-24),(37,-24)],4,cor=A,borda=False);R.traco([(-37,-32),(37,-32)],4,cor=A,borda=False);R.traco([(-37,-54),(-37,-24)],4,cor=A,borda=False);R.traco([(37,-54),(37,-24)],4,cor=A,borda=False);carimbo(R,0,-43,['..r..','.r.r.','..r..','r.r.r','.rrr.'],{'r':'#d8323f'});R.traco([(0,-8),(0,54)],4,cor='#1a2766',borda=False);costura(R,[(4,-8),(4,54)],'#8fa4f0',8);R.ret(-13,36,26,7,r=A);R.pt(-10,37,hexa('#ffcf3a'),2,1);R.pt(6,37,hexa('#ffcf3a'),2,1)
    else:
        for s,k in((-1,e),(1,e*(.8 if F.v=='t' else 1))):
            R.poli([(u+s*4,-64),(u+s*46*k,-64),(u+s*48*k,-34),(u+s*1,4)],r='#fbf7ec',luz='liso');R.traco([(u+s*41*k,-58),(u+s*41*k,-37),(u+s*4,-7)],4,cor=A,borda=False)
        q=T.em(u,4);q.curva([(0,0),(-20,-12),(-24,2),(-18,12)],r='#d8323f',n=4);q.curva([(0,0),(20,-12),(24,2),(18,12)],r='#d8323f',n=4);q.poli([(-5,2),(5,2),(12,30),(5,26),(0,20),(-4,27),(-11,31)],r='#b8202e');[q.pt(x,y,hexa('#ffd9d0')) for x,y in((-18,-4),(-13,3),(14,-5),(18,4),(-6,20),(6,19))];q.traco([(-7,-2),(-15,1)],4,cor='#8a1626',borda=False);q.traco([(7,-2),(15,1)],4,cor='#8a1626',borda=False);q.elipse(0,1,7,7,r='#ff6a70',luz='bola')
        R.traco([(u,34),(u,62)],4,cor='#1a2766',borda=False)
        for y in(36,50):R.pt(u-2,y,hexa('#ffcf3a'),2,2);R.pt(u-2,y,hexa('#fff6c8'))
        # âncora bordada no peito e pirulito no bolso
        carimbo(R,u-32*e,8,['..y..','.y.y.','..y..','yyyyy','..y..','y.y.y','.yyy.'],{'y':'#ffd45a'})
        x=u+33*e*(.86 if F.v=='t' else 1);R.poli([(x-11,20),(x+11,20),(x+10,40),(x,44),(x-10,40)],r=A);costura(R,[(x-8,25),(x+8,25)],'#8fa4f0',5)
        R.traco([(x,18),(x+2,4)],4,cor='#fbf7ec',borda=False);z=R.em(x+2,-4);z.elipse(0,0,11,11,r='#ff7ab0',luz='bola');z.traco([(-5,2),(-3,-5),(4,-5),(5,3),(-1,4),(0,-1)],4,cor='#fff0f6',borda=False)
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-2
    # bochechas de balão, por cima da barba
    if F.v in'ftl':
        o=F.g['of'];L={'f':((-31,14),(31,14)),'t':((o-26,14),(o+27,13)),'l':((w*.42,15),)}[F.v]
        for i,(x,r) in enumerate(L):
            P.elipse(x,25,r,r-1,r=[tuple(c) for c in((178,92,66),(222,136,98),(243,172,126),(252,196,152),(255,220,184))],luz='bola',bcor=(122,58,44));P.elipse(x,27,r*.62,r*.5,cor='#ee7f76',borda=False);P.elipse(x+1,28,r*.34,r*.26,cor='#e25a5c',borda=False);P.pt(x-r*.55,18,hexa('#fff4e4'),n,n)
    # bonezinho de gomos com hélice
    cs=['#d8323f','#f2b53a','#2f9a58','#2f86d8','#8a4fb0'];h=[(-w,b+5),(-w*.95,-t+2),(-w*.55,-t-18),(0,-t-25),(w*.55,-t-18),(w*.95,-t+2),(w,b+5)];m=P.curva(h+[(0,b+9)],r=cs[1],luz='bola',n=6)
    for i in range(5):
        x0,x1=-w*1.05+i*w*.42,-w*1.05+(i+1)*w*.42;P.poli([(x0,b+12),(x1,b+12),(x1*.25,-t-28),(x0*.25,-t-28)],r=cs[i],luz='bola',borda=False,clip=m);P.traco([(x1,b+10),(x1*.25,-t-26)],4,cor=rampa(cs[i])[0],borda=False,clip=m) if i<4 else None
    if F.v=='c':P.curva([(-w*.3,b+8),(-w*.2,b-3),(w*.2,b-3),(w*.3,b+8)],r='#5a3220',n=4);P.traco([(-w*.3,b+6),(w*.3,b+6)],4,cor='#ffcf3a',borda=False)
    costura(P,[(-w*.9,b),(w*.9,b)],'#fff0b8',8)
    if F.v=='f':P.curva([(-w*.8,b+3),(-w*.4,b-2),(w*.4,b-2),(w*.8,b+3),(w*.55,b+13),(-w*.55,b+13)],r='#d8323f',n=5)
    if F.v=='t':P.curva([(-w*.2,b+2),(w*.6,b-3),(w*1.4,b+4),(w*1.32,b+11),(w*.3,b+11)],r='#d8323f',n=5)
    if F.v=='l':P.curva([(w*.3,b),(w*.9,b-2),(w*1.6,b+5),(w*1.5,b+11),(w*.4,b+9)],r='#d8323f',n=5)
    x=(0,-1) if F.v=='f' else (w*.6,b) if F.v=='t' else (w*.9,b);x0={'f':-w*.5,'t':w*.1,'l':w*.5}.get(F.v)
    if F.v!='c':costura(P,[(x0,b+7),(x0+w*(1 if F.v!='l' else .9),b+7)],'#ffb0a8',7);carimbo(P,{'f':0,'t':10,'l':w*.35}[F.v],b-16,['..w..','wwwww','.www.','.w.w.'],{'w':'#fff6c8'},1)
    P.ret(-2,-t-36,5,11,r='#8a94a8',luz='liso');P.curva([(0,-t-38),(-20,-t-46),(-27,-t-39),(-18,-t-33)],r='#f2b53a',n=4);P.curva([(0,-t-38),(20,-t-44),(27,-t-36),(18,-t-31)],r='#2f86d8',n=4);P.elipse(0,-t-38,5,5,r='#d8323f')
    F.fx={'suor':P.px(w*.9,-18)}
S={'fumante':fumante,'bombado':bombado,'cavaleiro':cavaleiro,'gala':gala,'bochecha':bochecha}

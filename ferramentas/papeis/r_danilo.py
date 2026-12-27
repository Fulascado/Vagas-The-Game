from pecas import *
def mestre(F):
    F.tecido(F.camisa,'#f0e9da',est=lambda u,v:(np.zeros(len(u)),[((u%5==0)|(v%5==0),'#d8a39a')]));F.tecido(F.calca,'#7a4f2b');R=F.rp;e={'l':.5}.get(F.v,1);u=F.uc if F.v!='c' else 0
    # suspensório de couro bordado
    c='#3d7a44'
    for s in(-1,1):R.traco([(u+s*28*e,-62),(u+s*24*e,62)],10,r=c,luz='cil');[R.pt(u+s*26*e-1,y,hexa('#ffe27a')) for y in range(-48,60,12)]
    if F.v!='c':
        R.poli([(u-26*e,-14),(u+26*e,-14),(u+26*e,2),(u-26*e,2)],r=c);coracao(R,u,-6,6,r='#ffffff');R.pt(u-16*e,-7,hexa('#ff8a80'));R.pt(u+14*e,-7,hexa('#ff8a80'));cinto(F,'#4a2f1a','#e0b04a',y=56,h=9)
        if F.v!='l':
            q=F.tor.em(u-34,60,-8);q.poli([(-9,-2),(9,-2),(8,20),(-8,20)],r='#f2b53a',luz='cil');q.curva([(-11,0),(-8,-9),(0,-7),(8,-10),(11,0)],r='#fffaf0',n=4);q.traco([(9,4),(16,6),(15,14),(8,16)],4,cor='#c9d6e6',borda=False)
        F.fx={'bolhas':F.tor.px(u-34,50)}
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-10;x=4 if F.v in'tl' else 0
    P.curva([(x-w-14,b+8),(x-w*.6,b-7),(x+w*.6,b-7),(x+w+16,b+4),(x+w*.5,b+15),(x-w*.5,b+15)],r='#2f6b3c');P.curva([(-w*.84,b),(-w*.72,-t-6),(-w*.2,-t-27),(w*.25,-t-19),(w*.74,-t-9),(w*.86,b),(0,b+7)],r='#3f8a4e',luz='bola',textura=ruido(3,.5))
    P.poli([(-w*.86,b-12),(w*.86,b-12),(w*.87,b-1),(0,b+7),(-w*.86,b-1)],r='#e0b04a',luz='cil');P.poli([(-w*.86,b-9),(w*.86,b-9),(w*.86,b-5),(-w*.86,b-5)],cor='#8d1828',borda=False)
    q=P.em(-w*.55,b-10,-16);q.curva([(0,4),(-13,-14),(-14,-40),(-2,-62),(8,-38),(7,-12)],r='#f7f4ea',n=6,textura=lambda X,Y:((X+Y*2)%5==0)*-1.5);q.poli([(-14,-40),(-2,-62),(8,-38),(-2,-46)],r='#d6323c',borda=False);q.traco([(1,4),(-3,-54)],4,cor='#a8a090',borda=False)
    if F.v!='c':
        x={'f':0,'t':18,'l':34}[F.v];P.curva([(x,16),(x-9,12),(x-24,17),(x-32,8),(x-28,22),(x-8,25),(x+(6 if F.v!='l' else 3),25),(x+(22 if F.v!='l' else 12),22),(x+(29 if F.v!='l' else 17),8),(x+(20 if F.v!='l' else 11),17),(x+7,12)],r='#4a3122',n=5)
def viking(F):
    capa(F,'#6b4a2c',comp=100);F.tecido(F.camisa,'#8a5a34',est=lambda u,v:(np.where((u+v)%6==0,-1,0)+np.where((u-v)%6==0,-1,0),));F.tecido(F.calca,'#5a4636');R=F.rp;u=F.uc if F.v!='c' else 0
    R.traco([(u-44,-46),(u+30,56)],10,r='#4a2f1a',luz='cil');R.traco([(u+44,-46),(u-30,56)],10,r='#4a2f1a',luz='cil')
    for k in(.2,.38,.62,.8):R.pt(u-44+74*k,-46+102*k,hexa('#e6d6a8'));R.pt(u+44-74*k,-46+102*k,hexa('#e6d6a8'))
    if F.v!='c':q=F.tor;q.elipse(u,4,14,14,r='#c0913c',luz='bola');q.elipse(u,4,8,8,r='#e8c468',luz='bola',bcor=(120,80,30));cinto(F,'#3a2516','#c3cddd',y=52,h=11)
    gola_pelo(F,'#9c8a78',larg=52,y=-50,alt=12)
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-4;w=w*.93
    P.curva([(-w,b),(-w*.95,-t+2),(-w*.5,-t-20),(0,-t-27),(w*.5,-t-20),(w*.95,-t+2),(w,b)],r='#97a5ba',luz='bola',n=6);P.poli([(-5,-t-26),(5,-t-26),(6,b),(-6,b)],r='#c08a3a',luz='cil');P.poli([(-w-4,b-7),(w+4,b-7),(w+4,b+7),(-w-4,b+7)],r='#c08a3a',luz='cil')
    for i in range(-3,4):P.pt(i*w*.3-2,b-1,hexa('#fff0b8'),1,1)
    if F.v!='c' and F.v!='l':x=F.g['of']*.5 if F.v=='t' else 0;P.poli([(x-5,b+6),(x+6,b+6),(x+4,b+22),(x-3,b+22)],r='#c08a3a')
    # canecas no lugar dos chifres, com canudo até a boca
    for s in((-1,1) if F.v!='l' else (-.25,)):
        x=s*(w+13);q=P.em(x,b-26);
        q.traco([(s*11,-6),(s*21,-4),(s*20,9),(s*10,10)],5,cor='#c9d6e6')
        q.poli([(-11,-14),(11,-14),(10,17),(-10,17)],r='#f2b53a',luz='cil');q.poli([(-10,11),(10,11),(10,17),(-10,17)],r='#dfe9f4',borda=False);q.traco([(-5,-6),(-5,8)],4,cor='#fff0b8',borda=False);q.curva([(-14,-12),(-13,-22),(-4,-21),(2,-27),(9,-21),(14,-20),(13,-11),(6,-13),(-3,-10)],r='#fffaf0',n=4)
    if F.v in'ft':
        o=0 if F.v=='f' else F.g['of']
        for s in(-1,1):P.traco([(s*(w+6),b-14),(s*(w+3)+ (o*.2),2),(o+s*12,24)],4,True,cor='#ff6a6a' if s<0 else '#6ad0ff',borda=False)
    F.fx={'espuma':[P.px(-(w+13),b-50),P.px(w+13,b-50)] if F.v!='l' else [P.px(-w*.25-3,b-50)]}
def fugitivo(F):
    def listra(u,v): return (np.zeros(len(u)),[((np.abs(v+4)<1)|(np.abs(v+8)<1),'#ffffff')])
    F.tecido(F.camisa,'#2f86d8',est=listra);F.barra(F.camisa,'#ff8a3a');F.tecido(F.calca,'#1f3a66',est=lambda u,v:(np.zeros(len(u)),[(np.abs(np.abs(u)-7)<1,'#ffffff')]));R=F.rp
    if F.v!='c':
        u=F.uc;R.ret(u-20,-10,40,32,r='#fbf7ec',luz='liso');N=['101.111','101.1.1','111.111','..1.1.1','..1.111']
        for j,l in enumerate(N):
            for i,ch in enumerate(l):
                if ch=='1':R.pt(u-13+i*4,-3+j*4,hexa('#d6323c'))
        for s in(-17,16):R.pt(u+s,-8,hexa('#8a94a8'))
    # apito e rabo de caramelo preso na cintura
    T=F.torT if F.v!='c' else F.tor;k=-1;T.curva([(k*24,48),(k*46,40),(k*62,18),(k*58,2),(k*50,14),(k*40,28),(k*22,34)],r='#d89a52',textura=ruido(3,.8))
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-8
    # orelhas de vira-lata: uma em pé, outra caída
    P.curva([(-w*.8,-t+10),(-w*.92,-t-20),(-w*.62,-t-38),(-w*.34,-t-16),(-w*.26,-t+4)],r='#c98a4a',n=6);P.curva([(-w*.7,-t+4),(-w*.74,-t-16),(-w*.6,-t-26),(-w*.44,-t-10),(-w*.4,-t+2)],r='#f0b8a0',n=5,borda=False)
    P.curva([(w*.26,-t+4),(w*.4,-t-22),(w*.72,-t-26),(w*1.06,-t-6),(w*1.12,-t+18),(w*.92,-t+12),(w*.76,-t-4),(w*.7,-t+8)],r='#b87a3e',n=6)
    P.poli([(-w-1,b-7),(w+1,b-7),(w+1,b+7),(-w-1,b+7)],r='#2f86d8',luz='cil',textura=lambda X,Y:(X%2)*-.5);P.traco([(-w,b),(w,b)],4,cor='#ffffff',borda=False)
    if F.v!='c':
        x={'f':0,'t':F.g['of']*.7,'l':w*.5}[F.v];P.elipse(x,b,9,8,r='#c98a4a');P.pt(x-2,b,K);[P.pt(x-7+i*5,b-6,K) for i in range(3)]
    F.fx={'poeira':F.tor.px(-30,140),'suor':P.px(w*.8,-10)}
S={'mestre':mestre,'viking':viking,'fugitivo':fugitivo}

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
S={'gala':gala,'laminas':laminas,'terapeuta':terapeuta}

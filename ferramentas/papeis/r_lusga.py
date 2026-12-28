from pecas import *
def sofrencia(F):
    F.tecido(F.camisa,'#27408f',est=lambda u,v:(np.zeros(len(u)),[(((u*7+v*5)%37==0),'#dff0ff')]));F.tecido(F.calca,'#37507f');R=F.rp
    # franjas da jaqueta e strass
    if F.v!='c':
        u=F.uc
        for s in((-1,1) if F.v!='l' else (-1,)):
            R.poli([(u+s*16,-58),(u+s*52,-58),(u+s*50,-14),(u+s*30,-8)],r='#e9dcc0',borda=True)
            for i in range(6):x=u+s*(24+i*5);R.traco([(x,-14+abs(i-1)*1),(x-s*1,0+(i%2)*5)],4,cor='#e9dcc0' if i%2 else '#b7a27c',borda=False)
            R.pt(u+s*34,-38,hexa('#ff5a7a'),2,2);R.pt(u+s*42,-28,hexa('#8fe0ff'))
        q=F.tor.em(u,-8 if F.v!='l' else -14);coracao(q,0,0,12,r='#e8304a');q.traco([(0,-9),(-4,-3),(3,2),(-1,9)],4,cor=K,borda=False)
        cinto(F,'#5a3420','#ffcf3a',y=54,h=11)
        F.fx={'coracao':q.px(8,-14),'brilho':[q.px(-26,-22),q.px(24,-30),F.cab.px(-20,-F.g['topo'])]}
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-14
    # chapéu de cowboy: aba virada
    P.curva([(-w-34,b-12),(-w-16,b+6),(-w*.4,b+17),(w*.4,b+17),(w+16,b+6),(w+34,b-12),(w+20,b-6),(w*.6,b-1),(-w*.6,b-1),(-w-20,b-6)],r='#8a5530',luz='relevo')
    P.curva([(-w*.8,b+4),(-w*.74,-t-6),(-w*.42,-t-27),(0,-t-16),(w*.42,-t-27),(w*.74,-t-6),(w*.8,b+4),(0,b+10)],r='#a5683c',luz='bola',textura=ruido(3,.45));P.traco([(0,-t-14),(2,-t+4),(-2,-t+14)],4,cor='#6b3f20',borda=False)
    P.poli([(-w*.8,b-9),(w*.8,b-9),(w*.81,b+3),(0,b+10),(-w*.81,b+3)],r='#2a1c1a',luz='cil')
    for i in range(-3,4):P.pt(i*w*.2-2,b-2+(3-abs(i))*1.2,hexa('#e8f2ff') if i%2 else hexa('#ffcf3a'),1,1)
    if F.v!='c':estrela(P,0 if F.v=='f' else 14,b-4,11,r='#ffcf3a')
def roqueiro(F):
    F.tecido(F.camisa,'#33303c',contraste=1.3);F.tecido(F.calca,'#2b2b38',est=lambda u,v:(np.where((u*3+v*7)%31==0,2,0),));R=F.rp
    u=F.uc if F.v!='c' else 0
    # rebites no ombro, bottons e remendo
    for s in(-1,1):
        for i in range(4):R.pt(u+s*(30+i*6),-50+i*3,hexa('#e6edf7'),1,1);R.pt(u+s*(28+i*6),-42+i*3,hexa('#9aa8bd'),1,1)
    if F.v=='c':
        q=F.tor;P2=R;P2.curva([(-26,-26),(0,-34),(26,-26),(24,2),(0,18),(-24,2)],r='#d9306e',luz='liso',n=4);P2.curva([(-13,-14),(0,-20),(13,-14),(11,-2),(5,6),(-5,6),(-11,-2)],r='#f4efe2',n=5);[P2.ret(s*6-3,-10,6,6,cor=K,borda=False) for s in(-1,1)]
    else:
        lapela(F,'#4a4656',ate=8,larg=28)
        if F.v!='l':
            R.elipse(u-30,-14,6,6,r='#d9306e');R.elipse(u-28,2,5,5,r='#ffcf3a');R.elipse(u+30,-10,6,6,r='#4ff0ff');R.pt(u+28,-12,K,1,2)
        cinto(F,'#1c1a22','#c3cddd',y=54,h=9);q=F.tor;q.traco([(F.m0+6,60),(F.m0+14,78),(F.m0+30,64)],4,True,cor='#c3cddd',borda=True)
        F.fx={'raio':[q.px(-50,-10),q.px(56,-20)],'nota':q.px(40,-50)}
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo']
    # moicano: cinco pontas com degradê
    if F.v in'fc':
        y0=-t+34;ps=[(-15,y0)]+[(-17,-t+2),(-23,-t-20),(-13,-t-14),(-14,-t-44),(-5,-t-32),(0,-t-62),(6,-t-32),(15,-t-44),(14,-t-14),(24,-t-20),(17,-t+2)]+[(15,y0)]
        P.poli(ps,r='#e8308f',luz='cil');m=P.poli(ps,r='#e8308f',so=True)
        for a,b in(((-14,-t-14),(-14,-t-44)),((0,-t-30),(0,-t-62)),((15,-t-14),(15,-t-44))):P.poli([(a[0]-10,(a[1]+b[1])/2),(b[0],b[1]-4),(a[0]+10,(a[1]+b[1])/2)],cor='#ffd23f',borda=False,clip=m)
        for x in(-8,0,8):P.traco([(x,y0-4),(x*1.2,-t-10)],4,cor='#a3155f' if x else '#ff9ccf',borda=False,clip=m)
    else:
        cx,cy=-4,-t+58;fo=[];de=[];N=8
        for i in range(N+1):
            a=math.radians(196+i*(108/N));al=(30,44,54,60,60,54,44,32,18)[i]
            fo.append((cx+(54+al*.42)*math.cos(a-.09),cy+(54+al*.42)*math.sin(a-.09)));fo.append((cx+(54+al)*math.cos(a-.03),cy+(54+al)*math.sin(a-.03)))
        for i in range(N,-1,-1):
            a=math.radians(196+i*(108/N));de.append((cx+46*math.cos(a),cy+46*math.sin(a)))
        P.poli(fo+de,r='#e8308f',luz='relevo');m=P.poli(fo+de,r='#e8308f',so=True)
        for i in range(N+1):
            a=math.radians(196+i*(108/N));al=(30,44,54,60,60,54,44,32,18)[i];d=lambda R,b:(cx+R*math.cos(a+b),cy+R*math.sin(a+b))
            P.poli([d(54+al*.6,-.1),d(56+al,-.03),d(54+al*.6,.06)],cor='#ffd23f',borda=False,clip=m);P.traco([d(50,-.05),d(54+al*.5,-.05)],4,cor='#ff9ccf' if i%2 else '#a3155f',borda=False,clip=m)
    # raio pintado no olho
    if F.v in'tf':
        x=F.g['of']+20 if F.v=='t' else 22;P.poli([(x-2,-26),(x+10,-26),(x+4,-8),(x+12,-8),(x-4,20),(x-1,2),(x-9,2)],r='#4ff0ff')
def artista(F):
    def rem(u,v):
        g=((u+40)//7+(v+40)//7)%5;costura=(((u+40)%7==0)|((v+40)%7==0));return (np.where(costura,-1.2,0),[(g==1,'#d9822e'),(g==2,'#8a4fb0'),(g==3,'#d8b23a'),(g==4,'#3f7fc0')])
    F.tecido(F.camisa,'#2f8f86',est=rem);F.tecido(F.calca,'#4a3a52');lapela(F,'#241c30',camisa='#fbf3e4',ate=10,larg=26);R=F.rp
    if F.v!='c':
        u=F.uc;q=F.tor.em(u,-42);q.poli([(0,0),(-20,-11),(-18,11)],r='#d8323f');q.poli([(0,0),(18,-11),(16,11)],r='#d8323f');q.elipse(0,0,5,5,r='#ffcf3a');botoes(F,'#ffcf3a',(26,40))
        F.fx={'moeda':F.tor.px(50,-6),'brilho':[F.cab.px(16,-F.g['topo']-20)]}
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-14
    P.curva([(-w-14,b+9),(-w*.6,b-5),(w*.6,b-5),(w+14,b+9),(w*.5,b+16),(-w*.5,b+16)],r='#1f4d50')
    P.poli([(-w*.74,b+4),(-w*.72,-t-10),(-w*.86,-t-44),(w*.86,-t-44),(w*.72,-t-10),(w*.74,b+4),(0,b+10)],r='#2f7376',luz='cil');P.curva([(-w*.86,-t-44),(0,-t-50),(w*.86,-t-44),(0,-t-38)],r='#3f9294',n=6)
    P.poli([(-w*.74,b-15),(w*.74,b-15),(w*.75,b+2),(0,b+9),(-w*.75,b+2)],r='#d8434f',luz='cil')
    # remendo, carta e moeda no chapéu
    if F.v!='c':
        P.ret(-w*.56,-t-32,20,18,r='#d9a23a',luz='liso');[P.pt(-w*.56-4,-t-30+i*8,hexa('#fff0b8')) for i in range(3)]
        q=P.em(w*.52,b-22,16);q.ret(-11,-19,23,31,r='#fbf7ec',luz='liso');coracao(q,1,-3,7,cor='#d6323c',borda=False);q.pt(-8,-16,hexa('#d6323c'))
        P.elipse(-2,b-5,10,10,r='#ffcf3a',luz='bola');P.traco([(-2,b-10),(-2,b+1)],4,cor='#8a5a10',borda=False)
    if F.v in'tf':
        x=F.g['of'] if F.v=='t' else 0;P.curva([(x,17),(x-12,15),(x-26,18),(x-34,6),(x-30,22),(x-10,24),(x+6,24),(x+24,22),(x+30,6),(x+22,18),(x+8,15)],r='#2f2018',n=5)
def palhaco(F):
    """palhaço triste: peruca de cachos, gola de babado, bolinhas e uma lágrima pintada"""
    def bola(u,v): 
        x=(u+60)%9-4;y=(v+60+((u+60)//9%2)*4)%9-4;d=x*x+y*y<=5;lado=u<0 if F.v!='l' else u<-99
        return (np.zeros(len(u)),[(lado,'#6a3fb0'),(d&lado,'#ffcf3a'),(d&~lado,'#e8304a')])
    n=tam(F);sp=sapato(F,'#e8304a',sola='#fbf7ec')
    F.tecido(F.camisa,'#ffcf3a',est=bola)
    rem=lambda u,v:((u>-10)&(u<-3)&(v>24)&(v<31)) if F.v!='l' else ((u>-4)&(u<3)&(v>24)&(v<31))
    F.tecido(F.calca,'#2f86d8',est=lambda u,v:(np.zeros(len(u)),[((u%6)<2,'#fbf7ec'),((u%6)==2,'#ff9ccf'),(rem(u,v),'#f28a2c'),(rem(u,v)&((u+v)%3==0),'#ffd45a'),((v>39)&(v<42),'#ffcf3a')]));R=F.rp;u=F.uc if F.v!='c' else 0;T=F.tor;e={'l':.6}.get(F.v,1)
    if F.v!='c':
        for i,y in enumerate((-16,8,32)):T.elipse(u,y,9,9,r=['#e8304a','#2f9a58','#2f86d8'][i],luz='bola',textura=ruido(i,.9));T.pt(u-4,y-5,hexa('#fffbe8'),n,n);T.traco([(u-8,y+9),(u+8,y+9)],4,cor=K,borda=False,clip=np.zeros((F.ch,F.cw),bool))
        # suspensório e flor que espirra água na lapela
        if F.k[0]!='r':
            for s in((-1,1) if F.v!='l' else (-1,)):R.traco([(u+s*24*e,-50),(u+s*22*e,60)],5,cor='#2f9a58',borda=False);R.pt(u+s*22*e-3,34,hexa('#ffe27a'),2,2)
            q=T.em(u+(30 if F.v!='l' else -12)*(.85 if F.v=='t' else 1),-22);flor(q,0,0,'#ff9ccf',10);q.traco([(-3,10),(-6,17)],4,cor='#2f9a58',borda=False)
    # gola de babado
    nb=9;L=52*e;pts=[]
    for i in range(nb*2+1):
        x=-L+2*L*i/(nb*2);c=(1-(x/L)**2) if F.v!='c' else .2;pts.append((x,-56+c*13+(13 if i%2 else 5)))
    T.poli([(-L*.86,-58),(L*.86,-58)]+[(x*1.1,y+8) for x,y in pts[::-1]],r='#ff9ccf',luz='relevo');T.poli([(-L*.8,-61),(L*.8,-61)]+pts[::-1],r='#fbf7ec',luz='relevo')
    for i in range(1,nb*2,2):T.traco([(pts[i][0]*.75,-57+(6 if F.v!='c' else 0)),(pts[i][0],pts[i][1]-3)],4,cor='#c9c0d6' if i%4==1 else '#ff9ccf',borda=False)
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];cs=['#e8304a','#f28a2c','#ffcf3a','#2f9a58','#2f86d8','#8a4fb0']
    def cacho(x,y,r,c,i):
        # voltinha do cacho: um caracol escuro e um fio claro
        g=i*1.3;P.traco([(x+r*.62*(1-k*.11)*math.cos(g+k*.85),y+r*.62*(1-k*.11)*math.sin(g+k*.85)) for k in range(7)],4,cor=rampa(c)[0 if n>1 else 1],borda=False);P.traco([(x-r*.45,y-r*.5),(x-r*.05,y-r*.7)],4,cor=rampa(c)[4],borda=False)
    # cachos: atrás e dos lados do rosto; na testa, só a beirada
    N=13;ini,fim=(150,390) if F.v!='l' else (120,330)
    for volta_,(ra,rb,r) in enumerate(((w*.98,t*.98,20),(w*.78,t*.8,17))):
        for i in range(N):
            a=math.radians(ini+(fim-ini)*i/(N-1));x,y=ra*math.cos(a),rb*math.sin(a)-4
            if volta_ and F.v!='c' and y>-ab-6:continue
            P.elipse(x,y,r,r,r=cs[int(i/N*6)%6],luz='bola',textura=ruido(i,.45));cacho(x,y,r,cs[int(i/N*6)%6],i)
    if F.v=='c':
        for j in range(4):
            for i in range(5):P.elipse(-w*.7+i*w*.35,-t*.5+j*24,18,18,r=cs[(i+j)%6],luz='bola',textura=ruido(i+j*5,.45));cacho(-w*.7+i*w*.35,-t*.5+j*24,18,cs[(i+j)%6],i+j)
    # chapeuzinho de lado
    q=P.em(w*.34,-t-14,16);q.elipse(0,6,27,8,r='#23202c');q.poli([(-15,5),(-13,-24),(13,-24),(15,5)],r='#33303f',luz='cil');q.traco([(-9,-20),(-10,-8)],4,cor='#6a667c',borda=False);q.traco([(-22,8),(20,9)],4,cor='#4a465a',borda=False);q.ret(-15,-5,30,8,r='#e8304a',luz='liso');flor(q,12,-6,'#ffcf3a',8)
    if F.v!='c':
        x={'f':0,'t':F.g['of']*1.25,'l':w*.93}[F.v];o=F.g['of'] if F.v=='t' else 0
        P.elipse(x,9,11,11,r='#e8202e',luz='bola');P.pt(x-5,3,hexa('#ffffff'),n,n);P.pt(x+3,14,hexa('#ff8a80'))
        for s in((-1,1) if F.v!='l' else (.68*w/22,)):
            X=o+s*22;P.poli([(X,-30),(X+4,-21),(X,-14),(X-4,-21)],cor='#2f86d8',borda=False);P.pt(X-1,-22,hexa('#a8d8ff'))
            # maçã do rosto rosada; de um lado, a lágrima pintada
            if F.v!='t' or s<0:P.elipse(X+s*7*(1 if F.v!='l' else 0),20,7,5,cor='#f0808a',borda=False)
            if s<0 or F.v=='l':P.curva([(X,10),(X+4,18),(X,23),(X-4,18)],cor='#2f86d8',borda=False,n=3);P.pt(X-1,17,hexa('#a8d8ff'))
        F.fx={'lagrima':P.px(o-22 if F.v!='l' else w*.6,22),'confete':P.px(0,-t-40)}
S={'sofrencia':sofrencia,'roqueiro':roqueiro,'artista':artista,'palhaco':palhaco}

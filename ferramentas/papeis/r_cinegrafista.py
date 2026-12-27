from pecas import *
def diretor(F):
    F.tecido(F.camisa,'#2a2d3a',est=lambda u,v:(np.where(u%3==0,-.7,.3),));F.tecido(F.calca,'#6b4a34')
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];R=F.tor
    # cachecol vermelho comprido
    if F.v!='c':
        u=F.uc;R.poli([(u+8,-48),(u+24,-50),(u+30,20),(u+10,22)],r='#c9283a',textura=lambda X,Y:(Y%5==0)*1.5);[R.traco([(u+12+i*5,22),(u+11+i*5,30)],4,cor='#8d1828',borda=False) for i in range(4)]
    R.curva([(-40,-60),(0,-50),(40,-60),(42,-46),(0,-34),(-42,-46)],r='#d9354a',textura=lambda X,Y:((X+Y)%5==0)*1.4)
    # boina
    P.curva([(-w*.95,-t+20),(-w*1.15,-t+2),(-w*.5,-t-15),(w*.5,-t-13),(w*1.02,-t+6),(w*.92,-t+22),(0,-t+15)],r='#c22f3d',luz='bola',textura=ruido(2,.5));P.traco([(-6,-t-14),(-2,-t-23)],6,r='#7e1c2a')
    P.poli([(-w*.8,-t+19),(w*.85,-t+19),(w*.85,-t+27),(-w*.8,-t+27)],r='#7e1c2a',luz='cil')
    # claquete na cintura
    if F.v!='c':
        q=R.em(F.uc-32 if F.v!='l' else -14,48,-12);q.ret(-15,-6,30,20,r='#2b2f3e',luz='liso');q.poli([(-15,-8),(14,-15),(15,-8),(-14,-1)],r='#f7f4ea',luz='liso')
        for i in range(4):q.poli([(-13+i*8,-8-i*2),(-9+i*8,-9-i*2),(-11+i*8,-2-i*2),(-15+i*8,-1-i*2)],cor=K,borda=False)
        q.traco([(-10,4),(10,4)],4,cor='#f7f4ea',borda=False);q.traco([(-10,9),(4,9)],4,cor='#aeb6c6',borda=False)
    F.fx={'rec':P.px(-w*.95,-t+40)}
def paparazzi(F):
    F.tecido(F.camisa,'#c49a62');F.tecido(F.calca,'#5b4a3f');R=F.tor
    # sobretudo
    saia(F,'#b58c58')
    lapela(F,'#d8b27c',camisa='#f4efe2',ate=20,larg=30);botoes(F,'#5a3c22',(30,44),x=-10);botoes(F,'#5a3c22',(30,44),x=12);cinto(F,'#7a5430','#e8c070',y=52,h=9)
    if F.v!='c':F.rp.traco([(F.uc,-44),(F.uc,8)],9,r='#7c2f3a')
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-t+22
    P.curva([(-w-16,b+8),(-w*.6,b-6),(w*.6,b-6),(w+16,b+8),(w*.5,b+15),(-w*.5,b+15)],r='#7d5e40')
    P.curva([(-w*.84,b),(-w*.8,b-26),(-w*.3,b-40),(0,b-33),(w*.35,b-41),(w*.8,b-26),(w*.84,b),(0,b+7)],r='#977252',luz='bola',textura=ruido(3,.4))
    P.poli([(-w*.86,b-12),(w*.86,b-12),(w*.86,b),(0,b+7),(-w*.86,b)],r='#2c1d1a',luz='cil')
    if F.v!='c':
        q=P.em(w*.42,b-16,14);q.ret(-15,-15,30,22,r='#fbf7ec',luz='liso');q.traco([(-10,-9),(9,-9)],5,cor='#c9283a',borda=False);q.traco([(-10,-3),(9,-3)],4,cor='#6a6a78',borda=False);q.traco([(-10,2),(3,2)],4,cor='#6a6a78',borda=False)
    F.fx={'flash':P.px(-w*.95 if F.v!='l' else w*1.3,14)}
def documentarista(F):
    F.tecido(F.camisa,'#8f8a4e');F.tecido(F.calca,'#7a6a48');P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];R=F.rp
    e=lados(F)
    if F.v!='c':
        u=F.uc;R.poli([(u-10,-60),(u-50,-60),(u-50,60),(u-6,60)],r='#c9b27c');R.poli([(u+12,-60),(u+52,-60),(u+52,60),(u+8,60)],r='#c9b27c')
        for x in((-34,28) if F.v!='l' else (-34,)):
            for y in(-20,18):R.ret(u+x-6,y,19,20,r='#b59a62');R.poli([(u+x-7,y-1),(u+x+14,y-1),(u+x+14,y+5),(u+x-7,y+5)],r='#d9c594');R.pt(u+x+3,y+4,K)
    else:R.ret(-46,-60,92,120,r='#c9b27c');R.traco([(0,-50),(0,60)],4,cor=rampa('#c9b27c')[1],borda=False);R.ret(-22,-6,44,34,r='#b59a62')
    b=-t+20
    P.curva([(-w-18,b+12),(-w*.7,b-6),(w*.7,b-6),(w+18,b+12),(w*.5,b+16),(-w*.5,b+16)],r='#c8ae72');P.curva([(-w*.82,b),(-w*.76,b-28),(0,b-40),(w*.76,b-28),(w*.82,b),(0,b+6)],r='#dcc48c',luz='bola')
    P.poli([(-w*.84,b-11),(w*.84,b-11),(w*.84,b-1),(0,b+5),(-w*.84,b-1)],r='#5d7a3a',textura=lambda X,Y:((X*3+Y*5)%7<2)*1.6-((X+Y*3)%5==0)*1.2)
    # galho de camuflagem e coruja
    for x,y,a in((-w*.62,b-14,-40),(-w*.42,b-24,-18),(-w*.78,b-4,-68)):q=P.em(x,y,a);q.poli([(0,2),(-7,-10),(0,-24),(7,-10)],r='#6fa544');q.traco([(0,0),(0,-16)],4,cor='#3c6428',borda=False)
    q=P.em(w*.34,b-40);q.curva([(-16,6),(-17,-16),(-12,-30),(-4,-25),(4,-25),(12,-30),(17,-16),(16,6),(0,12)],r='#8a5f3c',luz='bola',textura=ruido(4,.7));q.curva([(-9,8),(-9,-6),(0,-10),(9,-6),(9,8)],r='#e4cfa4',textura=lambda X,Y:((X+Y)%3==0)*-1.3)
    if F.v!='c':
        for s in(-7,7):q.elipse(s,-15,6,6,cor='#fff2b0',bcor=(74,46,28));q.pt(s-1,-16,K,1,2)
        q.poli([(-3,-11),(3,-11),(0,-5)],cor='#f2a33a',borda=False)
        F.fx={'pisca':[q.px(-7,-15),q.px(7,-15)]}
    else:F.fx={}
S={'diretor':diretor,'paparazzi':paparazzi,'documentarista':documentarista}

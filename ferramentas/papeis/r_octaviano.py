from pecas import *
def medico(F):
    F.tecido(F.camisa,'#e9eef4',contraste=1.1);F.tecido(F.calca,'#5f86a8')
    saia(F,'#e9eef4',comp=98);lapela(F,'#ffffff',camisa='#7fc4c9',ate=18,larg=29);R=F.rp
    if F.v!='c':
        u=F.uc;botoes(F,'#9aa8bd',(28,42),x=4)
        if F.v!='l':
            R.ret(u-36,-10,18,18,r='#dfe6ee');[R.traco([(u-32+i*5,-16),(u-32+i*5,-8)],4,cor=c,borda=False) for i,c in enumerate(('#d6323c','#2f7fd6','#2b2f3e'))]
            R.ret(u+18,-16,16,12,r='#f7f4ea',luz='liso');R.traco([(u+20,-12),(u+31,-12)],4,cor='#d6323c',borda=False)
        q=F.tor if F.v!='l' else R;q.traco([(u-22,-52),(u-20,-30),(u-4,-10),(u+2,0)],5,True,cor='#2f3d55',borda=False);q.traco([(u+20,-52),(u+18,-30),(u+6,-10),(u+2,0)],5,True,cor='#2f3d55',borda=False);q.traco([(u+2,0),(u+4,16)],5,cor='#2f3d55',borda=False);q.elipse(u+4,22,8,8,r='#cfe3ff',luz='bola')
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=ab+2
    P.poli([(-w+4,-b-9),(w-3,-b-9),(w-3,-b),(-w+4,-b)],r='#f3efe6',luz='cil')
    if F.v!='c':
        x={'f':0,'t':16,'l':34}[F.v];P.traco([(x,-b-5),(x,-b-14)],6,r='#6d7890');P.elipse(x,-b-20,17,17,r='#a9c4dc',luz='bola');P.elipse(x,-b-20,11,11,r='#e6f3ff',luz='bola',bcor=(96,124,150));P.elipse(x,-b-20,3,3,cor='#2b3a4e',borda=False)
        F.fx={'reflexo':[P.px(x-16,-b-36),P.px(x+16,-b-36),P.px(x+16,-b-4),P.px(x-16,-b-4)]}
        # bigode falso de doutor
        x=0 if F.v=='f' else 14 if F.v=='t' else 34;P.curva([(x,17),(x-8,14),(x-20,21),(x-24,17),(x-18,25),(x,23),(x+(16 if F.v!='l' else 8),25),(x+(22 if F.v!='l' else 12),17),(x+(17 if F.v!='l' else 10),21),(x+8,14)],r='#5a3a22',n=5)
def golpista(F):
    ris=lambda u,v:(np.where(u%4==0,1.3,-.1),)
    F.tecido(F.camisa,'#1f6b4a',est=ris);F.tecido(F.calca,'#1f6b4a',est=ris);lapela(F,'#2b8a60',camisa='#fbf3dc',ate=22,larg=31);R=F.rp
    if F.v!='c':
        u=F.uc;R.poli([(u-5,-46),(u+6,-46),(u+4,-38),(u+9,6),(u,18),(u-7,6),(u-3,-38)],r='#c9283a');[R.traco([(u-7,y),(u+8,y-6)],4,cor='#ffcf3a',borda=False) for y in(-22,-8,6)]
        botoes(F,'#ffcf3a',(34,48))
        if F.v!='l':R.poli([(u-38,-20),(u-22,-22),(u-24,-12),(u-34,-10)],r='#ffcf3a')
        q=F.tor if F.v!='l' else R;q.traco([(u-24,-50),(u-18,-22),(u+2,-4),(u+20,-22),(u+26,-50)],5,True,r='#ffcf3a',textura=lambda X,Y:((X+Y)%2)*-1.6)
        q.elipse(u+2,6,12,12,r='#ffcf3a',luz='bola');q.traco([(u+6,0),(u-2,1),(u-1,5),(u+5,7),(u+5,11),(u-3,12)],4,cor='#8a5a10',borda=False)
        F.fx={'moeda':q.px(u+40,-10),'brilho':[q.px(u+2,2),q.px(u-28,-16)]}
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];x=4 if F.v in'tl' else 0;b=-ab-6
    P.curva([(x-w-18,b+8),(x-w*.6,b-6),(x+w*.6,b-6),(x+w+20,b+5),(x+w*.5,b+16),(x-w*.5,b+16)],r='#efe2be');P.curva([(-w*.86,b),(-w*.8,-t-4),(-w*.35,-t-17),(0,-t-10),(w*.4,-t-18),(w*.82,-t-4),(w*.88,b),(0,b+7)],r='#f6ecd0',luz='bola',textura=lambda X,Y:((X+Y)%4==0)*-.9)
    P.poli([(-w*.87,b-14),(w*.87,b-14),(w*.88,b-1),(0,b+7),(-w*.87,b-1)],r='#1f7a40',luz='cil')
    if F.v!='c':
        q=P.em(-w*.5,b-10,-24);q.curva([(0,4),(-7,-14),(-2,-36),(8,-18)],r='#ff5a4a',n=5);q.traco([(0,2),(-1,-28)],4,cor='#ffd0b0',borda=False)
    def esc(P,x,y,e,cor,l): P.poli([(x-17*e,y-8),(x+17*e,y-8),(x+15*e,y+6),(x+6*e,y+11),(x-8*e,y+11),(x-15*e,y+5)],r='#1b1a24');P.traco([(x-10*e,y-3),(x-3*e,y-3)],4,cor='#8fb8d8',borda=False)
    oculos(F,esc,'#ffcf3a',None,dist=19,y=0)
    if F.v!='c':
        x={'f':0,'t':14,'l':36}[F.v];P.traco([(x-10,15),(x,13),(x+(9 if F.v!='l' else 5),15)],4,cor='#6b4426',borda=False)
def ator(F):
    F.tecido(F.camisa,'#b52a6a',est=lambda u,v:(((u+v)%6==0)*1.0-((u-v)%6==0)*.8,));F.tecido(F.calca,'#4a2350');lapela(F,'#8f1f58',camisa='#fff6ee',ate=26,larg=33);R=F.rp
    q=F.tor
    if F.v!='c':
        u=F.uc;[q.curva([(u-14+i*3,-44+i*13),(u-2,-40+i*13),(u+14-i*3,-46+i*13),(u+11-i*2,-30+i*13),(u,-26+i*13),(u-12+i*2,-31+i*13)],r='#fff6ee',n=5) for i in(2,1,0)]
        q.elipse(u,-42,6,7,r='#5fd0e0',luz='bola')
        # máscaras do teatro na cintura
        if F.v!='l':
            for s,c,feliz in((-1,'#ffcf3a',1),(1,'#dfe6f2',0)):
                m=q.em(u+s*13-8,40,s*12);m.curva([(-12,-12),(0,-14),(12,-12),(11,4),(0,15),(-11,4)],r=c,luz='bola',n=5);m.ret(-7,-5,4,4,cor=K,borda=False);m.ret(4,-5,4,4,cor=K,borda=False);m.traco([(-6,5 if feliz else 9),(0,9 if feliz else 5),(6,5 if feliz else 9)],4,cor=K,borda=False)
        cinto(F,'#ffcf3a',None,y=58,h=7)
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];T=F.cabT;mex=lambda X,Y:((X+Y//2)%6==0)*-1.3+((X+Y//2)%6==3)*.9
    # peruca loira de galã de novela: atrás cai em cachos, na frente o franjão
    for s in((-1,1) if F.v in'fc' else (-1,)):
        x=s*(w*.86);(T if F.v!='c' else P).curva([(x-s*30,-ab-14),(x+s*14,-ab-6),(x+s*16,14),(x+s*9,28),(x+s*20,44),(x+s*7,58),(x-s*10,54),(x-s*22,38)],r='#e8b52e',textura=mex)
    if F.v=='c':P.curva([(-w-6,-ab),(-w*.9,-t-2),(0,-t-20),(w*.9,-t-2),(w+6,-ab),(w+4,30),(w*.5,54),(0,46),(-w*.5,54),(-w-4,30)],r='#f2c63a',luz='bola',textura=mex)
    else:
        o={'f':0,'t':6,'l':10}[F.v]
        P.curva([(-w-6,-4),(-w-8,-ab),(-w*.9,-t-4),(-w*.2,-t-21),(w*.6,-t-17),(w+5,-t+12),(w+3,-ab+10),(w*.72+o,-ab+2),(w*.4+o,-ab-13),(-w*.1+o,-ab-8),(-w*.52,-ab+13),(-w*.66,12),(-w*.9,20)],r='#f2c63a',luz='bola',textura=mex)
        P.traco([(w*.5,-t-4),(0,-t-6),(-w*.45,-t+14),(-w*.68,-ab+8)],5,True,cor='#fff0a8',borda=False);P.traco([(w*.7,-t+10),(w*.2,-t+8),(-w*.2,-ab-14)],4,True,cor='#b87f18',borda=False)
        # lágrima ensaiada e rosa na lapela
        x={'f':20,'t':30,'l':38}[F.v];F.fx={'lagrima':P.px(x,14),'petala':P.px(0,-t-6)}
        if F.v!='l':flor(q,F.uc-32,-34,'#e8304a',9)
S={'medico':medico,'golpista':golpista,'ator':ator}

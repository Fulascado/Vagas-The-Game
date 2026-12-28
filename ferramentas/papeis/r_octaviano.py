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
def peruano(F):
    """poncho andino de tear, chullo com tranças e zampoña no peito"""
    F5=['#c8283c','#f2b53a','#1f8a7a','#e8602c','#6a2f8a'];P=F.tor;u=F.uc if F.v!='c' else 0;n=tam(F);l=F.v=='l'
    # a camisa clara some por baixo: tudo que não é pele no tronco vira pano do tear
    if F.k[0]=='l':F.camisa=F.camisa|(F.op&~F.pele&(np.abs(F.u)<(56 if not l else 40))&(F.vv>-58)&(F.vv<58)&(F.L>.3)&(((F.H<75)&(F.H>28))|(F.S<.25)))
    elif F.k[0]=='r':F.camisa&=(F.yy>272)|(np.abs(F.u)>46)
    def tear(a,v):
        L_=(v+60)%22;zig=np.abs((a%8)-4);los=np.abs((a%8)-4)+np.abs(L_-9)
        return (np.where((a+v)%5==0,-.6,0),[(L_<2,F5[1]),((L_>=2)&(L_<3),'#fff0b8'),((L_>=3)&(L_<5),F5[0]),((L_>=5)&(L_<13),F5[2]),((L_>=5)&(L_<13)&(los<=3),'#fff0b8'),((L_>=5)&(L_<13)&(los<=1),F5[3]),((L_>=13)&(L_<15),F5[4]),((L_>=15)&(L_<19),F5[3]),((L_>=15)&(L_<19)&(zig==(L_-15)),'#ffe08a'),((L_>=19)&(L_<20),F5[4]),(L_>=20,F5[0])])
    F.tecido(F.camisa,'#c8283c',contraste=.8,est=tear);F.tecido(F.calca,'#5a4030',est=lambda a,v:(np.where((a*3+v*5)%31==0,1.4,0),));sapato(F,'#a8642c',sola='#3a2216');R=F.rp
    e={'l':.55}.get(F.v,1);a,b=F.m0-4,F.m1+4
    # o poncho desce em ponta por cima da calça: mesma trama, barra e franja
    if F.k[0]!='r':
        mx=(a+b)/2+u*.35;h=[(a+2,40),(b-2,40),(b+7,62),(mx,94),(a-7,62)];cl=reduz(F.op&~F.pele);cl=~reduz(F.pele)
        U=F.u[::C,::C]+2;V=F.vv[::C,::C]+2;q=P.poli(h,r='#c8283c',luz='liso',clip=cl)
        d=np.where(U<mx,(V-62)-(U-(a-7))*(32/(mx-a+7)),(V-62)-((b+7)-U)*(32/(b+7-mx)))   # distância até a barra em ponta
        X=np.floor(U/C).astype(int);D_=np.floor(-d/C).astype(int);t=np.clip(2+np.round(1.3*np.sin(U*.16+1)),0,4).astype(int);A=F.frente.a
        def tinta(m,c):
            m=m&q&~nd.binary_dilation(~q&(V>40));rr=np.array(rampa(c),np.uint8);A[m,:3]=rr[t[m]]
        tinta(q,'#c8283c');tinta(D_<2,'#f2b53a');tinta((D_>=2)&(D_<3),'#6a2f8a');tinta((D_>=3)&(D_<7),'#1f8a7a');tinta((D_>=3)&(D_<7)&(np.abs(X%6-3)==np.abs(D_-3)),'#fff0b8');tinta((D_>=7)&(D_<8),'#f2b53a')
        for i in range(12):
            f=i/11;x=a-7+(b-a+14)*f;y=62+32*(1-abs(x-mx)/((mx-a+7) if x<mx else (b+7-mx)));P.traco([(x,y),(x+(1 if i%2 else -1),y+9)],4,cor=['#f2b53a','#e8602c','#fff0b8'][i%3],borda=False,clip=cl)
    if F.v=='c':
        # lhama bordada nas costas
        R.elipse(0,-6,24,21,r='#fff0b8',luz='liso',bcor=(106,47,138));carimbo(R,0,-6,['.k.k....','.kk.....','.ko.....','.kk.....','.kkkkkk.','.krgyrkk','.kkkkkk.','.k.kk.k.','.k.kk.k.'],{'k':'#6a4028','o':'#fff0b8','r':'#c8283c','g':'#1f8a7a','y':'#f2b53a'})
    else:
        # decote em V com debrum, e a zampoña de duas fileiras
        R.traco([(u-22*e,-62),(u,-30),(u+22*e,-62)],7,cor='#6a2f8a',borda=False);R.traco([(u-15*e,-62),(u,-38),(u+15*e,-62)],4,cor='#ffe08a',borda=False)
        if F.k[0]!='r':
            R.traco([(u-16*e,-52),(u-12*e,-14)],4,cor='#3a2216',borda=False);R.traco([(u+16*e,-52),(u+12*e,-14)],4,cor='#3a2216',borda=False)
            z=P.em(u+1,-4,-5);k=1 if not l else .8;z.poli([(-23*k,-14),(23*k,-14),(23*k,3),(-23*k,26)],r='#d9a452',luz='liso')
            for i in range(7):
                x=(-20+i*6.2)*k;y1=23-i*3.4;z.traco([(x,-12),(x,y1)],4,cor=['#f4cf86','#c98a3a'][i%2],borda=False);z.pt(x,-14,hexa('#4a2a12'))
            z.traco([(-22*k,-3),(22*k,-3)],4,cor='#c8283c',borda=False);z.traco([(-22*k,1),(22*k,1)],4,cor='#7a1a2a',borda=False);F.fx={'nota':z.px(24,-14)}
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-2;w=w*.97
    # nuca coberta pelo gorro
    if F.v=='c':P.curva([(-w+2,b),(w-2,b),(w-3,12),(w*.55,26),(-w*.55,26),(-w+3,12)],r='#c8283c',luz='bola',n=5,textura=lambda X,Y:np.where(X%3==0,-1,0)+np.where((Y%4==0)&(X%3==1),1,0));P.traco([(-w+6,15),(-w*.5,22),(w*.5,22),(w-6,15)],4,cor='#f2b53a',borda=False)
    if l:P.curva([(-w-1,b),(-w*.05,b),(-w*.12,14),(-w*.5,24),(-w*.9,12)],r='#a81e32',n=5,textura=lambda X,Y:np.where(X%3==0,-1,0))
    malha=lambda X,Y:np.where((X+(Y//2)%2)%3==0,-.9,0)+np.where((X%3==1)&(Y%4==0),.8,0)
    for s in((-1,1) if not l else (-.2,)):
        x=s*w*.93;m=P.curva([(x-11,b),(x+11,b),(x+12,20),(x+3,38),(x-4,38),(x-12,20)],r='#c8283c',n=5,textura=malha)
        P.poli([(x-14,2),(x+14,2),(x+14,17),(x-14,17)],cor='#1f8a7a',borda=False,clip=m);P.poli([(x,2),(x+7,9.5),(x,17),(x-7,9.5)],cor='#fff0b8',borda=False,clip=m);P.pt(x-2,8,hexa('#e8602c'),tam(F),tam(F));P.traco([(x-12,22),(x+12,22)],4,cor='#f2b53a',borda=False,clip=m)
        for i in range(5):P.elipse(x-s+(1.6 if i%2 else -1.6),41+i*5.5,5,4,r='#f2b53a' if i%2 else '#e8602c',luz='relevo',borda=i==0)
        P.traco([(x-s-5,42),(x-s-5,66)],4,cor=K,borda=False,clip=np.zeros_like(m))
        for d in(-6,-2,2,6):P.traco([(x-s,67),(x-s+d,82)],4,cor=['#c8283c','#f2b53a','#1f8a7a','#6a2f8a'][(d+6)//4],borda=False)
        P.elipse(x-s,68,8,7,r='#e8602c',luz='bola',textura=ruido(5,.8))
    h=[(-w-3,b+6),(-w,-t+16),(-w*.7,-t-4),(0,-t-15),(w*.7,-t-4),(w,-t+16),(w+3,b+6)];m=P.curva(h[:6]+[(w+3,b+6),(0,b+10)],r='#c8283c',luz='bola',n=6,textura=malha)
    # faixas do gorro sombreadas pela curva da cabeça
    XX,YY=np.meshgrid(np.arange(F.cw),np.arange(F.ch));cx,cy=P.cel(0,0);som=lambda X,Y:np.clip(1.1-np.abs((X-cx+3)/(w*P.esc/C))**2*2.2,-1.6,1)
    def faixa(y,alt,cor):P.poli([(-w-8,y),(w+8,y),(w+8,y+alt),(-w-8,y+alt)],r=cor,luz='liso',textura=som,borda=False,clip=m)
    faixa(b-2,9,'#f2b53a');faixa(b-5,3,'#6a2f8a');faixa(b-24,18,'#1f8a7a');faixa(b-28,4,'#fff0b8');faixa(-t+2,4,'#f2b53a');faixa(-t-5,4,'#e8602c')
    if F.k[0]=='r':
        for i in range(-2,3):carimbo(P,i*22,b-15,['.k.....','kk.....','.k.....','.kkkkk.','.krgrk.','.kkkkk.','.k...k.'],{'k':'#fff0b8','r':'#c8283c','g':'#f2b53a'})
    else:
        for i in range(-3,4):x=i*13;P.poli([(x-6,b-15),(x,b-22),(x+6,b-15),(x,b-8)],cor='#fff0b8',borda=False,clip=m);P.pt(x-1,b-16,hexa('#e8602c'))
    [P.pt(i*7,b+1,hexa('#c8283c'),1,1) for i in range(-7,8)]
    P.elipse(0,-t-19,12,11,r='#f2b53a',luz='bola',textura=ruido(8,1.1));[P.traco([(0,-t-19),(x,y-t)],4,cor=c,borda=False) for x,y,c in((-13,-24,'#e8602c'),(12,-27,'#c8283c'),(-6,-33,'#fff0b8'),(6,-33,'#1f8a7a'))]
S={'medico':medico,'golpista':golpista,'ator':ator,'peruano':peruano}

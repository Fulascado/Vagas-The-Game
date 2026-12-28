from pecas import *
def louros(F):
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo']
def competidor(F):
    F.tecido(F.camisa,'#c42a34',est=lambda u,v:(np.zeros(len(u)),[((u>17)&(u<20),'#ffffff'),((u<-17)&(u>-20),'#ffffff')]));F.tecido(F.calca,'#262b45');R=F.rp;P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo']
    if F.v!='c':
        u=F.uc
        # babador de rodízio com lagosta de garfo e faca
        R.curva([(u-24,-58),(u+24,-58),(u+27,-8),(u+14,18),(u,24),(u-14,18),(u-27,-8)],r='#fbf7ee',luz='liso',n=5);R.traco([(u-23,-6),(u-12,14),(u,20),(u+12,14),(u+23,-6)],4,True,cor='#d6323c',borda=False)
        R.traco([(u-8,-38),(u-8,4)],4,cor='#6d7890',borda=False);[R.traco([(u-12+i*4,-40),(u-12+i*4,-28)],4,cor='#6d7890',borda=False) for i in range(3)];R.poli([(u+5,-40),(u+12,-34),(u+11,-12),(u+6,-12)],cor='#9aa8bd',borda=False);R.traco([(u+8,-12),(u+8,4)],4,cor='#6b3f20',borda=False)
    # cinturão de campeão
    q=F.tor;cinto(F,'#2b1a14',None,y=42,h=16)
    if F.v!='c':
        u=min(F.uc,F.m1-14);q.curva([(u-20,49),(u-15,34),(u,29),(u+15,34),(u+20,49),(u+15,63),(u,68),(u-15,63)],r='#ffcf3a',luz='bola',n=5);q.elipse(u,49,11,11,r='#e8a020',luz='bola');estrela(q,u,49,8,cor='#fff6c8',borda=False)
        for s in(-1,1):q.elipse(u+s*28,50,6,8,r='#ffcf3a')
        F.fx={'brilho':[q.px(u-8,40),q.px(u+12,56),P.px(-30,-t-10),P.px(34,-t-20)],'confete':P.px(0,-t-40)}
    # louro de alface por cima da coroa
    b=-ab-6
    for s in(-1,1):
        for i in range(5):
            x=s*(w*(1.0-.17*i));y=b-4-i*9 if F.v!='c' else b-i*7;m=P.em(x,y,s*(62-i*17));m.curva([(0,6),(-9,-4),(-7,-18),(0,-27),(7,-18),(9,-4)],r='#5cae4a' if i%2 else '#7ccb5c',n=4);m.traco([(0,3),(0,-18)],4,cor='#d8f0a8',borda=False)
def chef(F):
    F.tecido(F.camisa,'#f3f1ec',contraste=1.1);F.tecido(F.calca,'#8a93a3',est=lambda u,v:(np.zeros(len(u)),[(((u//2+v//2)%2==0),'#2b3040')]));R=F.rp
    if F.v!='c':
        u=F.uc;R.traco([(u-16,-54),(u-20,64)],4,cor='#b9b4a8',borda=False)
        for y in(-28,-10,8,26):
            for x in(-10,14):R.elipse(u+x,y,3.4,3.4,r='#e0b04a')
        q=F.tor;q.curva([(u-26,-60),(u,-50),(u+26,-60),(u+22,-46),(u+4,-38),(u-22,-46)],r='#d8323f',n=5);q.poli([(u-2,-42),(u-12,-22),(u-2,-26),(u+2,-40)],r='#d8323f');q.poli([(u+2,-42),(u+14,-24),(u+4,-27),(u,-40)],r='#b8242c')
        # avental com mancha de catchup
        cinto(F,'#c8c0a8',None,y=40,h=5);a,b2=F.m0+2,F.m1-2;q.poli([(a,44),(b2,44),(b2+1,86),(a-1,86)],r='#fbf9f2',luz='liso');q.elipse(u-10,66,7,5,cor='#d6323c',borda=False);q.pt(u-1,72,hexa('#d6323c'));q.traco([(u+6,60),(u+20,60)],4,cor='#c8c0a8',borda=False);q.traco([(u+6,60),(u+7,74),(u+19,74),(u+20,60)],4,cor='#c8c0a8',borda=False)
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-4
    # touca enorme, engole a coroa; uma pontinha dourada escapa
    P.poli([(-w*.86,b),(-w*.9,b-34),(w*.9,b-34),(w*.86,b)],r='#f7f4ea',luz='cil')
    for i in range(-3,4):P.traco([(i*w*.25,b-31),(i*w*.24,b-4)],4,cor='#d3cdbf',borda=False)
    P.curva([(-w*.86,b-30),(-w*1.22,b-46),(-w*1.2,b-74),(-w*.76,b-90),(-w*.34,b-84),(0,b-98),(w*.42,b-86),(w*.84,b-90),(w*1.24,b-70),(w*1.2,b-44),(w*.88,b-30),(0,b-25)],r='#fbf9f2',luz='bola')
    for x0,x1 in((-.55,-.7),(-.2,-.25),(.2,.25),(.55,.7)):P.traco([(x0*w,b-32),(x1*w,b-58)],4,cor='#cfc8b8',borda=False)
    P.poli([(-w*.88,b-8),(w*.88,b-8),(w*.87,b+1),(-w*.87,b+1)],r='#d8323f',luz='cil')
    F.fx={'vapor':P.px(0,b-96)}
def churrasco(F):
    def chama(u,v): 
        h=36-v*4;on=(v*4>14+10*np.sin(u*.9)+6*np.sin(u*2.1));on2=(v*4>28+10*np.sin(u*.9+.5)+6*np.sin(u*2.1));return (np.zeros(len(u)),[(on,'#ff7a1a'),(on2,'#ffd23f')])
    F.tecido(F.camisa,'#2b2530',est=chama,contraste=1.2);F.tecido(F.calca,'#4a3c38');R=F.rp;q=F.tor;u=F.uc if F.v!='c' else 0
    # cartucheira de linguiça
    n=8;a,b=(u-40,-50),(u+36,42)
    if F.v=='l':a,b=(u-46,-48),(u+4,40)
    for i in range(n):
        f=(i+.5)/n;x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f+10*math.sin(f*math.pi);m=R.em(x,y,48);m.elipse(0,0,8.5,6,r='#c4482e' if i%2 else '#b23a28',luz='bola');m.pt(-4,-3,hexa('#ff9a7a'))
    cinto(F,'#5a3420','#c3cddd',y=54,h=9)
    if F.v!='c' and F.v!='l':
        m=q.em(F.m0+4,58,10);m.traco([(-3,0),(-6,34)],5,r='#c3cddd');m.traco([(4,0),(7,34)],5,r='#c3cddd');m.elipse(0,-2,5,5,r='#8a94a8')
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-4
    # boné de chama por cima da coroa
    P.curva([(-w*.94,b),(-w*.96,b-24),(-w*.6,b-44),(0,b-52),(w*.6,b-44),(w*.94,b-24),(w*.94,b),(0,b+4)],r='#b8242c',luz='bola')
    P.curva([(-w*.9,b),(-w*.86,b-14),(-w*.62,b-8),(-w*.44,b-28),(-w*.2,b-12),(0,b-36),(w*.2,b-12),(w*.46,b-28),(w*.64,b-8),(w*.86,b-16),(w*.9,b)],r='#ff8a1f',n=4);P.curva([(-w*.6,b),(-w*.42,b-14),(-w*.2,b-4),(0,b-20),(w*.2,b-4),(w*.44,b-14),(w*.6,b)],cor='#ffd84a',borda=False,n=4)
    if F.v!='c':
        x={'f':0,'t':16,'l':w*.62}[F.v];P.curva([(x-w*.7,b-2),(x+w*.8,b-2),(x+w*.86,b+8),(x,b+13),(x-w*.66,b+7)],r='#7e1c2a',n=5) if F.v!='l' else P.poli([(w*.5,b-4),(w*1.5,b+3),(w*1.46,b+9),(w*.5,b+6)],r='#7e1c2a')
        if F.v!='l':x+=0
    F.fx={'fogo':P.px(0,b-50),'brasas':P.px(0,b-60)}
def pirata(F):
    """capitão Coxinha: tricórnio, tapa-olho, casacão e papagaio no ombro"""
    V='#8f2233';n=tam(F);sapato(F,'#6a4024',sola='#2a1810');F.tecido(F.camisa,V,contraste=1.1,est=lambda u,v:(np.where((u%5==0)&(v%4==0),.9,0),));F.barra(F.camisa,'#e0a83a',larg=5);F.tecido(F.calca,'#2f2a3a');saia(F,V,comp=96,abre=9);lapela(F,'#b8303f',camisa='#fbf3e4',ate=26,larg=26);R=F.rp;T=F.tor;u=F.uc if F.v!='c' else 0
    e={'l':.55}.get(F.v,1)
    if F.v!='c':
        for y in(-8,10,28):R.pt(u-20*e,y,hexa('#ffcf3a'),2,2);R.pt(u+18*e,y,hexa('#ffcf3a'),2,2)
        
        # talabarte cruzado, dragonas e galões do peito
        R.traco([(u-34*e,-50),(u+30*e,40)],9,r='#5a3420',luz='liso');costura(R,[(u-34*e,-46),(u+30*e,44)],'#d9a452',7)
        for y in(-9,9,27):R.traco([(u-26*e,y+3),(u-15*e,y+3)],4,cor='#e0a83a',borda=False);R.traco([(u+16*e,y+3),(u+27*e,y+3)],4,cor='#e0a83a',borda=False)
        q=R.em(u+4*e,2);q.ret(-8,-8,17,17,r='#ffcf3a');carimbo(q,0,0,['k.k','.k.','k.k'],{'k':'#5a3420'})
        cinto(F,'#5a3420',None,y=44,h=12);costura(T,[(F.m0,50),(F.m1,50)],'#d9a452',8);T.curva([(F.m0+6,54),(F.m0+18,56),(F.m0+20,84),(F.m0+12,79),(F.m0+4,86)],r='#e0a83a',n=4)
        T.poli([(u-9,41),(u+9,41),(u+9,59),(u-9,59)],r='#ffcf3a');T.ret(u-4,46,8,8,cor=K,borda=False)
        # bainha com garfo de churrasco no lugar da espada
        if F.k[0]!='r':
            q=T.em(F.m1-6,56,-14 if F.v!='l' else 24);q.poli([(-5,0),(5,0),(4,38),(0,44),(-4,38)],r='#5a3420');q.traco([(0,6),(0,34)],4,cor='#8a5a30',borda=False);q.ret(-5,-1,10,5,r='#ffcf3a',luz='liso');q.traco([(0,-2),(0,-12)],4,cor='#c9d2de');q.elipse(0,-16,5,5,r='#ffcf3a',luz='bola')
    else:
        R.traco([(0,-20),(0,56)],4,cor='#5c1420',borda=False);R.poli([(-44,-58),(44,-58),(38,-38),(0,-30),(-38,-38)],r='#a82a3c',luz='relevo');costura(R,[(-36,-41),(0,-34),(36,-41)],'#e0a83a',5)
        R.traco([(-34,-34),(30,40)],8,r='#5a3420',luz='liso');cinto(F,'#5a3420',None,y=44,h=12);costura(T,[(F.m0,50),(F.m1,50)],'#d9a452',8)
        for s in(-1,1):R.pt(s*14-2,34,hexa('#ffcf3a'),2,2);costura(T,[(s*20,62),(s*24,90)],'#e0a83a',7)
        carimbo(T,0,72,['w...w','.w.w.','..w..','.w.w.','w...w'],{'w':'#e0a83a'})
    if F.v!='l' and F.k[0]!='r':
        for s in(-1,1):ombreira(T,s*(38 if F.v!='t' else 34),-50,s)
    # papagaio
    if F.k!='r0' or True:
        q=T.em((-46 if F.v!='l' else -24)*(1 if F.k[0]!='r' else .95),-66,0)
        q.curva([(-6,10),(-14,26),(-9,40),(-1,26)],r='#2f86d8',n=4);q.curva([(-10,12),(-13,-6),(-6,-20),(6,-22),(13,-12),(10,8),(0,16)],r='#2f9a4a',luz='bola',n=6);q.curva([(-9,2),(-3,-6),(3,4),(-3,14)],r='#e8c02c',n=4);q.curva([(10,-17),(19,-12),(14,-4),(9,-8)],r='#f28a2c',n=4);[q.pt(x,y,hexa('#8ff0a0')) for x,y in((-6,-8),(-8,-1),(-3,-15),(1,-19))];q.traco([(-7,4),(-2,6)],4,cor='#a8841a',borda=False);q.traco([(-10,18),(-9,34)],4,cor='#7fc4ff',borda=False);q.elipse(5,-13,4,4,cor='#ffffff',borda=False);q.pt(5,-14,K);q.pt(12,-14,hexa('#ffd08a'))
    P,w,ab,t=F.cab,F.g['hw'],F.g['aba'],F.g['topo'];b=-ab-4;w=w*1.02;H='#2a2634'
    # a coroa de papelão do Murilo não aparece por trás do chapéu
    hx,hy=F.xx-F.cx,F.yy-F.ey;ca=math.radians(F.ang);ly=(-hx*math.sin(ca)+hy*math.cos(ca))/F.re;lx=(hx*math.cos(ca)+hy*math.sin(ca))/F.re;z=F.op&(ly<-t+2)&(np.abs(lx)<w*1.1)&(F.H>8)&(F.H<60)&(F.S>.35)&(F.k not in('l7','l6','l3','l4'));z=nd.binary_dilation(z,iterations=5)&(ly<-t+4)&(np.abs(lx)<w*1.2)
    if n>1:F.b[z]=F.b[F.oy0+12,F.ox0+300]
    elif F.k in('l0','l1','l2','l5'):F.b[z]=0
    # tricórnio: copa e abas viradas, com debrum
    P.curva([(-w*.78,b+2),(-w*.76,-t-16),(-w*.4,-t-32),(w*.4,-t-32),(w*.76,-t-16),(w*.78,b+2)],r=H,luz='bola',n=6)
    if F.v=='l':ab_=[(-w*1.25,b-10),(-w*.6,-t-12),(w*.2,-t-6),(w*1.5,b-2),(w*.9,b+10),(-w*.6,b+9)]
    elif F.v=='c':ab_=[(-w*1.36,b-16),(-w*.7,-t-18),(0,-t-34),(w*.7,-t-18),(w*1.36,b-16),(w*.7,b+8),(-w*.7,b+8)]
    else:ab_=[(-w*1.36,b-18),(-w*.8,-t-10),(0,-t-24),(w*.8,-t-10),(w*1.36,b-18),(w*.8,b+6),(0,b+13),(-w*.8,b+6)]
    m=P.curva(ab_,r='#39334a',luz='relevo',n=7);P.traco(ab_+[ab_[0]],5,True,cor='#e0a83a',borda=False,clip=m);[P.pt(x_*w,b-1-(6 if F.v!='c' else 0)-abs(x_)*10,hexa('#7a7094')) for x_ in(-.7,-.5,.5,.7)];P.traco([(-w*.55,-t-18),(-w*.2,-t-27)],4,cor='#6a6284',borda=False)
    if F.v=='c':q=P.em(w*.2,(b-t)/2-6);q.elipse(0,0,12,12,r='#e8304a');q.elipse(0,0,8,8,r='#fbf7ec');q.elipse(0,0,4,4,r='#ffcf3a',borda=False)
    if F.v!='c':
        x={'f':0,'t':8,'l':w*.25}[F.v];q=P.em(x,(b-t)/2-4)
        # caveira com coroa, e dois garfos cruzados
        for s in(-1,1):q.traco([(s*20,13),(-s*20,-11)],4,cor='#dfe6f0',borda=False);[q.pt(-s*20+d*4-2,-15,hexa('#dfe6f0')) for d in(-1,1)]
        q.elipse(0,-3,13,11,r='#fbf7ec',luz='bola');carimbo(q,0,1,['.......','.kk.kk.','.kk.kk.','...k...','.w.w.w.','.wkwkw.'] if n<2 else ['.kk...kk.','.kk...kk.','.kk...kk.','....k....','...k.k...','.........','..wkwkw..','..wkwkw..'],{'k':'#2a2634','w':'#fbf7ec'});q.poli([(-9,-13),(-9,-22),(-4,-17),(0,-24),(4,-17),(9,-22),(9,-13)],r='#ffcf3a',luz='liso')
    # pena
    q=P.em(-w*.86,-t-8,-34);q.curva([(0,6),(-13,-10),(-12,-36),(0,-52),(9,-34),(8,-10)],r='#e8304a',n=6,textura=lambda X,Y:((X+Y*2)%4==0)*-1.3);q.traco([(-1,4),(-2,-42)],4,cor='#ffb0a8',borda=False);q.poli([(-4,4),(4,4),(3,-3),(-3,-3)],r='#ffcf3a')
    if F.v in'ft':
        o=F.g['of'] if F.v=='t' else 0;x=o+(22 if F.v=='f' else 20);P.traco([(-w*.86,-20),(x,-6)],4,cor=K,borda=False);P.traco([(x,-6),(w*.92,-18)],4,cor=K,borda=False);P.curva([(x-13,-13),(x+12,-13),(x+11,6),(x,14),(x-11,6)],r='#2a2634',n=4)
    if F.v=='l':P.curva([(w*.5,-13),(w*.92,-13),(w*.88,8),(w*.62,10)],r='#2a2634',n=4);P.traco([(-w*.7,-18),(w*.5,-8)],4,cor=K,borda=False)
    if F.v in'tl':P.elipse(-w*.3 if F.v=='t' else 0,26,6,7,so=True);P.traco([(-w*.42,20),(-w*.5,28),(-w*.42,34),(-w*.34,28),(-w*.42,20)] if F.v=='t' else [(-6,22),(-12,29),(-6,35),(1,29),(-6,22)],4,cor='#ffcf3a',borda=False)
    F.fx={'brilho':[P.px(w*1.2,b-22),T.px(u,50)]}
S={'competidor':competidor,'chef':chef,'churrasco':churrasco,'pirata':pirata}

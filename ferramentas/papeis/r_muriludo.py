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
S={'competidor':competidor,'chef':chef,'churrasco':churrasco}

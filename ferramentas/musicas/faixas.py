import sys; from comp import *
def acs(M,canal,ins,prog,ritmo,v=.3,cada=4,**k):   # prog: lista de acordes; ritmo: [(batida,duração,força)]
    for c,a in enumerate(prog):
        for t,d,f in ritmo:
            for i,q in enumerate(a.split('+')): M.por(canal,c*cada+t+i*.012,ins(fr(q),d*M.b,v*f,**k))
def biblioteca():   # passo de quem anda na ponta do pé entre estantes
    M=Mesa(92,16); 
    for c in(('baixo',.75,0,0,.05),('pizz',.6,-.35,.18,.35),('caix',.42,.4,.35,.6),('rh',.36,.1,.1,.4),('pad',.16,0,0,.5),('perc',.32,.25,.12,.3),('bum',.5,0,0,.1),('fl',.3,-.15,.3,.6)): M.canal(*c)
    B=['A2:1 -:.5 E3:.5 A2:1 G#2:1','G2:1 -:.5 D3:.5 G2:1 F#2:1','F2:1 -:.5 C3:.5 F2:1 A2:1','E2:1 -:.5 B2:.5 E2:1 G#2:1']
    B2=['D2:1 -:.5 A2:.5 D2:1 F2:1','A2:1 -:.5 E3:.5 A2:1 C3:1','B2:1 -:.5 F2:.5 B2:1 D3:1','E2:1 -:.5 B2:.5 E2:.5 F#2:.5 G#2:1']
    for k,c in enumerate(B*2+B2+B): M.mel('baixo',baixo,c,k*4,.6,.7)
    H=['A3+C4+E4+B4','G3+B3+D4+A4','F3+A3+C4+E4','E3+G#3+D4+F4']; H2=['D3+F3+A3+E4','A3+C4+E4+G4','B3+D4+F4+A4','E3+G#3+D4+F4']
    acs(M,'rh',rhodes,H*2+H2+H,[(1.5,.4,1),(3,.35,.7)],.32); acs(M,'pad',pad,H*2+H2+H,[(0,3.8,1)],.3)
    a='E4:.5 -:.5 A4:.5 C5:.5 B4:.5 -:.5 E4:1 | D4:.5 -:.5 G4:.5 B4:.5 A4:.5 -:.5 D4:1 | C4:.5 -:.5 F4:.5 A4:.5 G4:.5 A4:.5 C5:1 | B4:.5 -:.5 G#4:.5 B4:.5 D5:.5 B4:.5 G#4:1'
    b='E4:.5 -:.5 A4:.5 C5:.5 E5:.5 -:.5 C5:1 | D5:.5 B4:.5 G4:.5 B4:.5 A4:.5 -:.5 D4:1 | C4:.5 F4:.5 A4:.5 C5:.5 E5:.5 D5:.5 C5:1 | B4:.5 G#4:.5 E4:.5 F4:.5 E4:1 -:1'
    M.mel('pizz',corda,a,0,.62,.35,.008,brilho=.45); M.mel('pizz',corda,b,16,.62,.35,.008,brilho=.45); M.mel('pizz',corda,a,48,.62,.35,.008,brilho=.45)
    M.mel('caix',caixinha,'-:2 E6:.5 C6:.5 B5:1 | -:2 D6:.5 B5:.5 A5:1 | -:2 C6:.5 A5:.5 E5:1 | -:2 B5:.5 D6:.5 G#5:1',16,.4); M.mel('caix',caixinha,'A5:.5 E6:.5 C6:1 -:2 | G5:.5 D6:.5 B5:1 -:2 | F5:.5 C6:.5 A5:1 -:2 | E5:.5 B5:.5 G#5:1 -:2',48,.4)
    M.mel('fl',flauta,'F5:1.5 E5:.5 D5:1 A4:1 | C5:1.5 B4:.5 A4:2 | F5:1 E5:.5 D5:.5 F5:1 A5:1 | G#5:1.5 F5:.5 E5:2',32,.4)
    M.rit('perc',aro,.5,'..x...x.'*16,0,.6); M.rit('perc',ganza,.25,'-..-x..-'*32,0,.4); M.rit('bum',bumbo,.5,'x...x..o'*16,0,.6)
    M.fecha('biblioteca',-19)
def horta():   # baião de quem planta alface em telhado
    M=Mesa(106,16)
    for c in(('baixo',.7,0,0,.03),('ac',.42,-.2,.12,.22),('vio',.34,.35,0,.18),('zab',.72,0,0,.08),('tri',.26,.45,0,.12),('mar',.42,.15,.2,.3),('gan',.2,-.4,0,.05)): M.canal(*c)
    P=['G','G','C','G','G','F','C','G','C','G','F','C','G','F','C','G']; V={'G':'G3+B3+D4+F4','C':'G3+C4+E4+A4','F':'A3+C4+F4+A4'}; R_={'G':('G2','D3'),'C':('C3','G2'),'F':('F2','C3')}
    for k,p in enumerate(P):
        a,b=R_[p]; M.mel('baixo',baixo,f'{a}:1.5 {a}:.5 {b}:1.5 {a}:.5',k*4,.65,.8)
    acs(M,'vio',corda,[V[p] for p in P],[(0,.35,.8),(.75,.2,.55),(1.5,.35,1),(2.5,.3,.7),(3.25,.2,.55),(3.5,.35,.9)],.24,brilho=.35)
    a='D5:.5 D5:.25 E5:.25 F5:.5 D5:.5 B4:.75 D5:.25 G4:1 | -:.5 B4:.25 C5:.25 D5:.5 B4:.5 A4:.5 G4:1.5 | E5:.5 E5:.25 F5:.25 G5:.5 E5:.5 C5:.75 E5:.25 A4:1 | B4:.5 D5:.5 F5:.5 D5:.5 B4:.5 A4:.5 G4:1'
    b='G5:.75 F5:.25 D5:.5 F5:.5 G5:.5 D5:.5 B4:1 | A5:.75 G5:.25 F5:.5 C5:.5 A4:1 C5:1 | E5:.5 G5:.5 E5:.5 C5:.5 D5:.5 C5:.5 A4:1 | B4:.5 D5:.25 D5:.25 F5:.5 D5:.5 G4:2'
    M.mel('ac',acordeao,a,0,.5,.85,.006); M.mel('ac',acordeao,b,16,.5,.85,.006); M.mel('ac',acordeao,'G5:2 E5:1 C5:1 | D5:2 B4:2 | C5:1 A4:1 F5:1.5 E5:.5 | E5:1 D5:.5 C5:.5 A4:2',32,.42,.95); M.mel('ac',acordeao,b,48,.5,.85,.006)
    M.mel('mar',marimba,'E5:.5 G5:.5 C5:.5 E5:.5 G5:.5 A5:.5 G5:.5 E5:.5 | D5:.5 F5:.5 B4:.5 D5:.5 G5:.5 F5:.5 D5:.5 B4:.5 | C5:.5 F5:.5 A4:.5 C5:.5 F5:.5 A5:.5 F5:.5 C5:.5 | E5:.5 G5:.5 C5:.5 E5:.5 A5:.5 G5:.5 E5:.5 C5:.5',32,.4); M.mel('mar',marimba,'B4:.5 -:1 D5:.5 F5:.5 -:1.5 | -:4 | C5:.5 -:1 E5:.5 G5:.5 -:1.5 | -:4',0,.35)
    M.rit('zab',bumbo,.5,'x..x...o'*16,0,.95); M.rit('zab',lambda v:aro(v*.35),.5,'..x...x.'*16); M.rit('zab',caixa,.5,'......o.'*16,0,.28)
    M.rit('tri',lambda v:triangulo(v,.022 if v<.4 else .07),.25,'o-xoo-xo'*32,0,.55); M.rit('gan',ganza,.25,'x-o-'*64,0,.6,.01)
    M.fecha('horta',-18)
def ciclofaixa():   # pedalando atrasado: groove de rua com teclado de fliperama
    M=Mesa(116,16)
    for c in(('baixo',.72,0,0,.02),('gt',.25,-.4,.1,.15),('lead',.3,.15,.32,.3),('org',.26,.4,0,.25),('bat',.7,0,0,.07),('cha',.42,.3,0,.03),('sin',.3,-.3,.25,.4)): M.canal(*c)
    P=['Em','Em','G','A']*2+['C','D','Em','Em']+['Em','Em','G','A']; Rz={'Em':'E2','G':'G2','A':'A2','C':'C3','D':'D3'}; V={'Em':'E3+G3+B3+D4','G':'D3+G3+B3+D4','A':'E3+A3+C#4+G4','C':'E3+G3+C4+E4','D':'F#3+A3+D4+E4'}
    oit={'E2':'E3','G2':'G3','A2':'A3','C3':'C4','D3':'D4'}; pas={'E2':'D3','G2':'F#2','A2':'B2','C3':'B2','D3':'C#3'}
    for k,p in enumerate(P): r=Rz[p]; M.mel('baixo',baixo,f'{r}:.75 {r}:.25 -:.5 {oit[r]}:.5 -:.25 {r}:.25 {oit[r]}:.5 {r}:.5 {pas[r]}:.5',k*4,.62,.75,sujo=.8)
    for k,p in enumerate(P):   # guitarra abafada no contratempo
        for t in(.5,1.5,2.5,2.75,3.5):
            for q in V[p].split('+')[1:]: M.por('gt',k*4+t,corda(fr(q)*2,.07*M.b,.3,.8,.08))
    acs(M,'org',orgao,[V[p] for p in P],[(0,1.4,1),(2.5,.9,.8)],.32)
    a='-:.5 B4:.5 D5:.5 E5:.75 D5:.25 B4:.5 A4:.5 G4:.5 | B4:1.5 A4:.25 G4:.25 E4:1 -:1 | -:.5 B4:.5 D5:.5 G5:.75 F#5:.25 D5:.5 B4:1 | C#5:.75 E5:.75 C#5:.5 A4:1 -:1'
    b='-:.5 B4:.5 D5:.5 E5:.75 G5:.25 A5:.5 G5:.5 E5:.5 | D5:.5 E5:.5 D5:.5 B4:.5 E5:1 -:1 | G5:.75 F#5:.25 D5:.5 B4:.5 D5:.5 G4:.5 B4:1 | A4:.5 C#5:.5 E5:.5 G5:.5 F#5:.5 E5:.5 C#5:.5 A4:.5'
    M.mel('lead',quadrada,a,0,.4,.85,vib=.05,duty=.3); M.mel('lead',quadrada,b,16,.4,.85,vib=.05,duty=.3); M.mel('lead',quadrada,b,48,.4,.85,vib=.05,duty=.3)
    M.mel('sin',sino,'E5:1.5 G5:.5 C6:2 | D5:1.5 F#5:.5 A5:2 | G5:1 B5:1 E6:2 | D6:.5 B5:.5 G5:.5 E5:.5 B5:2',32,.34); 
    for t in(3,3.25,11,11.25,35,35.25,59,59.25): M.por('sin',t,sino(fr('B6'),.2,.22))   # trim-trim
    M.rit('bat',bumbo,.25,'x..x..x...x.....'*16,0,.85); M.rit('bat',caixa,.25,'....x.......x..-'*16,0,.75); M.rit('cha',prato,.25,'x-o-x-o-x-o-x-ox'*16,0,.55,.02); M.por('cha',0,prato(.7,.35,5000)); M.por('cha',32,prato(.7,.35,5000))
    for i,t in enumerate((62,62.5,63,63.25,63.5,63.75)): M.por('bat',t,tom(.6,140-i*13))
    M.fecha('ciclofaixa',-17)
def jardim():   # fumacê, vagalume e estátua que olha
    M=Mesa(70,12)
    for c in(('pad',.34,0,0,.6),('coro',.2,.1,0,.8),('sin',.36,.35,.45,.8),('fl',.4,-.15,.3,.8),('baixo',.5,0,0,.1),('gota',.2,-.45,.4,.7),('fo',.12,.4,0,.4),('hp',.3,-.35,.3,.5),('tom',.5,0,0,.4)): M.canal(*c)
    H=['D3+A3+C4+F4','Bb2+A3+D4+F4','G2+Bb3+D4+A4','A2+G3+C#4+E4','D3+A3+C4+F4','Bb2+A3+D4+F4','Eb3+G3+Bb3+D4','A2+G3+C#4+E4','G2+Bb3+D4+F4','C3+Bb3+E4+G4','F2+A3+C4+E4','A2+G3+C#4+F4']
    acs(M,'pad',pad,H,[(0,3.9,1)],.3,corte=700); acs(M,'coro',coro,[h.split('+',2)[2] for h in H],[(0,3.7,1)],.3)
    for k,h in enumerate(H):
        q=h.split('+'); M.mel('baixo',baixo,f'{q[0]}:3 {q[0]}:1',k*4,.5,.95); s=q[1:]+[q[1][:-1]+str(int(q[1][-1])+1)]
        for i,j in enumerate((0,1,2,3,2,1,2,1)): M.por('hp',k*4+i*.5,corda(fr(s[j]),.5*M.b,.4*(1 if i%4==0 else .7),.3,2))
    M.mel('fl',flauta,'A4:1.5 F5:.5 E5:1 D5:1 | D5:2.5 C5:.5 A4:1 | Bb4:1.5 D5:.5 F5:1 E5:1 | E5:3 -:1',0,.42); M.mel('fl',flauta,'Bb4:1 D5:1 G5:1.5 F5:.5 | E5:2 C5:1 Bb4:1 | A4:1 C5:1 E5:1.5 F5:.5 | C#5:2.5 -:1.5',32,.42)
    M.mel('sin',sino,'-:2 D6:.5 A5:.5 F6:1 | -:3 D6:1 | -:2 Bb5:.5 D6:.5 A5:1 | -:2 C#6:.5 E6:.5 G6:1',0,.3); M.mel('sin',sino,'F6:1 D6:.5 A5:.5 C6:2 | F6:1 D6:.5 Bb5:.5 A5:2 | G6:1 D6:.5 Bb5:.5 Eb6:2 | E6:1 C#6:.5 A5:.5 G5:2',16,.36)
    for t in R.uniform(0,48,16): M.por('gota',t,pingo(.5,R.choice([880,1174,1318,1760])))
    for t in range(2,48,4): M.por('fo',t+R.uniform(-.5,.5),folha(1.4))
    for t in range(0,48,8): M.por('tom',t,tom(.6,62)); M.por('tom',t+.75,tom(.35,62))
    M.fecha('jardim',-20)
def refugio():   # bossa de boteco dentro de uma raiz
    M=Mesa(84,16)
    for c in(('vio',.5,-.15,0,.22),('baixo',.6,0,0,.05),('fl',.34,.3,.15,.45),('rh',.24,.35,0,.35),('perc',.26,-.35,0,.12),('esc',.16,.2,0,.05),('ac',.2,-.3,.1,.35)): M.canal(*c)
    V={'C':('C3','G2','E3+B3+D4+G4'),'A7':('A2','E3','G3+C#4+E4+Bb4'),'Dm':('D3','A2','F3+C4+E4+A4'),'G7':('G2','D3','F3+B3+E4+A4'),'Em':('E3','B2','G3+D4+F#4+B4'),'F':('F2','C3','E3+A3+C4+G4'),'Fm':('F2','C3','Eb3+Ab3+C4+G4'),'D7':('D3','A2','F#3+C4+E4+A4')}
    P=['C','A7','Dm','G7','C','A7','Dm','G7','F','Fm','Em','A7','D7','G7','C','G7']
    for k,p in enumerate(P):
        a,b,h=V[p]; M.mel('baixo',baixo,f'{a}:1.5 {b}:.5 {b}:1.5 {a}:.5',k*4,.55,.85)
        for t,f in((0,.8),(1,.7),(1.75,1),(2.5,.8),(3.5,.9)) if k%2 else ((0,.9),(.75,.8),(1.5,1),(2.5,.8),(3.25,.7)):
            for i,q in enumerate(h.split('+')): M.por('vio',k*4+t+i*.01+R.normal(0,.008),corda(fr(q),.55*M.b,.3*f,.3,.3))
    M.mel('fl',flauta,'-:1 G4:.5 B4:.5 D5:1.5 B4:.5 | C#5:1 E5:.5 G5:1 -:1.5 | -:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 | B4:1.5 A4:.5 G4:1 -:1 | -:1 G4:.5 B4:.5 D5:1 E5:1 | G5:1.5 E5:.5 C#5:1 -:1 | A5:.75 G5:.25 F5:.5 E5:.5 D5:1 C5:1 | B4:2.5 -:1.5',0,.4,.9,.01)
    M.mel('ac',acordeao,'A4:1.5 C5:.5 E5:2 | Ab4:1.5 C5:.5 Eb5:2 | D5:1 B4:1 G4:2 | C#5:1 E5:1 G5:2',32,.38); M.mel('fl',flauta,'F#5:1 E5:.5 D5:.5 C5:1 A4:1 | B4:1 D5:.5 E5:.5 F5:1 D5:1 | E5:1.5 D5:.5 B4:.5 G4:1.5 | -:4',48,.4,.9,.01)
    acs(M,'rh',rhodes,[V[p][2] for p in P],[(0,3,.8)],.26)
    M.rit('perc',aro,.5,'x..x..x...x..x..'*8,0,.5); M.rit('esc',ganza,.25,'x-o-'*64,0,.6,.015); M.rit('baixo',lambda v:bumbo(v*.3),.5,'x..xx..x'*16)
    M.fecha('refugio',-20)
def luta():   # pancadaria de masmorra: guitarra, órgão e agogô
    M=Mesa(150,24)
    for c in(('gE',.2,-.7,0,.08),('gD',.2,.7,0,.08),('baixo',.6,0,0,.02),('org',.24,.3,0,.25),('lead',.36,0,.24,.3),('bat',.8,0,0,.07),('cha',.36,.3,0,.04),('ago',.16,-.45,0,.15),('cor',.2,0,0,.5)): M.canal(*c)
    Rf={'E':'E2:.5 E2:.25 E2:.25 G2:.5 E2:.5 A2:.5 E2:.5 Bb2:.25 A2:.25 G2:.5','C':'C3:.5 C3:.25 C3:.25 E3:.5 C3:.5 D3:.5 C3:.5 D3:.25 C3:.25 B2:.5','A':'A2:.5 A2:.25 A2:.25 C3:.5 A2:.5 D3:.5 A2:.5 Eb3:.25 D3:.25 C3:.5','B':'B2:.5 B2:.5 B2:.5 B2:.5 D3:.5 D3:.5 D#3:.5 D#3:.5'}
    P='E E E E A A E E C C E E'.split()+'C C D D E E C C D D B B'.split(); Rf['D']='D3:.5 D3:.25 D3:.25 F#3:.5 D3:.5 E3:.5 D3:.5 E3:.25 D3:.25 A2:.5'
    for k,p in enumerate(P):
        for g in('gE','gD'): M.mel(g,guitarra,Rf[p],k*4,.5,.8,.006)
        M.mel('baixo',baixo,Rf[p],k*4,.55,.85,sujo=1.4)
    V={'E':'E4+G4+B4','A':'E4+A4+C5','C':'E4+G4+C5','D':'F#4+A4+D5','B':'F#4+A4+B4+D#5'}; acs(M,'org',orgao,[V[p] for p in P],[(0,.5,1),(1.5,.4,.8),(3,.5,.9)],.4)
    a='E5:.5 G5:.5 A5:.5 Bb5:.5 A5:.5 G5:.5 E5:1 | -:.5 E5:.5 G5:.5 E5:.5 D5:.5 B4:.5 E5:1'
    M.mel('lead',quadrada,a,8,.4,.85,vib=.06,duty=.35); M.mel('lead',quadrada,'A5:.5 C6:.5 D6:.5 Eb6:.5 D6:.5 C6:.5 A5:1 | -:.5 A5:.5 C6:.5 A5:.5 G5:.5 E5:.5 A5:1',16,.4,.85,vib=.06,duty=.35); M.mel('lead',quadrada,a+' | G5:1 E5:.5 G5:.5 C6:1.5 B5:.5 | A5:.5 G5:.5 E5:.5 G5:.5 E5:2 | B4:.5 E5:.5 G5:.5 B5:.5 Bb5:.5 A5:.5 G5:.5 E5:.5 | E5:3 -:1',24,.4,.85,vib=.06,duty=.35)
    M.mel('lead',serra,'E5:2 G5:2 | C6:3 B5:1 | A5:2 F#5:2 | D5:3 E5:1 | G5:2 B5:2 | E6:3 D6:1 | C6:2 G5:2 | E5:3 G5:1 | F#5:2 A5:2 | D6:3 C6:1 | B5:2 F#5:2 | D#5:2 F#5:1 A5:1',48,.42,.95,corte=2600)
    acs(M,'cor',coro,[V[p] for p in P[12:]],[],.3)
    for k,p in enumerate(P[12:]):
        for q in V[p].split('+'): M.por('cor',48+k*4,coro(fr(q),3.8*M.b,.4))
    M.rit('bat',bumbo,.5,'x.xx..x.'*12+'xx.xx.x.'*12,0,.9); M.rit('bat',caixa,.5,'..x...x.'*24,0,.9); M.rit('cha',prato,.5,'xoxoxoxo'*24,0,.6)
    for t in(0,24,48,64,80): M.por('cha',t,prato(1,.4,4500))
    for s in(20,44,92): 
        for i in range(8): M.por('bat',s+2+i*.25,tom(.75,150-i*10))
    for t,f in((0,900),(1,900),(1.5,1340),(2.5,900),(3,1340)):
        for k in range(12): M.por('ago',k*4+t,fm(f,.05,.6,2.7,1.4,.08,.001,0,.4,.1))
    M.fecha('luta_torre',-16)
def chefe():   # o dono da verde: dub pesado, órgão de igreja e coral indignado
    M=Mesa(138,24)
    for c in(('gE',.18,-.7,0,.1),('gD',.18,.7,0,.1),('baixo',.72,0,0,.03),('org',.34,0,0,.45),('cor',.3,0,0,.6),('lead',.32,.1,.3,.35),('bat',.85,0,0,.1),('cha',.34,.3,0,.05),('sk',.22,-.35,.45,.3),('sin',.3,.3,0,.7)): M.canal(*c)
    P=['Cm','Cm','Ab','G','Cm','Cm','Db','G']+['Fm','Cm','Ab','G','Fm','Cm','Db','G']+['Cm','Bb','Ab','G','Cm','Bb','Db','G']
    V={'Cm':'C4+Eb4+G4','Ab':'C4+Eb4+Ab4','G':'B3+D4+G4','Db':'Db4+F4+Ab4','Fm':'C4+F4+Ab4','Bb':'D4+F4+Bb4'}; Rz={'Cm':'C2','Ab':'Ab2','G':'G2','Db':'Db2','Fm':'F2','Bb':'Bb2'}
    for k,p in enumerate(P):
        r=Rz[p]; o=r[:-1]+str(int(r[-1])+1)
        if 8<=k<16: M.mel('baixo',baixo,f'{r}:1.5 {o}:.5 -:.5 {r}:.5 {o}:.5 {r}:.5',k*4,.65,.9,sujo=.6)   # dub
        else:
            L=f'{r}:.5 {r}:.25 {r}:.25 {r}:.5 {o}:.5 {r}:.5 {r}:.25 {r}:.25 {o}:.5 {r}:.5'; M.mel('baixo',baixo,L,k*4,.6,.85,sujo=1.4); ga={'C2':'C3','Db2':'Db3'}.get(r,r); Lg=f'{ga}:.5 {ga}:.25 {ga}:.25 {ga}:.5 -:.5 {ga}:.5 {ga}:.25 {ga}:.25 {ga}:1'; [M.mel(g,guitarra,Lg,k*4,.5,.75,.006) for g in('gE','gD')]
        for q in V[p].split('+'):
            M.por('org',k*4,orgao(fr(q),3.8*M.b,.34)); 
            if k<8 or k>=16: M.por('cor',k*4,coro(fr(q),(.5 if k%4==3 else 3.6)*M.b,.42))
            if 8<=k<16: [M.por('sk',k*4+t,orgao(fr(q)*2,.16*M.b,.5)) for t in(1,3)]
    M.mel('lead',serra,'C5:1.5 D5:.5 Eb5:1 G5:1 | F#5:1.5 G5:.5 Eb5:2 | C5:1.5 D5:.5 Eb5:1 Ab5:1 | G5:2 F5:1 D5:1 | C5:1.5 D5:.5 Eb5:1 G5:1 | C6:1.5 B5:.5 G5:2 | Ab5:1.5 F5:.5 Db5:1 F5:1 | G5:1 D5:1 B4:2',0,.42,.95,corte=2400)
    M.mel('lead',quadrada,'-:1 C5:.5 F5:.5 Ab5:.75 G5:.75 F5:.5 | Eb5:1 C5:.5 Eb5:.5 G5:2 | -:1 Ab5:.5 G5:.5 Eb5:.75 C5:.75 Eb5:.5 | D5:2 B4:1 -:1 | -:1 C5:.5 F5:.5 Ab5:.75 C6:.75 Ab5:.5 | G5:1 Eb5:.5 C5:.5 Eb5:2 | F5:1 Ab5:.5 Db6:.5 C6:.5 Ab5:.5 F5:1 | G5:.5 F5:.5 D5:.5 B4:.5 G4:2',32,.4,.85,vib=.07,duty=.4)
    M.mel('lead',serra,'Eb5:1 G5:1 C6:2 | D6:1.5 C6:.5 Bb5:2 | Eb6:1.5 D6:.5 C6:1 Ab5:1 | B5:2 G5:2 | Eb5:1 G5:1 C6:2 | D6:1.5 Eb6:.5 F6:2 | F6:1 Db6:1 Ab5:1 F5:1 | G5:1 B5:1 D6:2',64,.42,.95,corte=2800)
    M.rit('bat',bumbo,.5,'xxx.xxx.'*8+'x......o'*4+'x...x..o'*4+'xxxxxxxx'*8,0,.9); M.rit('bat',caixa,.5,('..x...x.'*8)+('....x...'*8)+('..x...x.'*8),0,.95); M.rit('cha',prato,.5,'xoxoxoxo'*8+'.x.x.x.x'*8+'xoxoxoxo'*8,0,.6)
    for t in(0,16,32,64,80): M.por('cha',t,prato(1,.45,4300)); M.por('sin',t,sino(fr('C4'),3,.55))
    for s in(28,60,92):
        for i in range(8): M.por('bat',s+2+i*.25,tom(.8,140-i*10))
    M.fecha('luta_chefe',-16)
# ---- as sete da v48: cada lugar com a sua ----
def casa():   # domingo na casa do Gordão: chinelo, café e nenhuma pressa
    M=Mesa(94,16)
    for c in(('baixo',.66,0,0,.03),('rh',.34,-.25,.06,.25),('ass',.34,.2,.18,.4),('mar',.36,.4,.12,.25),('vio',.3,-.4,0,.18),('bat',.46,0,0,.08),('esc',.2,.3,0,.05)): M.canal(*c)
    V={'F':('F2','C3','A3+C4+D4+G4'),'Dm':('D3','A2','F3+A3+C4+E4'),'Gm':('G2','D3','F3+Bb3+D4+A4'),'C7':('C3','G2','E3+Bb3+D4+A4'),'Bb':('Bb2','F3','F3+A3+D4+F4'),'Bbm':('Bb2','F3','F3+Ab3+Db4+G4'),'Am':('A2','E3','E3+G3+C4+E4'),'D7':('D3','A2','F#3+C4+E4+A4')}
    P='F Dm Gm C7 F Dm Gm C7 Bb Bbm Am D7 Gm C7 F C7'.split()
    for k,p in enumerate(P): a,b,h=V[p]; M.mel('baixo',baixo,f'{a}:1 -:.67 {a}:.33 {b}:1 {a}:.67 {b}:.33',k*4,.6,.8)
    acs(M,'rh',rhodes,[V[p][2] for p in P],[(0,.6,.7),(1.67,.3,1),(3,.5,.7)],.3); acs(M,'vio',corda,[V[p][2] for p in P],[(.67,.25,.6),(2.67,.3,.8)],.24,brilho=.3)
    a='C5:.67 D5:.33 F5:1 -:.67 A5:.33 G5:1 | F5:.67 D5:.33 C5:1 -:2 | Bb4:.67 D5:.33 F5:1 G5:.67 F5:.33 D5:1 | E5:1.67 C5:.33 -:2'
    b='C5:.67 D5:.33 F5:1 -:.67 A5:.33 C6:1 | A5:.67 F5:.33 D5:1 -:2 | Bb5:.67 A5:.33 G5:.67 F5:.33 D5:1 E5:1 | G5:1 E5:.67 C5:.33 -:2'
    M.mel('ass',flauta,a,0,.42,.85,.01); M.mel('ass',flauta,b,16,.42,.85,.01)
    M.mel('mar',marimba,'D5:.67 F5:.33 A5:.67 F5:.33 D5:1 F5:1 | Db5:.67 F5:.33 Ab5:.67 F5:.33 G5:2 | C5:.67 E5:.33 G5:.67 E5:.33 C5:1 E5:1 | F#5:.67 A5:.33 C6:1 A5:2',32,.45); M.mel('ass',flauta,'Bb5:1 A5:.67 G5:.33 F5:1 D5:1 | E5:1 G5:.67 Bb5:.33 A5:2 | F5:3 -:1 | -:4',48,.42,.9,.01)
    M.mel('mar',marimba,'-:3 C6:.33 A5:.33 F5:.34 | -:4 | -:3 D6:.33 Bb5:.33 G5:.34 | -:4',0,.35)
    for k in range(16):
        for t,f in((0,.9),(1.67,.45),(2,.7)): M.por('bat',k*4+t,bumbo(f*.8))
        for t in(1,3): M.por('bat',k*4+t,aro(.55))
        for t,f in((0,.6),(.67,.35),(1,.9),(1.67,.4),(2,.6),(2.67,.35),(3,.9),(3.67,.45)): M.por('esc',k*4+t,ganza(f))
    for t in(30,30.67,62,62.67): M.por('bat',t,caixa(.3))
    M.fecha('casa',-19)
def clinica():   # sala de espera: música de elevador que está escondendo alguma coisa
    M=Mesa(108,16)
    for c in(('baixo',.6,0,0,.04),('vib',.4,-.2,.2,.5),('org',.2,.3,0,.3),('caix',.34,.4,.3,.5),('bip',.16,-.5,.25,.2),('bat',.36,0,0,.08),('esc',.18,.2,0,.05),('pad',.13,0,0,.5)): M.canal(*c)
    V={'D':('D3','A2','F#3+A3+B3+E4'),'B7':('B2','F#2','A3+D#4+F#4'),'Em':('E3','B2','G3+B3+D4+F#4'),'A7':('A2','E3','G3+C#4+F#4'),'Eb':('Eb3','Bb2','G3+Bb3+D4+F4'),'Gm':('G2','D3','G3+Bb3+D4'),'Dd':('D3','G#2','F3+G#3+B3+D4')}
    P='D B7 Em A7 D B7 Em Eb Gm A7 D B7 Dd Dd Eb A7'.split()
    for k,p in enumerate(P): a,b,h=V[p]; M.mel('baixo',baixo,f'{a}:1.5 {a}:.5 {b}:1.5 {b}:.5',k*4,.55,.6)
    acs(M,'org',orgao,[V[p][2] for p in P],[(.5,.3,.8),(1.5,.3,.6),(3,.4,.8)],.34); acs(M,'pad',pad,[V[p][2] for p in P],[(0,3.7,1)],.3)
    a='F#5:.5 A5:.5 -:.5 F#5:.5 E5:.5 C#5:.5 D5:1 | D#5:.5 F#5:.5 -:.5 A5:.5 G5:.5 F#5:.5 D#5:1 | G5:.5 B5:.5 -:.5 G5:.5 F#5:.5 E5:.5 D5:1 | C#5:.5 E5:.5 G5:.5 F#5:.5 E5:1 -:1'
    b='F#5:.5 A5:.5 -:.5 F#5:.5 E5:.5 C#5:.5 D5:1 | D#5:.5 F#5:.5 A5:.5 C6:.5 B5:.5 A5:.5 F#5:1 | G5:.5 B5:.5 D6:.5 B5:.5 G5:1 -:1 | F5:.5 D5:.5 Bb4:.5 D5:.5 G5:1 -:1'
    M.mel('vib',sino,a,0,.42,.6); M.mel('vib',sino,b,16,.42,.6)
    M.mel('caix',caixinha,'Bb5:1 A5:.5 G5:.5 D5:2 | C#6:1 B5:.5 A5:.5 E5:2 | F#6:1 E6:.5 C#6:.5 A5:2 | D#6:.5 C6:.5 A5:.5 F#5:.5 B5:2',32,.4)
    M.mel('caix',caixinha,'D6:1 B5:1 G#5:1 F5:1 | D6:.5 B5:.5 G#5:.5 F5:.5 D5:2 | Eb5:.5 G5:.5 Bb5:.5 D6:.5 F6:1 -:1 | E6:.5 C#6:.5 A5:.5 G5:.5 A5:1 -:1',48,.42)
    for t in range(0,64,2): M.por('bip',t+.02,fm(fr('A5'),.07,.5,1,0,.3,.002,1,.03,.01))   # monitor do coração
    for t in(54,54.5,55): M.por('bip',t,fm(fr('A5'),.07,.6,1,0,.3,.002,1,.03,.01))
    M.rit('bat',bumbo,.5,'x...x...'*16,0,.6); M.rit('bat',aro,.5,'..x..x.o'*16,0,.45); M.rit('esc',ganza,.25,'x-o-x-o-'*32,0,.55)
    M.fecha('clinica',-20)
def country():   # bar country da Arena: banjo, bota batendo no assoalho e sanfona que se acha violino
    M=Mesa(124,16)
    for c in(('baixo',.68,0,0,.03),('ban',.4,-.35,0,.15),('vio',.3,.35,0,.12),('fid',.3,.15,.12,.3),('pe',.6,0,0,.12),('pal',.3,.25,0,.2),('ac',.2,-.1,.05,.25)): M.canal(*c)
    V={'G':('G2','D3','B3+D4+G4','G4 B4 D5 G5'),'C':('C3','G2','C4+E4+G4','G4 C5 E5 G5'),'D':('D3','A2','A3+D4+F#4','F#4 A4 D5 F#5'),'Em':('E3','B2','B3+E4+G4','G4 B4 E5 G5')}
    P='G G C G G Em D D G G C G Em C D G'.split()
    for k,p in enumerate(P):
        a,b,h,q=V[p]; q=q.split(); M.mel('baixo',baixo,f'{a}:1 -:1 {b}:1 -:1',k*4,.65,.7)
        for i,j in enumerate((0,1,3,0,2,3,1,3,0,1,3,0,2,1,3,2)): M.por('ban',k*4+i*.25,corda(fr(q[j]),.2*M.b,.42*(1.2 if i%4==0 else .8),.95,.35,.985))
    acs(M,'vio',corda,[V[p][2] for p in P],[(1,.3,.9),(3,.3,.9),(3.5,.2,.5)],.26,brilho=.5)
    a='B4:.5 D5:.5 G5:1 G5:.5 A5:.5 G5:.5 E5:.5 | D5:1.5 B4:.5 D5:1 -:1 | E5:.5 G5:.5 A5:1 G5:.5 E5:.5 C5:1 | B4:.5 C5:.5 D5:1 G4:1 -:1'
    b='B4:.5 D5:.5 G5:1 B5:.5 A5:.5 G5:.5 D5:.5 | E5:1.5 G5:.5 B5:1 G5:1 | A5:.5 G5:.5 F#5:.5 E5:.5 D5:1 A4:1 | D5:.5 E5:.5 F#5:.5 A5:.5 D5:2'
    fd=lambda f,d,v=1:serra(f,d,v,3200,.04,.3,.12,2,.85,.4)
    M.mel('fid',fd,a,0,.4,.9,.008); M.mel('fid',fd,b,16,.4,.9,.008); M.mel('fid',fd,'B5:1 A5:.5 G5:.5 A5:.5 B5:.5 G5:1 | D5:.5 E5:.5 G5:1 B5:2 | C6:1 B5:.5 A5:.5 G5:1 E5:1 | G5:.5 A5:.5 B5:1 G5:2 | G5:1.5 B5:.5 E5:2 | E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 | A5:.5 B5:.5 A5:.5 F#5:.5 D5:1 F#5:1 | G5:1 D5:.5 B4:.5 G4:2',32,.4,.9,.008)
    M.mel('ac',acordeao,'D4+G4+B4:4 | D4+G4+B4:4 | E4+G4+C5:4 | D4+G4+B4:4 | E4+G4+B4:4 | E4+G4+C5:4 | D4+F#4+A4:4 | D4+G4+B4:4',32,.24)
    M.rit('pe',lambda v:bumbo(v,60,.12),1,'xoxo'*16,0,.85); M.rit('pal',caixa,.5,'..x...x.'*16,0,.4); M.rit('pal',lambda v:ganza(v),.25,'x-o-'*64,0,.4)
    for t in(31,63): M.por('pal',t,caixa(.5)); M.por('pal',t+.5,caixa(.6))
    M.fecha('country',-17)
def feira():   # Feira do Rolo: tudo cochichado, em uma escala que ninguém declarou
    M=Mesa(100,16)
    for c in(('baixo',.52,0,0,.04),('ac',.36,.15,.15,.35),('ala',.68,-.25,.12,.3),('fl',.42,.3,.3,.5),('dar',.62,0,0,.12),('tri',.18,.5,0,.2),('pad',.14,0,0,.6),('gan',.18,-.4,0,.06)): M.canal(*c)
    P='D D Eb D D D Cm D Gm Gm D D Eb Cm D D'.split(); V={'D':('D3','A2','F#3+A3+D4'),'Eb':('Eb3','Bb2','G3+Bb3+Eb4'),'Cm':('C3','G2','G3+C4+Eb4'),'Gm':('G2','D3','G3+Bb3+D4')}
    for k,p in enumerate(P): a,b,h=V[p]; M.mel('baixo',baixo,f'{a}:1 -:.5 {a}:.5 {b}:1 {a}:.5 {b}:.5',k*4,.62,.7)
    acs(M,'pad',pad,[V[p][2] for p in P],[(0,3.8,1)],.3,corte=800); acs(M,'ac',acordeao,[V[p][2] for p in P],[(1.5,.3,.7),(3,.3,.9),(3.5,.2,.6)],.3)
    a='D5:.5 Eb5:.25 D5:.25 C5:.5 D5:.5 F#5:.5 Eb5:.5 D5:1 | -:.5 A4:.5 Bb4:.5 C5:.5 D5:1.5 -:.5 | Eb5:.5 G5:.25 F#5:.25 Eb5:.5 D5:.5 Eb5:.5 C5:.5 Bb4:1 | A4:.5 Bb4:.25 A4:.25 G4:.5 F#4:.5 D4:2'
    b='A5:.5 Bb5:.25 A5:.25 G5:.5 F#5:.5 G5:.5 F#5:.5 Eb5:1 | -:.5 D5:.5 F#5:.5 A5:.5 A5:1 F#5:1 | Eb5:.5 F5:.25 Eb5:.25 D5:.5 C5:.5 D5:.5 Eb5:.5 G5:1 | F#5:.5 G5:.25 F#5:.25 Eb5:.5 D5:.5 D5:2'
    al=lambda f,d,v=1:corda(f,d,v,.7,.5,.992)
    M.mel('ala',al,a,0,.55,.5,.008); M.mel('ala',al,b,16,.55,.5,.008); M.mel('fl',flauta,'Bb4:1.5 C5:.5 D5:2 | G5:1.5 F5:.5 D5:2 | F#5:1 G5:.5 F#5:.5 Eb5:1 D5:1 | C5:.5 D5:.5 Eb5:.5 C5:.5 D5:2',32,.42,.95,.01); M.mel('ala',al,'Eb5:.5 D5:.5 Eb5:.5 G5:.5 Bb5:1 G5:1 | G5:.5 F5:.5 Eb5:.5 D5:.5 C5:1 Eb5:1 | D5:.5 Eb5:.5 F#5:.5 G5:.5 A5:.5 G5:.5 F#5:.5 Eb5:.5 | D5:1 A4:1 D4:2',48,.55,.5,.008)
    M.mel('fl',flauta,'-:3 A5:.5 F#5:.5 | -:4 | -:3 G5:.5 Eb5:.5 | -:4',16,.32,.8,.01)
    for k in range(16):
        for t,f,h in((0,1,78),(.75,.5,150),(1,.45,150),(1.5,.9,78),(2,.55,150),(3,.8,150),(3.5,.45,150)): M.por('dar',k*4+t,tom(f*.85,h))
    M.rit('tri',triangulo,.5,'..x...x.'*16,0,.5); M.rit('gan',ganza,.25,'x--ox--o'*32,0,.5)
    M.fecha('feira',-19)
def acampamento():   # violão, fogo estalando e gente que jura que não é gótica
    M=Mesa(78,12)
    for c in(('vio',.5,-.2,0,.25),('vio2',.32,.4,.08,.35),('baixo',.52,0,0,.05),('gai',.26,.1,.2,.45),('coro',.13,0,0,.7),('fogo',.2,.25,0,.05),('pe',.34,0,0,.15),('sin',.16,-.4,.4,.7)): M.canal(*c)
    V={'Em':('E2','E3 B3 E4 G4'),'C':('C3','G3 C4 E4 G4'),'G':('G2','D3 B3 D4 G4'),'D':('D3','A3 D4 F#4 A4'),'Am':('A2','E3 A3 C4 E4'),'B7':('B2','F#3 A3 D#4 F#4')}
    P='Em C G D Em C Am B7 G D C B7'.split()
    for k,p in enumerate(P):
        r,q=V[p]; q=q.split(); M.mel('baixo',baixo,f'{r}:2.5 {r}:1.5',k*4,.5,.9)
        for i,j in enumerate((0,1,2,3,2,1,2,1)): M.por('vio',k*4+i*.5+R.normal(0,.008),corda(fr(q[j]),.7*M.b,.42*(1.15 if i in(0,4) else .8),.38,1.4))
        for t in(1,3): [M.por('vio2',k*4+t+i*.015,corda(fr(x),.5*M.b,.22,.5,.6)) for i,x in enumerate(q[1:])]
        if k>=4: [M.por('coro',k*4,coro(fr(x),3.6*M.b,.35)) for x in q[1:]]
    ga=lambda f,d,v=1:acordeao(f,d,v)*.9
    M.mel('gai',ga,'B4:1.5 D5:.5 E5:2 | G5:1 E5:.5 D5:.5 C5:2 | B4:1 D5:1 G4:1.5 A4:.5 | A4:3 -:1',0,.4,.95,.012); M.mel('gai',ga,'E5:1.5 G5:.5 B5:2 | A5:1 G5:.5 E5:.5 G5:2 | E5:1 C5:1 A4:1.5 C5:.5 | B4:1 D#5:1 F#5:1 -:1',16,.4,.95,.012); M.mel('gai',ga,'G5:1.5 B5:.5 D5:2 | F#5:1.5 A5:.5 D5:2 | E5:1 G5:1 C5:1 E5:1 | D#5:2 B4:2',32,.4,.95,.012)
    M.mel('sin',sino,'-:2 E6:1 B5:1 | -:4 | -:2 D6:1 G5:1 | -:4',16,.28)
    for t in R.uniform(0,48,150): M.por('fogo',t,hp(R.normal(0,1,int(SR*R.uniform(.004,.016))),1500)*R.uniform(.15,.8))
    M.rit('pe',lambda v:bumbo(v,58,.14),1,'x.o.'*12,0,.6); M.rit('pe',lambda v:tom(v*.5,150),1,'.o.o'*12,0,.7)
    M.fecha('acampamento',-20)
def topo():   # o alto da torre: vento, órgão e o rei esperando
    M=Mesa(72,12)
    for c in(('org',.32,0,0,.6),('coro',.26,.1,0,.8),('baixo',.56,0,0,.1),('sin',.34,-.3,.35,.8),('tam',.6,0,0,.35),('ven',.16,.2,0,.4),('fl',.3,.2,.3,.7),('hp',.3,-.35,.25,.5)): M.canal(*c)
    H=['C3+G3+C4+Eb4','C3+G3+C4+Eb4','Ab2+Ab3+C4+Eb4','G2+G3+B3+D4','F2+Ab3+C4+F4','C3+G3+C4+Eb4','Db3+Ab3+Db4+F4','G2+G3+B3+F4','Ab2+Ab3+C4+Eb4','Bb2+Bb3+D4+F4','C3+G3+C4+Eb4','G2+G3+B3+D4']
    acs(M,'org',orgao,H,[(0,3.9,1)],.3); acs(M,'coro',coro,[h.split('+',1)[1] for h in H],[(0,3.7,1)],.36)
    for k,h in enumerate(H):
        q=h.split('+'); M.mel('baixo',baixo,f'{q[0]}:3 {q[0]}:.5 {q[0]}:.5',k*4,.55,.95); s=q[1:]+[q[1][:-1]+str(int(q[1][-1])+1)]
        for i,j in enumerate((0,1,2,3,2,1,0,1)): M.por('hp',k*4+i*.5,corda(fr(s[j]),.5*M.b,.4*(1 if i%4==0 else .65),.35,1.8))
    # O começo do tema do chefe, bem devagar: quem lutar com ele vai reconhecer.
    M.mel('fl',flauta,'C5:1.5 D5:.5 Eb5:1 G5:1 | F#5:1.5 G5:.5 Eb5:2 | C5:1.5 D5:.5 Eb5:1 Ab5:1 | G5:3 -:1',0,.42); M.mel('fl',flauta,'Ab5:1.5 F5:.5 C5:2 | Eb5:1.5 D5:.5 C5:2 | Db5:1 F5:1 Ab5:1 F5:1 | G5:2 B4:2',16,.42); M.mel('fl',flauta,'C6:1.5 Bb5:.5 Ab5:2 | Bb5:1.5 Ab5:.5 F5:2 | G5:1 Eb5:1 C5:2 | D5:2 B4:1 -:1',32,.42)
    M.mel('sin',sino,'C5:4 | -:4 | C5:4 | G4:4 | F4:4 | C5:4 | Db5:4 | G4:4 | Ab4:4 | Bb4:4 | C5:4 | G4:4',0,.34)
    M.rit('tam',lambda v:tom(v,58),.5,'x.....o.x.......'*6,0,.9); 
    for t in(28,46): [M.por('tam',t+i*.25,tom(.35+i*.06,62)) for i in range(8)]
    for t in range(0,48,3): M.por('ven',t+R.uniform(0,1.5),np.concatenate([folha(1)]*1)*1.2); 
    n=M.n; v=bp(R.normal(0,1,n),250,900)*(.5+.5*np.sin(2*np.pi*np.arange(n)/n*5))*.8; M.x['ven']+=v
    M.fecha('topo',-19)
def centro():   # Centro de madrugada: samba-rock de quem perdeu o último metrô
    M=Mesa(102,16)
    for c in(('baixo',.62,0,0,.03),('gt',.34,-.4,.06,.15),('rh',.32,.3,.1,.3),('met',.5,0,.15,.3),('fl',.44,.2,.25,.4),('bat',.66,0,0,.08),('cha',.34,.3,0,.04),('cui',.18,-.3,.1,.2)): M.canal(*c)
    V={'Am':('A2','E3','G3+C4+E4+B4'),'D7':('D3','A2','F#3+C4+E4+A4'),'F':('F2','C3','A3+C4+D4+G4'),'E7':('E2','B2','G#3+D4+G4'),'Dm':('D3','A2','F3+A3+C4+E4'),'C':('C3','G2','E3+G3+A3+D4')}
    P='Am D7 Am D7 Am D7 F E7 Dm C F E7 Am D7 F E7'.split()
    for k,p in enumerate(P):
        a,b,h=V[p]; o=a[:-1]+str(int(a[-1])+1); M.mel('baixo',baixo,f'{a}:.75 {a}:.25 -:.5 {o}:.25 {a}:.25 -:.25 {b}:.5 {o}:.25 {b}:.5 {a}:.5',k*4,.64,.75,sujo=.5)
        for t,f in((.5,.9),(.75,.5),(1.5,1),(2.25,.7),(2.5,.9),(3.25,.6),(3.5,1)): [M.por('gt',k*4+t+i*.006,corda(fr(x)*2,.08*M.b,.28*f,.75,.1)) for i,x in enumerate(h.split('+')[1:])]
    acs(M,'rh',rhodes,[V[p][2] for p in P],[(0,1.2,.9),(2.5,.8,.7)],.32)
    mt=lambda f,d,v=1:serra(f,d,v,2600,.03,.35,.1,3,.8,.3)
    r='-:.5 E5:.25 G5:.25 A5:.5 -:.5 C6:.5 A5:.25 G5:.25 E5:1 | -:.5 D5:.25 E5:.25 F#5:.5 -:.5 A5:.5 F#5:.5 -:1'
    M.mel('met',mt,r,0,.38,.7,.006); M.mel('met',mt,r,16,.38,.7,.006); M.mel('met',mt,r,48,.38,.7,.006)
    M.mel('fl',flauta,'A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 | F#4:.5 A4:.5 C5:1 B4:.5 A4:.5 F#4:1 | A4:.5 C5:.5 E5:1 G5:.5 E5:.5 C5:1 | D5:.5 C5:.5 B4:1 G#4:1 -:1',16,.36,.9,.01)
    M.mel('fl',flauta,'F5:1 E5:.5 D5:.5 A5:2 | G5:1 E5:.5 D5:.5 C5:2 | A5:1 G5:.5 E5:.5 F5:1 C5:1 | B4:.5 D5:.5 G#5:1 E5:2',32,.4,.95,.01); M.mel('met',mt,'A5:.5 -:.5 A5:.25 G5:.25 E5:.5 C5:1 E5:1 | G#5:.5 -:.5 G#5:.25 B5:.25 E5:.5 D5:1 B4:1',56,.36,.7,.006)
    M.rit('bat',bumbo,.25,'x..x..x...x.x...'*16,0,.85); M.rit('bat',caixa,.25,'....x..-.-..x...'*16,0,.6); M.rit('cha',prato,.25,'x-o-x-o-x-o-x-ox'*16,0,.5,.03); M.rit('cha',ganza,.25,'x-ox-ox-'*32,0,.4)
    for k in range(0,16,2):
        for t,f0,f1 in((1.5,520,760),(2,760,560),(3.25,520,820)): n=int(.16*SR); u=np.arange(n)/SR; M.por('cui',k*4+t,np.tanh(2*np.sin(2*np.pi*(f0*u+(f1-f0)*u*u/.32)))*np.sin(np.pi*u/.16)*.5)
    M.por('cha',0,prato(.6,.35,5000)); M.por('cha',32,prato(.6,.35,5000)); [M.por('bat',63+i*.25,tom(.6,150-i*15)) for i in range(4)]
    M.fecha('centro',-17)
def templo():   # coral de quem leva o boldo muito a sério
    M=Mesa(69,16)
    for c in(('sop',.5,.22,.1,.75),('alt',.36,-.3,.05,.7),('ten',.36,.3,.05,.7),('bas',.46,-.1,0,.55),('org',.17,0,0,.6),('ped',.4,0,0,.2),('sin',.2,-.4,.3,.8),('hp',.2,.35,.2,.5)): M.canal(*c)
    # quatro vozes: [baixo, tenor, contralto] por meio compasso; a melodia é do soprano
    B='D3 A2 Bb2 F3 | G2 D3 A2 A2 | D3 C3 Bb2 F2 | G2 A2 D3 D3 | F3 C3 D3 A2 | Bb2 F3 C3 C3 | D3 A2 Bb2 G2 | A2 A2 D3 D3'
    T='F3 E3 F3 F3 | G3 F3 E3 E3 | F3 G3 F3 A3 | G3 E3 F3 F3 | A3 G3 F3 E3 | F3 F3 G3 E3 | F3 E3 D3 G3 | E3 G3 F3 F#3'
    A='A3 A3 Bb3 A3 | Bb3 A3 A3 C#4 | A3 C4 Bb3 C4 | Bb3 A3 A3 A3 | C4 C4 A3 A3 | Bb3 A3 C4 C4 | A3 A3 Bb3 Bb3 | A3 C#4 A3 A3'
    S='D4:2 E4:1 C4:1 D4:2 C4:2 | D4:1.5 E4:.5 F4:2 E4:4 | A4:2 G4:1 E4:1 F4:2 A4:1 G4:1 | Bb4:1.5 A4:.5 G4:1 E4:1 D4:4 | C5:2 G4:1 A4:1 F4:2 E4:2 | D4:1.5 F4:.5 A4:2 G4:3 E4:1 | A4:1.5 D5:.5 C5:1 A4:1 Bb4:2 G4:1.5 Bb4:.5 | A4:2 G4:1 E4:1 D4:4'
    for ini,forte in((0,.34),(32,.46)):
        for nome,txt,vg in(('bas',B,'o'),('ten',T,'o'),('alt',A,'a')):
            for i,q in enumerate(txt.replace('|',' ').split()): M.por(nome,ini+i*2,voz(fr(q),1.9*M.b,forte,vg if ini else 'u' if nome!='alt' else 'o'))
        M.mel('sop',voz,S,ini,forte*1.15,.97,vogal='a' if ini else 'o',ataque=.1)
    for i,(b,t,a) in enumerate(zip(*[x.replace('|',' ').split() for x in(B,T,A)])):
        for ini in(0,32):
            M.por('ped',ini+i*2,baixo(fr(b),1.85*M.b,.4)); 
            if ini or i>=8: [M.por('org',ini+i*2,orgao(fr(q),1.9*M.b,.4)) for q in(b,t,a)]
            q=[b[:-1]+str(int(b[-1])+1),t,a,t]; [M.por('hp',ini+i*2+j*.5,corda(fr(x)*2,.5*M.b,.28*(1 if j==0 else .6),.3,1.6)) for j,x in enumerate(q) if ini==0]
    M.mel('sin',sino,'D5:8 A4:8 D5:8 A4:4 D5:4 F5:8 C5:8 D5:8 A4:4 D5:4',0,.3)
    M.fecha('templo',-19)
def cemiterio():   # valsa de esqueleto: cravo torto, contrabaixo e uma voz que não devia estar ali
    M=Mesa(126,32,3)
    for c in(('cra',.42,-.25,.1,.3),('bai',.62,0,0,.12),('ser',.3,.2,.3,.7),('cx',.26,.4,.35,.6),('oss',.34,-.35,.1,.3),('voz',.26,0,0,.8),('sin',.3,.1,.2,.9),('ven',.13,.2,0,.4),('vio',.24,-.1,.1,.5)): M.canal(*c)
    V={'Dm':('D2','A3 D4 F4'),'Gm':('G2','G3 Bb3 D4'),'A7':('A2','G3 C#4 E4'),'Bb':('Bb2','F3 Bb3 D4'),'Eb':('Eb2','G3 Bb3 Eb4'),'Go':('G#2','F3 B3 D4'),'F':('F2','A3 C4 F4'),'C7':('C3','G3 Bb3 E4')}
    P='Dm Dm Gm Gm A7 A7 Dm Dm Bb Bb Eb Eb Go Go A7 A7 Dm Dm Gm Gm C7 C7 F F Bb Go A7 A7 Dm Eb A7 Dm'.split()
    for k,p in enumerate(P):
        r,q=V[p]; q=q.split(); M.por('bai',k*3,corda(fr(r)*1,1.1*M.b,.95,.25,.6)+0); M.por('bai',k*3,baixo(fr(r),.7*M.b,.4))
        if k%2: M.por('bai',k*3+2,baixo(fr(r)*1.498,.5*M.b,.3))
        for t,g in((1,1),(2,.75)): [M.por('cra',k*3+t+i*.012,cravo(fr(x),.45*M.b,.34*g)) for i,x in enumerate(q)]
        if k>=16: [M.por('voz',k*3,voz(fr(x),2.8*M.b,.32,'u')) for x in q[:2]]
    se=lambda f,d,v=1:(lambda n:(lambda t:(np.sin(2*np.pi*f*t+f*.012/5.6*2*np.pi*np.sin(2*np.pi*5.6*t)*np.minimum(1,t*2))+.12*np.sin(4*np.pi*f*t))*env(n,.09,1,.85,.12,d)*v)(np.arange(n)/SR))(tempo(d,.4))   # serrote com arco
    A='D5:2 E5:1 F5:2 E5:1 D5:2 Bb4:1 G4:3 C#5:2 D5:1 E5:2 G5:1 F5:2 E5:1 D5:3 F5:2 D5:1 Bb4:2 D5:1 Eb5:2 G5:1 Bb5:3 B5:2 G#5:1 F5:2 D5:1 E5:2 C#5:1 A4:3'
    B='A5:2 F5:1 D5:2 F5:1 G5:2 F5:1 D5:3 E5:2 G5:1 Bb5:2 G5:1 A5:2 G5:1 F5:3 D5:2 F5:1 G#5:2 F5:1 E5:2 G5:1 C#5:2 E5:1 D5:2 A5:1 G5:2 Eb5:1 C#5:2 E5:1 D5:3'
    M.mel('ser',se,A,0,.42); M.mel('ser',se,B,48,.44)
    M.mel('cx',caixinha,'-:1 A5:.5 F5:.5 D5:1 -:3 -:1 D6:.5 Bb5:.5 G5:1 -:3 -:1 E6:.5 C#6:.5 A5:1 -:3 -:1 A5:.5 F5:.5 D5:1 -:3 -:1 F5:.5 D5:.5 Bb4:1 -:3 -:1 Eb6:.5 Bb5:.5 G5:1 -:3 -:1 D6:.5 B5:.5 G#5:1 -:3 -:1 G5:.5 E5:.5 C#5:1 -:3',0,.4)
    M.mel('cx',caixinha,A.replace('5:','6:').replace('4:','5:'),48,.12)
    xil=lambda v:marimba(1250,.05,v)[:int(.09*SR)]+aro(v*.5)[:int(.09*SR)]
    M.rit('oss',xil,.5,'x..-.o'*16+'x..o.x'*8+'x.-o-x'*8,0,.5)
    for t in(0,24,48,72): M.por('sin',t,sino(fr('D3'),4*M.b,.8)); M.por('sin',t,sino(fr('A3')*1.02,3*M.b,.25))
    for t in(20,44,68): n=int(.5*SR); u=np.arange(n)/SR; hu=np.sin(2*np.pi*(390*u-60*u*u))*np.sin(np.pi*u/.5)**.7; M.por('voz',t,hu*.4); M.por('voz',t+1,hu*.55)   # a coruja comenta
    [M.por('vio',k*3,serra(fr(V[P[k]][1].split()[-1])*2,2.6*M.b,.2,2200,.5)) for k in range(24,32)]
    n=M.n; M.x['ven']+=bp(R.normal(0,1,n),220,800)*(.5+.5*np.sin(2*np.pi*np.arange(n)/n*4))*.9
    M.fecha('cemiterio',-19)
globals()[sys.argv[1]]()

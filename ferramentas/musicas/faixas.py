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
globals()[sys.argv[1]]()

# Compositor das músicas da masmorra. python3 comp.py <nome> -> /tmp/mus/<nome>.wav (já em loop) + mp3
import sys,os,json,subprocess,numpy as np
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
SR=44100; os.makedirs('/tmp/mus',exist_ok=True); R=np.random.default_rng(7)
N='C C# D D# E F F# G G# A A# B'.split()
def fr(n): 
    n=n.replace('Db','C#').replace('Eb','D#').replace('Gb','F#').replace('Ab','G#').replace('Bb','A#'); return 440*2**((N.index(n[:-1])+12*(int(n[-1])+1)-69)/12)
def lp(x,f,o=2): return sosfilt(butter(o,min(f,20000),'low',fs=SR,output='sos'),x,axis=0)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=0)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x,axis=0)
def env(n,a,d,s,r,dur):
    t=np.arange(n)/SR; e=np.where(t<a,t/a,s+(1-s)*np.exp(-(t-a)/d)); e*=np.where(t>dur,np.exp(-(t-dur)/r),1); return e*np.minimum(1,(n-np.arange(n))/400)
def tempo(dur,cauda): return int((dur+cauda)*SR)
# ---- instrumentos (frequência, duração, força) ----
def corda(f,dur,v=1,brilho=.5,cauda=1.2,abafa=.996):   # corda dedilhada (Karplus-Strong)
    n=tempo(dur,cauda); P=SR/f-.5; p=int(P); x=np.zeros(n); b=R.uniform(-1,1,p); b=lp(b,900+brilho*7000); x[:p]=b-b.mean(); fr_=P-p
    a=np.zeros(p+3); a[0]=1; g=abafa**(110/f if f<220 else .6); a[p]=-g*.5*(1-fr_)-g*.25; a[p+1]=-g*.5-(0) ; a[p]=-g*(.5-.5*fr_+.0); a[p+1]=-g*.5; a[p+2]=-g*.5*fr_
    y=lfilter([1],a,x); y=np.nan_to_num(y); return y/(abs(y).max()+1e-9)*v*env(n,.001,9,1,.18,dur)
def fm(f,dur,v=1,ratio=1,ind=1.2,dec=.7,a=.003,s=.0,cauda=.8,r=.25):
    n=tempo(dur,cauda); t=np.arange(n)/SR; m=np.sin(2*np.pi*f*ratio*t)*ind*np.exp(-t/dec*1.7); return np.sin(2*np.pi*f*t+m)*env(n,a,dec,s,r,dur)*v
def rhodes(f,dur,v=1): t=np.arange(tempo(dur,.9))/SR; return (fm(f,dur,v,1,.9,1.6,.004,.25,.9)+.18*fm(f,dur,v,7,.6,.18,.002,0,.9))*(1+.12*np.sin(2*np.pi*4.6*t))
def marimba(f,dur,v=1): return fm(f,.1,v,4,.9,.22,.002,0,.9,.5)+.25*fm(f*3.93,.05,v,1,0,.05,.001,0,.95,.2)
def sino(f,dur,v=1): return fm(f,dur,v,3.5,1.4,1.5,.003,0,2.2,1)*.8+.3*fm(f*2.01,dur,v,1,0,1.1,.003,0,2.2,1)
def caixinha(f,dur,v=1): return fm(f,.1,v,5.4,.7,.5,.001,0,1.6,1)
def serra(f,dur,v=1,corte=1800,a=.01,q=.3,cauda=.4,uni=3,s=.8,dec=.4):
    n=tempo(dur,cauda); t=np.arange(n)/SR; x=np.zeros(n)
    for k in range(uni):
        ff=f*2**((k-(uni-1)/2)*9/1200); ph=R.random(); h=min(24,int(9000/ff)); 
        for i in range(1,h+1): x+=np.sin(2*np.pi*(ff*i*t+ph*i))/i*(1/(1+(ff*i/corte)**3))
    return x/uni*env(n,a,dec,s,.08,dur)*v
def quadrada(f,dur,v=1,corte=2600,a=.004,s=.55,dec=.15,cauda=.15,duty=.5,vib=0):
    n=tempo(dur,cauda); t=np.arange(n)/SR; ph=2*np.pi*f*t+vib*np.sin(2*np.pi*5.4*t)*np.minimum(1,t*3); x=np.zeros(n)
    for i in range(1,min(30,int(10000/f))+1): x+=np.sin(np.pi*i*duty)*np.cos(i*ph)/i/(1+(f*i/corte)**3)
    return x*env(n,a,dec,s,.05,dur)*v
def pad(f,dur,v=1,corte=900,a=.7): return serra(f,dur,v,corte,min(a,dur*.45),.3,1.3,5,.9,2)
def baixo(f,dur,v=1,sujo=0):
    n=tempo(dur,.12); t=np.arange(n)/SR; x=np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*5)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*9); x=x*env(n,.004,.5,.55,.05,dur)
    return (np.tanh(x*(1+sujo*4))/(1+sujo*.6))*v
def acordeao(f,dur,v=1): return (quadrada(f,dur,v*.6,2200,.03,.9,.3,.12,.38)+quadrada(f*1.006,dur,v*.6,1900,.03,.9,.3,.12,.3))*(1+.1*np.sin(2*np.pi*5.8*np.arange(tempo(dur,.12))/SR))
def flauta(f,dur,v=1):
    n=tempo(dur,.25); t=np.arange(n)/SR; ph=2*np.pi*f*t+.28*np.sin(2*np.pi*5.1*t)*np.minimum(1,t*2.2); x=np.sin(ph)+.22*np.sin(2*ph)+.08*np.sin(3*ph); return (x+bp(R.normal(0,1,n),f*.9,min(f*3,15000))*.12)*env(n,.05,.6,.8,.08,dur)*v
def guitarra(f,dur,v=1):
    x=sum(corda(f*k,dur,g,.9,.15,.9985)[:tempo(dur,.15)] for k,g in((1,1),(1.498,.8),(2,.5))); x=np.tanh(x*5); return lp(hp(x,90),4200)*v*env(len(x),.002,3,1,.03,dur)
def coro(f,dur,v=1):
    n=tempo(dur,1); x=serra(f,dur,1,2600,.25,.3,1,5,.95,3)[:n]; return (bp(x,380,760)*1.2+bp(x,900,1300)*.8+bp(x,2300,2900)*.25)*v
def orgao(f,dur,v=1):
    n=tempo(dur,.2); t=np.arange(n)/SR; return sum(g*np.sin(2*np.pi*f*h*t+.05*np.sin(2*np.pi*6.2*t)) for h,g in((.5,.5),(1,1),(2,.7),(3,.4),(4,.35),(6,.18)))*env(n,.012,1,.95,.05,dur)*v*.4
VOGAL={'a':((730,1,110),(1090,.55,130),(2550,.22,220)),'o':((480,1,90),(860,.5,110),(2500,.12,200)),'u':((330,1,80),(760,.28,100),(2300,.06,200))}
def voz(f,dur,v=1,vogal='a',gente=5,ataque=.16):   # naipe de coral: várias pessoas na mesma nota, cada uma com seu vibrato e seu atraso
    n=tempo(dur,.7); t=np.arange(n)/SR; x=np.zeros(n); F=VOGAL[vogal]
    for k in range(gente):
        ff=f*2**(R.normal(0,6)/1200); vib=2*np.pi*R.random(); w=2*np.pi*R.uniform(4.6,5.6); ph=2*np.pi*ff*t-.9*(ff*.006)*2*np.pi/w*np.cos(w*t+vib)*np.minimum(1,t*1.6); y=np.zeros(n)
        for h in range(1,min(26,int(4200/ff))+1): y+=np.sin(h*ph+R.random()*6.28)*(sum(g*np.exp(-((ff*h-c)/(l*1.5))**2) for c,g,l in F)+.05/h)
        y+=bp(R.normal(0,1,n),900,3200)*.012; d=int(R.uniform(0,.05)*SR); x+=np.roll(y,d)*(np.arange(n)>=d)
    e=np.minimum(1,t/ataque)**1.4*np.where(t>dur,np.exp(-(t-dur)/.16),1)*np.minimum(1,(n-np.arange(n))/400); return x/np.sqrt(gente)*e*v*.8
def cravo(f,dur,v=1):
    x=corda(f,dur*.8,v,1,.35,.994); y=corda(f*2,dur*.6,v*.35,1,.3,.99); x[:len(y)]+=y[:len(x)]; return x
# ---- bateria ----
def bumbo(v=1,f=48,d=.22): n=int(.45*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*(f*t+ (150-f)*.028*(1-np.exp(-t/.028))))*np.exp(-t/d)+.25*lp(R.normal(0,1,n),3500)*np.exp(-t/.004))*v
def caixa(v=1): n=int(.3*SR); t=np.arange(n)/SR; return (hp(R.normal(0,1,n),1400)*.45*np.exp(-t/.07)+np.sin(2*np.pi*190*t)*.6*np.exp(-t/.05))*v
def aro(v=1): n=int(.09*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*1720*t)+.6*np.sin(2*np.pi*830*t))*np.exp(-t/.012)*v
def prato(v=1,d=.03,f=7000): n=int(min(2.4,d*7)*SR); t=np.arange(n)/SR; return hp(R.normal(0,1,n),f)*np.exp(-t/d)*v*.5
def tom(v=1,f=95): n=int(.5*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*(f*t+f*.02*(1-np.exp(-t/.03))))*np.exp(-t/.16)+.12*lp(R.normal(0,1,n),2500)*np.exp(-t/.02))*v
def ganza(v=1): n=int(.09*SR); t=np.arange(n)/SR; return bp(R.normal(0,1,n),5000,11000)*np.minimum(1,t/.018)*np.exp(-t/.026)*v
def triangulo(v=1,d=.05): n=int(d*7*SR); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*k*t) for k in(4210,6780,9120))*np.exp(-t/d)*v*.3
def pingo(v=1,f=1100): n=int(.2*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*(f*t+f*.6*t*t*4))*np.exp(-t/.03)*v
def folha(v=1): n=int(.32*SR); t=np.arange(n)/SR; return bp(R.normal(0,1,n),1800,5200)*np.sin(np.pi*np.minimum(1,t/.3))**2*v
class Mesa:
    def __init__(s,bpm,compassos,batidas=4): s.b=60/bpm; s.bat=batidas; s.dur=compassos*batidas*s.b; s.n=int(round(s.dur*SR)); s.x={}; s.cfg={}
    def canal(s,nome,vol=1,pan=0,eco=0,sala=0): s.cfg[nome]=(vol,pan,eco,sala); s.x[nome]=np.zeros(s.n)
    def por(s,nome,batida,som):   # em volta: o que passa do fim cai no começo, então a emenda não existe
        i=int(round((batida%(s.dur/s.b))*s.b*SR)); X=s.x[nome]
        while len(som): k=min(len(som),s.n-i); X[i:i+k]+=som[:k]; som=som[k:]; i=0
    def mel(s,nome,ins,txt,ini=0,v=.5,gate=.92,hum=.0,**k):   # "E4:1 G4:.5 -:1" ; "C4+E4:2" = acorde
        t=ini
        for w in txt.split():
            if w=='|': continue
            n,d=w.split(':'); acc=1.25 if n[0]=='>' else 1; n=n.strip('>'); d=float(d)
            if n!='-':
                for q in n.split('+'): s.por(nome,t+(R.normal(0,hum) if hum else 0),ins(fr(q),d*s.b*gate,v*acc,**k))
            t+=d
        if '|' in txt and abs((t-ini)%4)>1e-6: print('COMPASSO TORTO',nome,ini,t-ini,txt[:50])
        if '|' in txt:
            for i,c in enumerate(txt.split('|')):
                q=sum(float(w.split(':')[1]) for w in c.split()); 
                if abs(q%4)>1e-6: print('compasso',nome,ini,i,q)
        return t
    def rit(s,nome,som,passo,padrao,ini=0,v=1,jeito=0):
        for i,ch in enumerate(padrao.replace(' ','').replace('|','')):
            if ch!='.': s.por(nome,ini+i*passo+(jeito if i%2 else 0),som(v*{'x':1,'o':.6,'-':.35,'X':1.25}[ch]))
    def fecha(s,nome,rms=-17):
        L=np.zeros(s.n); D=np.zeros(s.n); se=np.zeros((s.n,2)); ss=np.zeros((s.n,2))
        for k,x in s.x.items():
            v,p,e,r=s.cfg[k]; x=x*v; a,b=x*np.cos((p+1)*np.pi/4)*1.414,x*np.sin((p+1)*np.pi/4)*1.414; L+=a; D+=b; se+=np.stack([a,b],1)*e; ss+=np.stack([a,b],1)*r
        y=np.stack([L,D],1); d=int(.75*s.b*SR); 
        for k in range(1,5): e=np.roll(se,d*k,0)*.46**k; y+=(e if k%2 else e[:,::-1])
        n=int(2.4*SR); t=np.arange(n)/SR; ir=lp(hp(R.normal(0,1,(n,2)),220),5200)*np.exp(-t/.55)[:,None]; ir/=np.sqrt((ir**2).sum(0)); F=np.fft.rfft(np.vstack([ir,np.zeros((max(0,s.n-n),2))])[:s.n],axis=0); y+=np.fft.irfft(np.fft.rfft(ss,axis=0)*F,s.n,axis=0)*.6
        y=np.vstack([y,y,y]); y=hp(y,32); y=y+.42*hp(y,420,1); y=y[s.n:2*s.n]; g=10**(rms/20)/np.sqrt((y**2).mean()); y=np.tanh(y*g*1.05)/1.05; pico=abs(y).max(); 
        if pico>.93: y*=.93/pico
        # MP3 come um tantinho nas pontas: grava volta e meia antes/depois e o jogo repete do meio.
        pre=int(.5*SR); z=np.vstack([y[-pre:],y,y[:pre]]); import scipy.io.wavfile as W; W.write(f'/tmp/mus/{nome}.wav',SR,(z*32767).astype(np.int16))
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/mus/{nome}.wav','-b:a','128k',f'/tmp/mus/{nome}.mp3'],check=True)
        S=np.abs(np.fft.rfft(y[:,0]))**2; f=np.fft.rfftfreq(s.n,1/SR); f1=[round(100*S[(f>=a)&(f<b)].sum()/S.sum()) for a,b in((0,120),(120,400),(400,1500),(1500,5000),(5000,2e4))]
        r=[round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1) for q in np.array_split(y,8)]; sal=abs(y[0]-y[-1]).max(); print(json.dumps(dict(nome=nome,volta=round(s.n/SR,5),pico=round(float(abs(y).max()),2),faixas=f1,trechos=r,emenda=round(float(sal),3),kb=os.path.getsize(f'/tmp/mus/{nome}.mp3')//1024)))

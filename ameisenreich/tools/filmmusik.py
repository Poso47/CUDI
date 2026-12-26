# Filmmusik schneiden:  python3 tools/filmmusik.py <Ordner mit den Stücken als mp3> [Ausgabe=assets/musik]
# Stücke von Scott Buckley, CC BY 4.0 (siehe CREDITS.md): echoes-of-home, the-long-dark, goliath. Zeiten sind Filmzeiten aus src/js/07j-film.js
import subprocess,sys,os,numpy as np
Q=sys.argv[1]; AUS=sys.argv[2] if len(sys.argv)>2 else 'assets/musik'; R=44100
def lade(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',os.path.join(Q,n+'.mp3'),'-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
ECH,DUN,GOL=lade('echoes-of-home'),lade('the-long-dark'),lade('goliath')
def tief(x,f):   # sanfter Tiefpass
    F=np.fft.rfft(x,axis=0); w=np.fft.rfftfreq(len(x),1/R); return np.fft.irfft(F/np.sqrt(1+(w/f)**4)[:,None],len(x),axis=0)
def leg(Z_,ab,Q_,von,dauer,kurve,f=None):   # Stück ab Quellzeit 'von' auf Filmzeit 'ab', kurve = [(Sekunde im Ausschnitt, dB)]
    n=int(dauer*R); a=Q_[int(von*R):int(von*R)+n]; n=min(len(a),len(Z_)-int(ab*R)); a=a[:n]
    if f: a=tief(a,f)
    g=np.interp(np.arange(n)/R,[k[0] for k in kurve],[k[1] for k in kurve]); Z_[int(ab*R):int(ab*R)+n]+=a*(10**(g/20))[:,None]
def hall(Z_,ab,stueck,l=2.6,db=-9,f=1100):   # Nachklang: der letzte Klang verweht, statt abgeschnitten zu sein
    r=np.random.default_rng(4); m=int(l*R); h=r.normal(size=(m,2))*np.exp(-np.arange(m)/R*2.6)[:,None]; h/=np.sqrt((h**2).sum(0)); s=tief(stueck,f); N=len(s)+m; y=np.fft.irfft(np.fft.rfft(s,N,axis=0)*np.fft.rfft(h,N,axis=0),N,axis=0); i=int(ab*R); y=y[len(s):]*10**(db/20); y=y[:len(Z_)-i]; Z_[i:i+len(y)]+=y
def wumms(Z_,t,db=-8,f0=58,l=2.4):
    n=int(l*R); u=np.arange(n)/R; ph=2*np.pi*np.cumsum(f0*np.exp(-u*.9)+18)/R; y=np.sin(ph)*np.exp(-u*1.9)*np.minimum(1,u/.004)*10**(db/20); i=int(t*R); Z_[i:i+n]+=y[:len(Z_)-i,None]
def wind(Z_,a,b,db):
    n=int((b-a)*R); r=np.random.default_rng(7); y=tief(r.normal(size=(n,2)),420); y-=tief(y,120); u=np.arange(n)/R; y*=(np.interp(u,[0,1.5,b-a-2,b-a],[0,1,1,0])*(.6+.4*np.sin(u*1.1+.4)*np.sin(u*.37)))[:,None]; y*=10**(db/20)/np.sqrt((y**2).mean()); Z_[int(a*R):int(a*R)+n]+=y
def fertig(Z_,name):
    s=np.abs(Z_).max(1); w=int(.004*R); h=np.sqrt(np.convolve(s**2,np.ones(w)/w,'same')); g=np.minimum(1,.80/np.maximum(np.maximum(h*1.25,s*.92),1e-6)); k=np.hanning(int(.03*R)); g=np.convolve(np.minimum.reduce([np.roll(g,d) for d in range(-600,601,60)]),k/k.sum(),'same'); y=np.clip(Z_*g[:,None],-.89,.89)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','2','-i','-','-b:a','80k','-map_metadata','-1',os.path.join(AUS,name)],input=y.astype(np.float32).tobytes()); print(name,round(len(y)/R,2),'s, leiser gemacht höchstens',round(20*np.log10(g.min()),1),'dB')
BRUCH=19.54; SCHLACHT=43.42; ENDE1=71.46; S0,S1=74.0,92.668     # S0..S1 = Schleife der Teamwahl (SCHL), genau 16 Schläge von Goliath
# ---------- Film 1: warm bis zum Riss, dann nichts, Kälte, Trommeln, Schlacht
A=np.zeros((int((S1+2)*R),2))
leg(A,0,ECH,54.0,BRUCH+.02,[(0,-60),(.05,-12),(1.6,-1.5),(12,0),(16,1),(BRUCH,1.5),(BRUCH+.02,-60)])
hall(A,BRUCH,ECH[int((54+BRUCH-1.4)*R):int((54+BRUCH)*R)],3.2,-7); wumms(A,BRUCH+.08,-7); wumms(A,BRUCH+.95,-14,44)
wind(A,BRUCH+.6,31.5,-33); leg(A,21.6,DUN,0,11.0,[(0,-40),(1.4,2),(6.5,4),(8.4,2),(11,-40)])
leg(A,29.2,GOL,29.2+4.58,ENDE1+1.6-29.2,[(0,-40),(1.2,1),(5.5,4),(8,10),(SCHLACHT-29.2-.5,11),(SCHLACHT-29.2-.04,1.5),(26,2),(ENDE1-29.2-.4,3),(ENDE1-29.2+1.5,-50)]); wumms(A,SCHLACHT,-9)
# Schleife: 18,7 s gespannte Ruhe, das Ende blendet in das Stück vor dem Anfang
n=int((S1-S0)*R); v=int(.35*R); q0=int(209.778*R); L=GOL[q0:q0+n].copy(); u=np.linspace(0,1,v)[:,None]; L[-v:]=L[-v:]*np.sqrt(1-u)+GOL[q0-v:q0]*np.sqrt(u); L*=10**(1/20); i=int(S0*R); A[i:i+n]+=L; t=L[:int(2*R)]*np.linspace(1,0,int(2*R))[:,None]; A[i+n:i+n+len(t)]+=t[:len(A)-i-n]
fertig(A,'film1.mp3')
# ---------- Film 2: Kampf, Flucht, der Schacht stürzt zu, Trauer, der Flug in den Kokon schwillt an und bricht in Stille ab
H=30.21; TOD=49.18; FLUG=62.21; DURCH=65.42; WAHL=68.25; B=np.zeros((int((WAHL+2.6)*R),2))
leg(B,0,GOL,118.8,35.4,[(0,-40),(.08,0),(19.2,0),(25,-1.5),(28.5,-6),(H+3.4,-9),(H+3.6,-24),(35.4,-60)])
wumms(B,H+3.5,-9); hall(B,H+3.55,GOL[int((118.8+H+2.4)*R):int((118.8+H+3.55)*R)],3.4,-10,700)
leg(B,H+4.2,DUN,14,TOD-H-4.2+1.2,[(0,-40),(2.5,0),(8,2),(TOD-H-4.2-1,1),(TOD-H-3.0,-46)])
leg(B,51.0,DUN,54,WAHL-51+2,[(0,-40),(2.2,-6),(6,-3),(FLUG-51,-1),(DURCH-51,4),(DURCH-51+.5,-3),(WAHL-51,-9),(WAHL-51+2,-60)])
wind(B,FLUG-.8,DURCH+1.2,-27); wumms(B,DURCH,-10,52)
fertig(B,'film2.mp3')
# ---------- Film 3: erst eine ruhige Schleife für die Wahl im Kokon (0 bis KS), ab K0 das Schlüpfen: die warme Melodie vom Anfang kehrt zurück und wächst mit der Kleinen
KS=18.0; K0=20.0; D3=27.4; Q3=np.zeros((int((K0+D3+1.6)*R),2)); n=int(KS*R); v=int(2.2*R); q0=int(92*R); L=tief(DUN[q0:q0+n],1900); u=np.linspace(0,1,v)[:,None]; L[-v:]=L[-v:]*np.sqrt(1-u)+tief(DUN[q0-v:q0],1900)*np.sqrt(u); Q3[:n]+=L*10**(-7/20); t=tief(DUN[q0:q0+int(1.6*R)],1900)*np.linspace(1,0,int(1.6*R))[:,None]*10**(-7/20); Q3[n:n+len(t)]+=t
leg(Q3,K0,DUN,92,10,[(0,-7),(4,-9),(10,-60)],1900)
leg(Q3,K0+2.5,ECH,54.0,D3-2.5+1.4,[(0,-50),(3,-12),(9,-6),(16,-2.5),(D3-3.5,0),(D3-1.1,-60)])
fertig(Q3,'film3.mp3')

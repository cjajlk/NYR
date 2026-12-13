"""NYR audio score and effects, synthesized from scratch (no samples)."""
from pathlib import Path
import math
import subprocess
import tempfile
import wave
import numpy as np

ROOT = Path(__file__).resolve().parents[1] / "assets/audio"
RATE = 44100
TAU = np.pi * 2
RNG = np.random.default_rng(20261213)

def seconds(length):
    return np.arange(round(length * RATE), dtype=np.float64) / RATE

def hz(note):
    return 440 * 2 ** ((note - 69) / 12)

def envelope(t, rise, fall, power=2):
    if not len(t):
        return t
    g = np.minimum(1, t / max(rise, 1/RATE))
    g = g * np.maximum(0,(t[-1] - t) / max(t[-1], 1/RATE)) ** power
    g *= np.clip((t[-1]-t) / fall, 0, 1)
    return g

def sweep(t, start, end, rate=8, phase=0):
    return np.sin(TAU*(end*t+(start-end)*(-np.expm1(-rate*t))/rate)+phase)

def colored_noise(t, low, high):
    freqs=np.fft.rfftfreq(len(t), 1/RATE)
    n=np.fft.rfft(RNG.normal(size=len(t)))
    band = (freqs / (freqs+low+.0001))**2 * (1/(1+(freqs/high)**4))
    return np.fft.irfft(n*band,n=len(t))

def crystal(t, pitch, ratio=2.03):
    return .69*np.sin(TAU*pitch*t)+.21*np.sin(TAU*pitch*ratio*t)*np.exp(-8*t)+.10*np.sin(TAU*pitch*3.13*t)*np.exp(-17*t)

def wav(dest,samples,peak,loop=False):
    if not loop:
        samples[0]=0
        samples[-1]=0
    data=np.round(samples / max(1e-10,np.max(np.abs(samples))) * (peak*32767)).astype("<i2")
    dest.parent.mkdir(parents=True,exist_ok=True)
    with wave.open(str(dest),"wb") as file:
        file.setnchannels(1 if data.ndim==1 else data.shape[1])
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(data.tobytes())

def add_pulse(y, at, duration, pitch, weight=1):
    t=seconds(duration)
    off=round(at*RATE)
    n=min(len(y)-off,len(t))
    y[off:off+n]+=weight*(crystal(t,pitch)*envelope(t,.012,.09,1.42))[:n]

def fx(name,s,signal,peak):
    t=seconds(s)
    wav(ROOT/"sfx"/f"nyr_{name}.wav",signal(t),peak)

for variant,(n,d) in enumerate([(81,.18),(83,.20),(86,.22)],1):
    fx(f"fragment_absorb_{variant}",d,lambda t,n=n:
       (crystal(t,hz(n))*.84+sweep(t,hz(n)*1.13,hz(n),28)*.16)*envelope(t,.011,.06,2.1),.115+.008*variant)

def pure(t):
    y=np.zeros_like(t)
    for i,n in enumerate([77,84,89]):add_pulse(y,.079*i,.35,hz(n),1-.15*i)
    return y
fx("fragment_pur",.55,pure,.27)
fx("collision",.31,lambda t:
   (sweep(t,187,78,27)*.73+colored_noise(t,95,1600)*.35)*envelope(t,.004,.09,2.8),.54)
fx("corruption_hit",.40,lambda t:
   (.53*sweep(t,235,96,12)+.28*sweep(t,254,109,13,.4)+.43*colored_noise(t,300,1880))*envelope(t,.009,.12,2.05),.47)
fx("portal_enter",.83,lambda t:
   (.45*sweep(t,117,356,3.8)+.22*sweep(t,178,538,3)+.21*colored_noise(t,150,1230))*np.sin(np.pi*t/t[-1])**2,.31)
fx("death",.72,lambda t:
   (.73*sweep(t,188,51,9)+.25*sweep(t,282,76,6)+.19*colored_noise(t,140,1300))*envelope(t,.012,.22,1.44),.43)
fx("impulse",.27,lambda t:
   (.68*sweep(t,102,382,7)+.33*colored_noise(t,120,1900))*envelope(t,.009,.058,1.65),.195)
fx("impulse_neutralized",.15,lambda t:
   crystal(t,740)*envelope(t,.006,.052,2.25),.165)

for form,notes,span in [("spectre",[64,71,76],.83),("nocturne",[55,62,69,74],.96),("devoreur",[48,55,60,67,72],1.22)]:
    t=seconds(span); y=np.zeros_like(t)
    for i,n in enumerate(notes):add_pulse(y,.102*i,.57,hz(n),1-i*.085)
    y+=sweep(t,hz(notes[0]-12),hz(notes[0]),3.4)*envelope(t,.12,.17,1.5)*(.24 if form=="spectre" else .4)
    wav(ROOT/"sfx"/f"nyr_transform_{form}.wav",y,{"spectre":.38,"nocturne":.43,"devoreur":.47}[form])

t=seconds(3)
phase=TAU*t/3
motion=(np.sin(127*phase)+.24*np.sin(191*phase))*(.5+.25*np.sin(phase)**2)
wav(ROOT/"sfx"/"nyr_movement_loop.wav",motion,.08,True)

# 48-second seamless ambient passage. These chord tones and harmonics are generated, not sampled.
def bed():
    total=48
    t=seconds(total)
    l=np.zeros_like(t)
    r=np.zeros_like(t)
    chords=[(43,50,57,62,69),(39,50,55,60,65),(46,53,57,62,65),(41,48,55,60,64)]
    for i,notes in enumerate(chords):
        local=(t-i*12+3)%48
        shape=np.zeros_like(t)
        lead=local<5
        hold=(local>=5)&(local<=12)
        outro=(local>12)&(local<17)
        shape[lead]=np.sin(local[lead]*np.pi/10)**2
        shape[hold]=1
        shape[outro]=np.cos((local[outro]-12)*np.pi/10)**2
        for j,n in enumerate(notes):
            root=round(hz(n)*total)/total
            drift=np.sin(TAU*((j+2)*t/total+i*.24))*.21
            ang=TAU*root*t+drift+(.63*i+1.7*j)
            weight=[.27,.20,.14,.088,.055][j]
            wave1=np.sin(ang)+.075*np.sin(2*ang+.3)+.023*np.sin(3*ang)
            wave2=np.sin(ang+(j*.12-.2))+.075*np.sin(2*ang-.36)+.022*np.sin(3*ang)
            pan=(j-2)*.079
            l+=shape*wave1*weight*(1-pan)
            r+=shape*wave2*weight*(1+pan)
    # Continuous breath provides depth; sum uniform periodic partials.
    for i in range(13):
        f=(2854+i*371)/total
        texture=np.sin(TAU*f*t+RNG.uniform(0,TAU))*.004
        l+=texture*(.74+.26*np.sin(TAU*t/total))
        r+=texture*(.72+.28*np.cos(TAU*t/total))
    return np.stack((l,r),axis=-1)

out=ROOT/"music"/"nyr_nappe_astrale.mp3"
out.parent.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    path=Path(tmp)/"source.wav"
    wav(path,bed(),.60,True)
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(path),"-c:a","libmp3lame",
                    "-b:a","72k","-map_metadata","-1",str(out)],check=True)

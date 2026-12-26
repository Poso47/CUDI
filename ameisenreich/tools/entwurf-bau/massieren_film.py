# Bilder zu einem Film je Skizze: python3 massieren_film.py <Ordner mit Bildern> <ziel.mp4> [Bilder je Sekunde]
import sys,glob,subprocess
from PIL import Image
F=sorted(glob.glob(sys.argv[1]+'/*.jpg')); fps=sys.argv[3] if len(sys.argv)>3 else '20'
p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r',fps,'-i','-','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',sys.argv[2]],stdin=subprocess.PIPE)
for f in F: p.stdin.write(Image.open(f).convert('RGB').resize((1280,720),Image.LANCZOS).tobytes())
p.stdin.close(); p.wait(); print(sys.argv[2],len(F))

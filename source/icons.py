from PIL import Image, ImageDraw
im=Image.new('RGB',(1024,1024),'#16594e')
d=ImageDraw.Draw(im)
for s in (-1,1):
 d.polygon([(512+s*x,y) for x,y in [(16,313),(173,250),(350,250),(350,715),(174,715),(16,777)]],fill='#fff9e9')
 d.line([(512+s*x,y) for x,y in [(16,825),(175,765),(384,765)]],fill='#bcd8c8',width=22)
d.polygon([(690,250),(767,250),(767,462),(729,427),(690,462)],fill='#d99b46')
for n in [180,192,512]:im.resize((n,n),Image.Resampling.LANCZOS).save('../web/icon%d.png'%n)

import cairocffi as cairo, math
W,H=1200,630
s=cairo.ImageSurface(cairo.FORMAT_RGB24,W,H); c=cairo.Context(s)
g=cairo.LinearGradient(0,0,0,H); g.add_color_stop_rgb(0,0xF6/255,0xF0/255,0xFA/255); g.add_color_stop_rgb(1,0xDD/255,0xD0/255,0xF0/255)
c.rectangle(0,0,W,H); c.set_source(g); c.fill()
cx,cy=880,430
r=cairo.RadialGradient(cx,cy,20,cx,cy,330); r.add_color_stop_rgba(0,1,0.80,0.62,0.85); r.add_color_stop_rgba(1,1,0.80,0.62,0)
c.rectangle(0,0,W,H); c.set_source(r); c.fill()
c.arc(cx,cy+10,120,0,2*math.pi); c.set_source_rgb(0xF2/255,0xB8/255,0x86/255); c.fill()
def mount(base,pts,col):
    c.move_to(0,base)
    for x,y in pts: c.line_to(x,y)
    c.line_to(W,H); c.line_to(0,H); c.close_path(); c.set_source_rgb(*col); c.fill()
mount(470,[(120,440),(260,468),(400,420),(540,462),(680,424),(820,456),(960,418),(1080,448),(1200,430)],(0xB7/255,0xA5/255,0xDD/255))
mount(540,[(150,505),(330,548),(520,512),(720,556),(900,516),(1060,540),(1200,522)],(0x8E/255,0x78/255,0xC6/255))
for (x,y,rr) in [(950,165,13),(1030,120,17),(1110,165,13)]:
    c.arc(x,y,rr,0,2*math.pi); c.set_source_rgb(0x5A/255,0x43/255,0x90/255); c.fill()
c.set_source_rgb(0x2A/255,0x22/255,0x3A/255)
c.select_font_face('Poppins',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); c.set_font_size(86)
c.move_to(70,190); c.show_text('MBTI Toi-même')
c.select_font_face('Poppins',cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_NORMAL); c.set_font_size(38)
c.set_source_rgb(0x4A/255,0x3D/255,0x6B/255)
for i,t in enumerate(['Découvre ton type par les','8 fonctions cognitives de Jung']): c.move_to(74,270+i*54); c.show_text(t)
c.set_font_size(28); c.set_source_rgb(0x5A/255,0x43/255,0x90/255)
c.move_to(74,410); c.show_text('Un conte · des scènes · ton portrait')
s.write_to_png('/home/claude/mbti-toi-meme/og.png')

import cairocffi as cairo, math
def draw(N,path,pad=0.0):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,N,N); c=cairo.Context(s); c.scale(N/512,N/512)
    g=cairo.LinearGradient(0,0,0,512); g.add_color_stop_rgb(0,0xF3/255,0xEC/255,0xF8/255); g.add_color_stop_rgb(1,0xD9/255,0xCC/255,0xEE/255)
    c.rectangle(0,0,512,512); c.set_source(g); c.fill()
    # halo
    r=cairo.RadialGradient(256,300,10,256,300,200); r.add_color_stop_rgba(0,1,0.80,0.62,0.9); r.add_color_stop_rgba(1,1,0.80,0.62,0)
    c.rectangle(0,0,512,512); c.set_source(r); c.fill()
    c.arc(256,312,78,0,2*math.pi); c.set_source_rgb(0xF2/255,0xB8/255,0x86/255); c.fill()
    # back mountains
    c.move_to(0,330); 
    for x,y in [(60,300),(120,322),(190,280),(250,318),(320,286),(390,310),(450,282),(512,300)]: c.line_to(x,y)
    c.line_to(512,512); c.line_to(0,512); c.close_path(); c.set_source_rgb(0xB7/255,0xA5/255,0xDD/255); c.fill()
    c.move_to(0,380)
    for x,y in [(80,350),(170,392),(260,360),(350,398),(430,366),(512,384)]: c.line_to(x,y)
    c.line_to(512,512); c.line_to(0,512); c.close_path(); c.set_source_rgb(0x8E/255,0x78/255,0xC6/255); c.fill()
    # traveler lantern dot
    for (x,y,rr) in [(170,150,9),(256,110,12),(342,150,9)]:
        c.arc(x,y,rr,0,2*math.pi); c.set_source_rgb(0x5A/255,0x43/255,0x90/255); c.fill()
    s.write_to_png(path)
import os; os.makedirs('/home/claude/site/icons',exist_ok=True)
for n in (512,192,180,32): draw(n,f'/home/claude/site/icons/icon-{n}.png')

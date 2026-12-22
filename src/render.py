"""Renders the site's 3D scenes and film frames with Blender (`pip install bpy`).

python src/render.py SCENE WIDTH HEIGHT SAMPLES OUT.png [FRAME FRAMES]
Scenes: hall, cards, phone (stills), word, speaker (films, one call per frame).
"""
import bpy, math, sys
from pathlib import Path
from mathutils import Vector
which, W, H, S, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
F = bpy.data.fonts.load(str(Path(__file__).resolve().parent.parent / 'assets/BarlowCondensed-ExtraBold.ttf'))

def mat(name, color=(.01,.01,.01), rough=.4, metal=0, coat=0, emit=0, bump=0, scale=8, rvar=0, spec=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    n = m.node_tree.nodes; l = m.node_tree.links; b = n.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .06
    b.inputs['Specular IOR Level'].default_value = spec
    if emit: b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = emit
    if bump or rvar:
        t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 9; t.inputs['Roughness'].default_value = .62
        c = n.new('ShaderNodeTexCoord'); l.new(c.outputs['Object'], t.inputs['Vector'])
        if bump:
            u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .02
            l.new(t.outputs[0], u.inputs['Height']); l.new(u.outputs[0], b.inputs['Normal'])
        if rvar:
            r = n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .35; r.inputs['From Max'].default_value = .65
            r.inputs['To Min'].default_value = max(.02, rough - rvar); r.inputs['To Max'].default_value = rough + rvar
            l.new(t.outputs[0], r.inputs['Value']); l.new(r.outputs[0], b.inputs['Roughness'])
    return m
def put(o, m=None, loc=(0,0,0), rot=(0,0,0), scale=(1,1,1)):
    o.location = loc; o.rotation_euler = rot; o.scale = scale
    if m: o.data.materials.append(m)
    return o
def box(size, m, loc=(0,0,0), rot=(0,0,0), bevel=0, seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel:
        b = o.modifiers.new('b','BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'NONE'
        bpy.ops.object.shade_smooth()
        o.modifiers.new('w','WEIGHTED_NORMAL')
    return put(o, m, loc, rot)
def text(s, m, size=1, loc=(0,0,0), rot=(0,0,0), stretch=(.92,1.34), depth=.0, bevel=0, align='CENTER'):
    c = bpy.data.curves.new('t','FONT'); c.body = s; c.font = F; c.size = size; c.align_x = align; c.align_y = 'CENTER'
    c.space_character = .97; c.extrude = depth; c.bevel_depth = bevel; c.bevel_resolution = 3
    o = bpy.data.objects.new('t', c); sc.collection.objects.link(o)
    return put(o, m, loc, rot, (stretch[0], stretch[1], 1))
def area(loc, at, w, h, power, color=(1,1,1), seen=False):
    d = bpy.data.lights.new('a','AREA'); d.shape = 'RECTANGLE'; d.size = w; d.size_y = h; d.energy = power; d.color = color
    o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera = seen
    return o
def cam(loc, at, lens=50, fstop=0, focus=None):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.camera = o
    if fstop: c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or at) - Vector(loc)).length
def cyl(r, h, m, loc=(0,0,0), rot=(0,0,0), bevel=.02, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=128, radius1=r, radius2=r if r2 is None else r2, depth=h); o = bpy.context.object
    if bevel:
        b = o.modifiers.new('b','BEVEL'); b.width = bevel; b.segments = 4; b.limit_method = 'ANGLE'
    bpy.ops.object.shade_auto_smooth()
    return put(o, m, loc, rot)
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0,0,0,1)

white = mat('white', (1,1,1), emit=3.2)
if which == 'hall':
    wall = mat('wall', (.085,.085,.088), .72, bump=.5, scale=2.2, rvar=.12)
    floor = mat('floor', (.018,.018,.019), .17, bump=.03, scale=.7, rvar=.05)
    box((30,.4,9), wall, (0,3.2,4.5)); box((30,26,.2), floor, (0,-9,-.1)); box((30,26,.3), wall, (0,-9,6.6))
    for x in (-7.4,-2.45,2.45,7.4): box((.03,.1,9), mat('gap',(0,0,0),1), (x,2.98,4.5))
    box((.1,.1,.1), wall, (0,0,-5))
    for x in (-8.6, 8.6): box((1.1,1.1,7), wall, (x,.6,3.3), bevel=.02)
    box((9.6,.34,3.7), mat('frame',(.012,.012,.012),.3,1), (0,2.72,2.95), bevel=.02)
    box((9.36,.02,3.46), mat('screen',(.004,.004,.004),.6,spec=.1), (0,2.54,2.95))
    text('SHÆXOR', white, 2.62, (0,2.52,2.93), (math.pi/2,0,0), (1.02,1.36))
    area((0,1.4,6.3), (0,3,3), 11, .25, 90); area((-11,-5,4), (0,3,2), 3, 5, 160); area((9,-9,5), (2,2,0), 4, 3, 90)
    if H > W: cam((-5.2,-15.4,1.9), (.1,2.6,2.35), 38)
    else: cam((-3.1,-9.8,1.5), (.1,2.6,1.95), 31)
elif which == 'cards':
    table = mat('t', (.012,.012,.012), .42, bump=.12, scale=60)
    card = mat('c', (.012,.012,.013), .52, bump=.08, scale=140, spec=.25)
    edge = mat('e', (.9,.9,.9), .5); foil = mat('f', (.93,.93,.93), .16, 1)
    box((40,40,.2), table, (0,0,-.1))
    import random; random.seed(4)
    t = .035
    for i in range(16):
        r = math.radians(random.uniform(-2.2,2.2)) + i*.006
        box((3.5,2,t*.9), edge if i in (3,8,12) else card, (random.uniform(-.03,.03),random.uniform(-.03,.03),t*(i+.5)), (0,0,r), .006, 2)
    top = t*16
    text('SHÆXOR', foil, 1.02, (0,0,top+.004), (0,0,.096), (.92,1.3), .002)
    lean = box((3.5,2,t*.9), card, (2.95,-1.35,.42), (0,math.radians(-17),-.5), .006, 2)
    n = Vector((0,0,1)); 
    o = text('MATCH THE CROWD\nAND YOU CANCEL OUT.', foil, .34, (0,0,t*.5+.002), (0,0,0), (.92,1.3), .001); o.parent = lean
    area((1.2,6.6,4.7), (0,0,.3), 8, 1.5, 420); area((5,3,2.2), (0,0,.3), .5, 5, 120); area((-1,-5,6), (0,0,0), 5, 2, 60)
    if H > W: cam((-1.5,-6.6,5.4), (.1,.05,.25), 58, 2.4, (0,-.3,top))
    else: cam((-1.1,-6.3,4.3), (.75,-.25,.2), 58, 2.4, (0,-.4,top))
elif which == 'speaker':
    gloss = mat('g', (.006,.006,.006), .13, 0, 1); satin = mat('s', (.02,.02,.021), .36, .7); steel = mat('st', (.75,.75,.76), .17, 1)
    m = mat('mesh', (.03,.03,.031), .42, .8)
    box((40,40,.2), mat('fl',(.008,.008,.008),.3), (0,0,-.1))
    cyl(1.9,.5, mat('p',(.02,.02,.02),.55,bump=.25,scale=20), (0,0,.25), bevel=.03)
    z = .5; R = .8
    import bmesh
    # capsule body: dome, woven wall, dome
    def dome(zc, up, mt):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=R); o = bpy.context.object
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co.z < -1e-4 if up else v.co.z > 1e-4)], context='VERTS'); bm.to_mesh(o.data)
        bpy.ops.object.shade_smooth(); return put(o, mt, (0,0,zc))
    b0 = z+.82; b1 = b0+1.7
    P = int(sys.argv[6]) if len(sys.argv) > 6 else 0; N = int(sys.argv[7]) if len(sys.argv) > 7 else 1; u = P / N
    sm = lambda x: (lambda t: t*t*t*(t*(6*t-15)+10))(min(1, max(0, x)))
    k = sm((u-.08)/.3) * (1 - sm((u-.62)/.3))
    def grp(lift, turn=0):
        e = bpy.data.objects.new('g', None); sc.collection.objects.link(e); e.location = (0,0,lift*k); e.rotation_euler = (0,0,turn); return e
    gw, gd, gc = grp(.95, sm(u)*math.tau/8), grp(1.62), grp(2.3)
    def to(g, *os):
        for o in os: o.parent = g
    dome(b0, False, gloss); to(gc, dome(b1, True, gloss))
    cyl(R*.97,.03,gloss,(0,0,b0-.01)); cyl(.3, 1.5, steel, (0,0,(b0+b1)/2), bevel=.03)
    for zz in (-.45,-.15,.15,.45): cyl(.306,.035, white if abs(zz) < .2 else gloss, (0,0,(b0+b1)/2+zz), bevel=0)
    to(gw, cyl(R*.955, 1.7, mat('in',(.002,.002,.002),.9), (0,0,(b0+b1)/2), bevel=0))
    cone = mat('cone',(.05,.05,.052),.45,.3)
    to(gd, cyl(R*.9,.12,gloss,(0,0,b1-.1)), cyl(.34,.2,cone,(0,0,b1+.0),r2=.68,bevel=0))
    bpy.ops.mesh.primitive_torus_add(major_radius=.69, minor_radius=.05, major_segments=128, minor_segments=20); bpy.ops.object.shade_smooth(); to(gd, put(bpy.context.object, steel, (0,0,b1+.08)))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=.24); bpy.ops.object.shade_smooth(); to(gd, put(bpy.context.object, steel, (0,0,b1+.1), scale=(1,1,.6)))
    to(gc, cyl(R*.985,.04,steel,(0,0,b1)))
    # wall of vertical fins, the detail that catches the light
    N = 96
    for i in range(N):
        a = i/N*math.tau
        to(gw, box((.075,.018,1.62), satin, (math.cos(a)*(R-.036), math.sin(a)*(R-.036), (b0+b1)/2), (0,0,a), .007, 2))
    for zz in (b0, b1):
        bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=.02, major_segments=160, minor_segments=16); bpy.ops.object.shade_smooth(); to(gw, put(bpy.context.object, steel, (0,0,zz)))
    bpy.ops.mesh.primitive_torus_add(major_radius=.42, minor_radius=.011, major_segments=128, minor_segments=12); to(gc, put(bpy.context.object, white, (0,0,b1+.685)))
    area((-4.5,1.2,3.6), (0,0,2.6), 1.3, 8, 700); area((4.4,3,3.6), (0,0,2.6), .7, 8, 760); area((0,-1,9), (0,0,2), 3, 1.2, 260); area((-3.2,-7,3), (0,0,1.8), .6, 6, 150)
    cam((0,-15,3.9), (0,0,2.72), 74)
elif which == 'phone':
    body = mat('b', (.02,.02,.021), .25, 1); glass = mat('gl', (.002,.002,.002), .05, 0, 1)
    box((40,40,.2), mat('fl',(.01,.01,.01),.22,rvar=.08,scale=2), (0,0,-.1))
    piv = bpy.data.objects.new('p', None); sc.collection.objects.link(piv)
    parts = [box((2,.2,4.2), body, bevel=0), box((1.93,.02,4.13), glass, (0,-.1,0))]
    for o, w in ((parts[0], .27), (parts[1], .24)):
        # round the four corners seen from the front, then soften the rim
        bv = o.modifiers.new('v','BEVEL'); bv.width = w; bv.segments = 14; bv.limit_method = 'ANGLE'
    import bmesh
    for o, w, s in ((parts[0], .29, .035), (parts[1], .26, .004)):
        o.modifiers.clear(); bm = bmesh.new(); bm.from_mesh(o.data)
        e = [x for x in bm.edges if abs(x.verts[0].co.y - x.verts[1].co.y) > 1e-4]
        bmesh.ops.bevel(bm, geom=e, offset=w, segments=16, profile=.5, affect='EDGES'); bm.to_mesh(o.data)
        b = o.modifiers.new('b','BEVEL'); b.width = s; b.segments = 4; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(50)
        bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_auto_smooth()
    scr = mat('w2', (1,1,1), emit=1.5); dim = mat('w3', (.32,.32,.32), emit=1)
    parts += [text('SHÆXOR', scr, .92, (0,-.113,.62), (math.pi/2,0,0), (.86,2.5)),
              text('MAKE\nSOMETHING\nMATTER.', scr, .36, (-.8,-.113,-1.0), (math.pi/2,0,0), (.9,1.3), align='LEFT'),
              box((.5,.004,.12), mat('isl',(0,0,0),.1), (0,-.113,1.86), bevel=.0)]
    for o in parts: o.parent = piv
    piv.location = (0,0,2.22); piv.rotation_euler = (math.radians(-9),0,math.radians(27))
    area((-5,-1,4), (0,0,2), .8, 6, 260); area((4,3,4), (0,0,2), 1, 6, 420); area((0,2,7), (0,0,2), 4, 1, 160); area((3,-7,3), (0,0,2), .4, 5, 30)
    cam((0,-10.5,2.5), (0,0,2.12), 58)

elif which == 'word':
    gloss = mat('g', (.008,.008,.008), .16, 0, 1, spec=.6)
    side = mat('sd', (.02,.02,.02), .3, .6)
    pen = 0
    glyph = 'SHÆXOR'; xs = []
    full = text(glyph, gloss, 3.2, (0,0,0), (math.pi/2,0,0), (1.18,1.62), .26, .026)
    P = int(sys.argv[6]); N = int(sys.argv[7])
    u = P / N
    # two tall strips cross the letters, half a loop apart, and are dark when they wrap
    for k in (0, .5):
        v = (u/2 + k) % 1; x = -13 + 26*v; fade = math.sin(v*math.pi)**.7
        area((x,-5.5,1.5), (x*.55,0,0), .8, 9, 1000*fade + .01)
    area((0,-19,1), (0,0,0), 30, 9, 420); area((0,-1.2,7.5), (0,0,0), 16, .5, 420); area((0,-1.4,-7), (0,0,0), 16, .3, 130)
    area((-13,1.5,1), (0,0,0), 1, 8, 500); area((13,1.5,1), (0,0,0), 1, 8, 500)
    a = u*math.tau
    cam((math.sin(a)*.5,-13.5,-.35+math.cos(a)*.12), (0,0,0), 50)

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = S; sc.cycles.use_adaptive_sampling = True
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 6; sc.cycles.caustics_reflective = False
sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = out
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
bpy.ops.render.render(write_still=True)

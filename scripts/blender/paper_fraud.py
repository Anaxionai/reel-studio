# The research-fraud reel as one continuous 3D film, built and rendered by Blender with no window:
#   npm run film -- paper-fraud-3d --script scripts/blender/paper_fraud.py [--stills 105,440] [--blend]
# which runs:  blender -b --factory-startup --python <this file> -- --props <props.json> --out <folder>
#              [--frame 105,440] [--start 1 --end 1182] [--scale 67] [--save file.blend]
# Seven stations stand in a row in one dark lab. The camera never cuts: it travels from one to the next as
# each spoken line starts, and the AX Tutor hops along with it. Scene lengths and word timings come from the
# reel's props.json, so the picture follows the voice. `--frame` renders one still to check the look.
import json
import math
import sys

import bpy
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
arg = lambda name, default=None: argv[argv.index(name) + 1] if name in argv else default
OUT = arg("--out")
STILL = arg("--frame")
SCALE = int(arg("--scale", "67"))
FPS = 30
props = json.load(open(arg("--props"), encoding="utf8"))

# Scene starts in frames (Blender counts from 1) and every spoken word's frame.
S, WORDS, t = [], [], 0.0
for sc in props["scenes"]:
    S.append(round(t * FPS) + 1)
    WORDS += [(round((t + w["start"]) * FPS) + 1, round((t + w["end"]) * FPS) + 1) for w in sc.get("words", [])]
    t += sc["seconds"]
FRAMES = round(t * FPS)
at = lambda scene, seconds: S[scene] + round(seconds * FPS)  # frame of a moment inside a scene
GAP = 10.0  # distance between stations
X = [i * GAP for i in range(7)]

REVEAL = at(0, 3.48)  # "fake"
YEARS = at(1, 2.61)  # "sixteen years"
ZOOM, COPY, PASTE, ROTATE, RETRACT = at(2, 1.73), at(2, 2.96), at(2, 3.49), at(2, 4.08), at(2, 5.67)
FOUR = at(3, 2.66)  # "about four in a hundred"
SCAN = at(4, 2.6)  # "AI"
CHECK = at(5, 4.97)  # "check"

NAVY = (0.012, 0.02, 0.06, 1)
BLUE = (0.012, 0.45, 1.0, 1)
LIME = (0.68, 0.97, 0.01, 1)
RED = (0.9, 0.0, 0.0, 1)
PAPER = (0.82, 0.84, 0.88, 1)
INK = (0.03, 0.035, 0.05, 1)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
scene = bpy.context.scene
try:
    FONT = bpy.data.fonts.load("C:/Windows/Fonts/arialbd.ttf")
except Exception:
    FONT = None


def mat(name, colour, rough=0.5, emit=0.0, metal=0.0, alpha=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = colour
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Alpha"].default_value = alpha
    if emit:
        b.inputs["Emission Color"].default_value = colour
        b.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        try:
            m.surface_render_method = "BLENDED"
        except Exception:
            pass
    return m


M_FLOOR = mat("floor", NAVY, rough=0.18)
M_DESK = mat("desk", (0.02, 0.045, 0.16, 1), rough=0.35)
M_DARK = mat("dark", (0.01, 0.018, 0.05, 1), rough=0.3)
M_BLUE = mat("blue", BLUE, rough=0.4, emit=0.9)
M_FAR = mat("far", BLUE, emit=0.35)
M_LIME = mat("lime", LIME, rough=0.4, emit=1.1)
M_BEAM = mat("beam", LIME, emit=4.0, alpha=0.55)
M_PAPER = mat("paper", PAPER, rough=0.7)
M_GEL = mat("gel", (0.6, 0.63, 0.7, 1), rough=0.6)
M_INK = mat("ink", INK, rough=0.6)
M_LINE = mat("line", (0.45, 0.48, 0.55, 1), rough=0.7)
M_COVER = mat("cover", (0.01, 0.12, 0.5, 1), rough=0.3)
M_BODY = mat("body", (0.006, 0.01, 0.022, 1), rough=0.25)
M_WHITE = mat("white", (1, 1, 1, 1), emit=1.6)
M_RED = mat("red", RED, emit=2.2)
M_REDMATT = mat("redmatt", (0.75, 0.02, 0.02, 1), rough=0.45, emit=0.5)
M_METAL = mat("metal", (0.5, 0.6, 0.75, 1), rough=0.2, metal=1.0)
M_GLASS = mat("glass", (0.6, 0.85, 1.0, 1), rough=0.05, alpha=0.16)


def finish(ob, material, bevel=0.0, parent=None):
    ob.data.materials.append(material)
    if bevel:
        mod = ob.modifiers.new("bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 5
    if hasattr(ob.data, "polygons"):
        for p in ob.data.polygons:
            p.use_smooth = True
    if parent:
        ob.parent = parent
    return ob


def box(name, size, loc, material, bevel=0.0, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    return finish(ob, material, bevel, parent)


def ball(name, r, loc, material, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=24, ring_count=12)
    return finish(bpy.context.object, material, 0, parent)


def rod(name, r, depth, loc, material, rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=32)
    return finish(bpy.context.object, material, 0, parent)


def text(body, size, loc, material, parent=None, depth=0.1, rot=(math.radians(90), 0, 0)):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    ob = bpy.context.object
    ob.data.body = body
    ob.data.size = size
    ob.data.extrude = depth
    ob.data.bevel_depth = 0.012
    ob.data.align_x = "CENTER"
    if FONT:
        ob.data.font = FONT
    return finish(ob, material, 0, parent)


def empty(name, loc=(0, 0, 0), parent=None):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    scene.collection.objects.link(e)
    if parent:
        e.parent = parent
    return e


def key(ob, path, frame, value):
    setattr(ob, path, value)
    ob.keyframe_insert(path, frame=frame)


def pop(ob, frame, to=1.0):
    """Not there, then snaps on a little too big and settles."""
    for f, s in [(1, 0.0), (frame - 1, 0.0), (frame + 4, to * 1.16), (frame + 9, to)]:
        if f >= 1:
            key(ob, "scale", f, (s, s, s))


def gel(name, parent, loc, flip=1, w=0.9, h=0.42):
    """A lab-style panel of dark bands with a red frame that can snap on. `flip` -1 is the same panel turned round."""
    panel = empty(name, loc, parent)
    box("g", (w, h, 0.012), (0, 0, 0), M_GEL, parent=panel)
    for bx, by, bw in [(-0.14, 0.09, 0.09), (0.0, 0.09, 0.06), (0.14, 0.09, 0.1), (-0.14, 0.0, 0.05), (0.0, 0.0, 0.1), (0.14, 0.0, 0.07), (-0.14, -0.09, 0.1), (0.14, -0.09, 0.06)]:
        box("b", (bw * 1.6 * w / 0.9, 0.035 * h / 0.42, 0.012), (bx * 2.4 * flip * w / 0.9, by * 1.4 * flip * h / 0.42, 0.012), M_INK, bevel=0.004, parent=panel)
    frame = empty(name + "f", (0, 0, 0.02), panel)
    e = 0.035 * w
    for fx, fy, fw, fh in [(0, h / 2 + e / 2, w + 2 * e, e), (0, -h / 2 - e / 2, w + 2 * e, e), (w / 2 + e / 2, 0, e, h), (-w / 2 - e / 2, 0, e, h)]:
        box("e", (fw, fh, 0.03), (fx, fy, 0), M_RED, parent=frame)
    frame.scale = (0, 0, 0)  # hidden until something pops it on
    return panel, frame


def magnifier(parent):
    g = empty("glass", parent=parent)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.34, minor_radius=0.04, major_segments=48, minor_segments=12)
    finish(bpy.context.object, M_METAL, parent=g)
    rod("lens", 0.33, 0.02, (0, 0, 0), M_GLASS, parent=g)
    rod("handle", 0.045, 0.55, (0.44, -0.44, 0), M_LIME, rot=(math.radians(90), 0, math.radians(45)), parent=g)
    return g


def lamp(name, kind, loc, energy, colour, size=1.0, aim=(0, 0, 0), parent=None):
    data = bpy.data.lights.new(name, kind)
    data.energy = energy
    data.color = colour
    if kind == "AREA":
        data.size = size
    ob = bpy.data.objects.new(name, data)
    ob.location = loc
    ob.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(ob)
    if parent:
        ob.parent = parent
    return ob


def flash(name, parent, loc, colour, keys):
    """A point light whose strength is keyed: [(frame, watts), ...]."""
    l = lamp(name, "POINT", loc, 0, colour, parent=parent)
    for f, e in keys:
        l.data.energy = e
        l.data.keyframe_insert("energy", frame=f)
    return l


# ---------------- the room ----------------
box("floor", (160, 60, 0.1), (30, 0, -1.3), M_FLOOR)
box("path", (80, 0.07, 0.02), (30, -2.6, -1.24), M_LIME)
for i in range(30):  # glowing shapes far behind: they blur into soft lights
    w, h = 0.6 + (i * 7 % 5) * 0.35, 0.5 + (i * 11 % 6) * 0.45
    box(f"far{i}", (w, 0.1, h), (-8 + i * 2.7, 11 + (i % 4) * 0.8, 1.6 + (i * 13 % 7) * 0.55), M_LIME if i % 6 == 4 else M_FAR, bevel=0.04)
box("shelf", (84, 0.7, 0.12), (30, 4.9, 0.05), M_DESK, bevel=0.04)
for i in range(70):
    ball("flask", 0.2 + (i % 3) * 0.05, (-6.5 + i * 1.05, 4.9, 0.33), M_GLASS)
    rod("neck", 0.065, 0.4, (-6.5 + i * 1.05, 4.9, 0.72), M_GLASS)
ST = [empty(f"station{i}", (X[i], 0, 0)) for i in range(7)]
for i, (w, d) in enumerate([(5.2, 3.2), (5.2, 3.4), (5.4, 3.4), (5.0, 5.0), (9.0, 2.6), (5.6, 6.5), (5.2, 3.4)]):
    box(f"plinth{i}", (w, d, 1.2), (0, 0.2, -0.62), M_DESK, bevel=0.08, parent=ST[i])

# ---------------- 1. the journal: figures caught under the glass ----------------
book = empty("book", parent=ST[0])
box("cover", (2.5, 1.7, 0.06), (0, 0, 0.03), M_COVER, bevel=0.025, parent=book)
for side in (-1, 1):
    page = empty(f"page{side}", (side * 0.6, 0, 0.1), book)
    page.rotation_euler = (0, math.radians(side * 5), 0)
    box("sheet", (1.16, 1.56, 0.07), (0, 0, 0), M_PAPER, bevel=0.02, parent=page)
    if side < 0:
        box("head", (0.7, 0.08, 0.012), (-0.12, 0.6, 0.04), M_INK, parent=page)
        for r in range(9):
            box("l", (0.92 - (0.3 if r % 4 == 3 else 0), 0.035, 0.01), (-(0.15 if r % 4 == 3 else 0), 0.42 - r * 0.115, 0.04), M_LINE, parent=page)
    else:
        for n, (py, flip) in enumerate([(0.36, 1), (-0.2, -1)]):
            _, fr = gel(f"fig{n}", page, (0, py, 0.04), flip)
            pop(fr, REVEAL + n * 4)
        for r in range(3):
            box("cap", (0.8, 0.03, 0.01), (0, -0.52 - r * 0.07, 0.04), M_LINE, parent=page)
for f, z, rot in [(1, 4.2, 14), (14, 0.0, 0), (18, 0.07, -1.5), (24, 0.0, 0)]:
    key(book, "location", f, (0, 0, z))
    key(book, "rotation_euler", f, (math.radians(rot), 0, math.radians(rot / 2)))
g1 = magnifier(ST[0])
for f, loc, tilt in [(1, (4.2, -1.6, 1.8), 50), (REVEAL - 60, (4.2, -1.6, 1.8), 50), (REVEAL - 40, (1.3, 0.05, 0.75), 24), (REVEAL - 30, (0.6, 0.42, 0.5), 14), (REVEAL - 6, (0.62, 0.2, 0.52), 14), (REVEAL + 10, (0.6, -0.15, 0.5), 14), (S[1], (0.64, -0.2, 0.52), 16)]:
    key(g1, "location", f, loc)
    key(g1, "rotation_euler", f, (math.radians(tilt), math.radians(-tilt / 3), 0))
flash("alarm1", ST[0], (0.6, 0.1, 0.9), (1, 0.03, 0.02), [(1, 0), (REVEAL - 1, 0), (REVEAL + 3, 160), (REVEAL + 12, 60), (S[1] + 20, 70)])

# ---------------- 2. sixteen years: the year stands there while a tower of years stacks up ----------------
y2006 = text("2006", 0.95, (-0.95, -0.5, 0.0), M_WHITE, ST[1], depth=0.16)
pop(y2006, S[1] + 6)
for n in range(16):  # one slab a year, dropping faster and faster
    slab = box(f"year{n}", (1.5, 1.0, 0.2), (0, 0, 0), M_LIME if n == 15 else (M_BLUE if n % 2 else M_DARK), bevel=0.04)
    slab.parent = ST[1]
    land = YEARS + round(n * 3.4)
    z = 0.1 + n * 0.225
    twist = math.radians((n * 37 % 13) - 6)
    key(slab, "location", 1, (1.05, 0.5, 9))
    key(slab, "location", land - 7, (1.05, 0.5, z + 5))
    key(slab, "location", land, (1.05, 0.5, z))
    key(slab, "location", land + 2, (1.05, 0.5, z + 0.05))
    key(slab, "location", land + 5, (1.05, 0.5, z))
    slab.rotation_euler = (0, 0, twist)
    if n % 4 == 0:
        text(str(2006 + n), 0.15, (0, -0.51, -0.055), M_WHITE, slab, depth=0.01)
n16 = text("16", 0.9, (1.05, 0.5, 0.1 + 16 * 0.225 + 0.05), M_LIME, ST[1], depth=0.14)
pop(n16, YEARS + 60)

# ---------------- 3. copy, paste, rotate: one panel turns round, lands on the other, and gets stamped ----------------
wall = empty("wall", (0, 0.4, 1.95), ST[2])
wall.rotation_euler = (math.radians(78), 0, 0)
pa, fa = gel("A", wall, (-0.95, 0, 0), 1, w=1.7, h=0.95)
pb, fb = gel("B", wall, (0.95, 0, 0), -1, w=1.7, h=0.95)
for p in (pa, pb):
    pop(p, S[2] + 8 + (4 if p is pb else 0))
key(pa, "location", COPY, (-0.95, 0, 0))
key(pa, "location", PASTE + 6, (-0.3, 0, 0))
key(pa, "location", ROTATE + 22, (0, 0, 0))
key(pb, "location", COPY - 4, (0.95, 0, 0))
key(pb, "location", COPY + 6, (0.95, 0.1, 0.55))  # lifts off the wall
key(pb, "location", ROTATE, (0.6, 0.1, 0.6))
key(pb, "location", ROTATE + 16, (0.1, 0.02, 0.2))
key(pb, "location", ROTATE + 22, (0, 0, 0.03))  # lands on the first: a perfect match
key(pb, "rotation_euler", PASTE, (0, 0, 0))
key(pb, "rotation_euler", ROTATE + 14, (0, 0, math.radians(180)))
pop(fa, ROTATE + 22)
pop(fb, ROTATE + 22)
g3 = magnifier(ST[2])
for f, loc in [(S[2], (-4.5, -2.5, 1.0)), (ZOOM - 14, (-4.5, -2.5, 1.0)), (ZOOM + 4, (-0.9, -0.6, 2.0)), (COPY - 6, (-0.2, -0.6, 1.9)), (COPY + 10, (0.9, -0.7, 2.1)), (PASTE + 8, (0.9, -0.7, 2.1)), (ROTATE + 6, (4.6, -2.0, 2.8))]:
    key(g3, "location", f, loc)
g3.rotation_euler = (math.radians(78), 0, 0)
stamp = empty("stamp", parent=ST[2])
box("slab", (3.3, 0.16, 0.74), (0, 0, 0), M_REDMATT, bevel=0.06, parent=stamp)
text("RETRACTED", 0.44, (0, -0.09, -0.16), M_WHITE, stamp, depth=0.03)
for f, loc, s, rz in [(1, (0, -1.6, 9), 1.0, 0), (RETRACT - 6, (0, -1.6, 6.5), 1.7, 0), (RETRACT, (0, -0.55, 1.95), 1.0, -9), (RETRACT + 3, (0, -0.62, 2.0), 1.06, -9), (RETRACT + 8, (0, -0.55, 1.95), 1.0, -9)]:
    key(stamp, "location", f, loc)
    key(stamp, "scale", f, (s, s, s))
    key(stamp, "rotation_euler", f, (math.radians(-12), math.radians(rz), 0))
flash("alarm3", ST[2], (0, -1.2, 1.6), (1, 0.03, 0.02), [(1, 0), (ROTATE + 21, 0), (ROTATE + 25, 260), (ROTATE + 36, 90), (RETRACT, 90), (RETRACT + 3, 420), (RETRACT + 14, 140), (S[3] + 20, 140)])

# ---------------- 4. about four in a hundred: a hundred papers, four rise red ----------------
BAD = {(2, 7), (5, 3), (7, 8), (8, 1)}
for r in range(10):
    for c in range(10):
        sheet = empty(f"s{r}_{c}", ((c - 4.5) * 0.44, (r - 4.5) * 0.44 + 0.2, 0.02), ST[3])
        bad = (r, c) in BAD
        box("p", (0.32, 0.38, 0.03), (0, 0, 0), M_RED if bad else M_PAPER, bevel=0.01, parent=sheet)
        if not bad:
            box("pl", (0.2, 0.03, 0.035), (0, 0.1, 0), M_LINE, parent=sheet)
        pop(sheet, S[3] + 10 + r * 2 + c)
        if bad:  # rises, tips toward the camera and hangs there
            for f, z, tip in [(FOUR, 0.02, 0), (FOUR + 10, 0.95, 62), (FOUR + 16, 0.82, 55)]:
                key(sheet, "location", f + (r % 3) * 3, ((c - 4.5) * 0.44, (r - 4.5) * 0.44 + 0.2, z))
                key(sheet, "rotation_euler", f + (r % 3) * 3, (math.radians(tip), 0, 0))
flash("alarm4", ST[3], (0, 0, 1.6), (1, 0.03, 0.02), [(1, 0), (FOUR, 0), (FOUR + 12, 300), (S[4], 220)])

# ---------------- 5. AI scan: slow by eye, then a blur of pages through the beam ----------------
box("belt", (9.4, 1.3, 0.16), (0, 0, 0.06), M_DARK, bevel=0.05, parent=ST[4])
for sx in (-1, 1):
    box("pillar", (0.24, 0.3, 2.0), (0, sx * 0.85, 1.0), M_BLUE, bevel=0.06, parent=ST[4])
box("top", (0.34, 2.1, 0.3), (0, 0, 2.05), M_BLUE, bevel=0.08, parent=ST[4])
beam = box("beam", (0.05, 1.4, 1.8), (0, 0, 1.0), M_BEAM, parent=ST[4])
for f in range(S[4], S[5] + 20, 2):
    on = 1.0 if f >= SCAN else 0.0
    key(beam, "scale", f, (on * (1.0 + 0.6 * math.sin(f * 1.3)), on, on))
travel = lambda f: (min(f, SCAN) - S[4]) * 0.022 + max(0, f - SCAN) * 0.3  # crawl, then rush
for n in range(12):
    page = empty(f"cv{n}", parent=ST[4])
    box("p", (0.62, 0.84, 0.03), (0, 0, 0), M_PAPER, bevel=0.012, parent=page)
    gel(f"cg{n}", page, (0, 0.14, 0.02), 1, w=0.46, h=0.26)
    flagged = empty("flag", (0, 0, 0.03), page)
    box("x", (0.66, 0.88, 0.02), (0, 0, 0), M_RED, bevel=0.012, parent=flagged)
    for f in range(S[4] - 12, S[5] + 16):
        x = ((n * 0.86 + travel(f) + 5.16) % 10.32) - 5.16
        key(page, "location", f, (x, 0, 0.17))
        # Every fourth page is a bad one: it comes out of the beam marked red.
        show = 1.0 if (n % 4 == 1 and f >= SCAN and x > 0.1) else 0.0
        key(flagged, "scale", f, (show, show, show))
flash("scanlight", ST[4], (0, -0.6, 1.2), (0.6, 1.0, 0.05), [(1, 0), (SCAN - 1, 0), (SCAN + 4, 260), (S[5] + 20, 200)])

# ---------------- 6. checked before publishing: the gate opens only on a green tick ----------------
for sx in (-1, 1):
    box("post", (0.36, 0.36, 2.9), (sx * 1.25, 0.6, 1.45), M_DESK, bevel=0.08, parent=ST[5])
    box("glow", (0.08, 0.08, 2.5), (sx * 1.25, 0.4, 1.45), M_BLUE, parent=ST[5])
box("lintel", (3.2, 0.44, 0.62), (0, 0.6, 3.05), M_DESK, bevel=0.1, parent=ST[5])
text("JOURNAL", 0.36, (0, 0.37, 2.92), M_WHITE, ST[5], depth=0.03)
arm = empty("arm", (-1.25, 0.3, 0.95), ST[5])
for k in range(6):
    box("stripe", (0.4, 0.1, 0.14), (0.25 + k * 0.4, 0, 0), M_RED if k % 2 == 0 else M_WHITE, parent=arm)
key(arm, "rotation_euler", CHECK + 2, (0, 0, 0))
key(arm, "rotation_euler", CHECK + 14, (0, math.radians(-82), 0))
key(arm, "rotation_euler", CHECK + 18, (0, math.radians(-76), 0))
paper6 = empty("paper6", parent=ST[5])
box("p", (0.95, 0.03, 1.25), (0, 0, 0), M_PAPER, bevel=0.012, parent=paper6)
gp, _ = gel("g6", paper6, (0, -0.03, 0.25), 1, w=0.72, h=0.4)
gp.rotation_euler = (math.radians(90), 0, 0)
for r in range(4):
    box("l", (0.7, 0.012, 0.035), (0, -0.02, -0.12 - r * 0.11), M_LINE, parent=paper6)
for f, y, z in [(S[5] - 10, -4.5, 1.0), (S[5] + 34, -0.9, 1.0), (CHECK + 12, -0.9, 1.05), (CHECK + 34, 2.4, 1.0), (S[6], 3.4, 1.0)]:
    key(paper6, "location", f, (0, y, z + 0.0))
ring = empty("ring", (0, -0.95, 1.0), ST[5])  # a lime ring that runs up and down the page: the check
bpy.ops.mesh.primitive_torus_add(major_radius=0.78, minor_radius=0.025, major_segments=48, minor_segments=8)
finish(bpy.context.object, M_BEAM, parent=ring)
for f in range(S[5] + 34, CHECK + 2, 3):
    key(ring, "location", f, (0, -0.95, 1.0 + 0.6 * math.sin((f - S[5]) / 6)))
    key(ring, "scale", f, (1, 0.25, 1))
key(ring, "scale", S[5] + 30, (0, 0, 0))
key(ring, "scale", CHECK + 6, (0, 0, 0))
tick = empty("tick", (0, -1.1, 2.15), ST[5])
box("t1", (0.22, 0.12, 0.6), (-0.3, 0, -0.08), M_LIME, bevel=0.05, rot=(0, math.radians(-42), 0), parent=tick)
box("t2", (0.22, 0.12, 1.15), (0.22, 0, 0.14), M_LIME, bevel=0.05, rot=(0, math.radians(36), 0), parent=tick)
pop(tick, CHECK, 0.9)
flash("go", ST[5], (0, -1.2, 2.0), (0.6, 1.0, 0.05), [(1, 0), (CHECK - 1, 0), (CHECK + 4, 380), (S[6] + 20, 240)])

# ---------------- 7. the question ----------------
q = text("?", 3.4, (0.75, 0.3, 0.0), M_LIME, ST[6], depth=0.3)
for f, z, s in [(1, 9, 1.0), (S[6] - 2, 9, 1.0), (S[6] + 10, 0.0, 1.0), (S[6] + 13, 0.0, 0.88), (S[6] + 18, 0.45, 1.04), (S[6] + 24, 0.0, 1.0)]:
    key(q, "location", f, (0.75, 0.3, z))
    key(q, "scale", f, (1 + (1 - s), 1, s))
for f in range(S[6] + 24, FRAMES + 1, 6):
    key(q, "rotation_euler", f, (math.radians(90), 0, math.radians(8 * math.sin((f - S[6]) / 14))))

# ---------------- the AX Tutor in 3D: hops from station to station, looks at what matters, talks ----------------
HOME = [(-1.25, 1.25), (-1.1, 1.5), (-1.3, -0.5), (1.55, 2.5), (-1.9, 1.6), (1.9, -0.6), (-1.25, -0.2)]
LOOK = [-30, -34, 20, -24, -5, 30, 14]  # degrees turned toward each station's subject
JUMPS = [REVEAL, ROTATE + 22, RETRACT + 2, FOUR + 10, SCAN + 4, CHECK + 2]
tutor = empty("tutor")
box("rim", (1.12, 0.42, 1.06), (0, 0, 0), M_BLUE, bevel=0.2, parent=tutor)
box("face", (1.02, 0.6, 0.96), (0, 0, 0), M_BODY, bevel=0.18, parent=tutor)
hands = {}
for side in (-1, 1):
    for half in (-1, 1):
        box("eye", (0.2, 0.03, 0.05), (side * 0.24, -0.31, 0.1 + half * 0.062), M_WHITE, bevel=0.012, rot=(0, math.radians(half * side * 36), 0), parent=tutor)
    hands[side] = ball("hand", 0.11, (side * 0.74, -0.1, -0.18), M_BLUE, parent=tutor)
    rod("leg", 0.07, 0.24, (side * 0.24, 0, -0.62), M_BLUE, parent=tutor)
    box("foot", (0.24, 0.3, 0.1), (side * 0.24, -0.05, -0.76), M_BLUE, bevel=0.04, parent=tutor)
mouth = box("mouth", (0.16, 0.03, 0.06), (0, -0.31, -0.17), M_WHITE, bevel=0.02, parent=tutor)
rod("stalk", 0.03, 0.16, (0, 0, 0.6), M_BLUE, parent=tutor)
ball("tip", 0.07, (0, 0, 0.7), M_LIME, parent=tutor)
smooth = lambda u: u * u * (3 - 2 * u)


def tutor_at(f):
    """Where the tutor is and how it leans on frame f: at home it bobs; between stations it leaps in an arc."""
    i = max(k for k in range(7) if f >= S[k] - 6)
    x, y = X[i] + HOME[i][0], HOME[i][1]
    z, lean, turn = 0.95 + math.sin(f / 9) * 0.05, 0.0, LOOK[i]
    if i > 0 and f < S[i] + 16:  # in the air: leaves a little before the line starts, lands a little after the camera
        u = smooth((f - (S[i] - 6)) / 22)
        px, py = X[i - 1] + HOME[i - 1][0], HOME[i - 1][1]
        x, y = px + (x - px) * u, py + (y - py) * u
        z += math.sin(math.pi * u) * 1.5
        lean = math.sin(math.pi * u) * 24
        turn = LOOK[i - 1] + (LOOK[i] - LOOK[i - 1]) * u
    for j in JUMPS:  # a start of surprise on each reveal
        if j <= f < j + 10:
            z += math.sin((f - j) / 10 * math.pi) * 0.32
    return (x, y, z), (0, math.radians(lean), math.radians(turn))


for f in range(1, FRAMES + 1, 2):
    loc, rot = tutor_at(f)
    key(tutor, "location", f, loc)
    key(tutor, "rotation_euler", f, rot)
    for side in (-1, 1):  # hands trail the body; in the last scene one waves
        wave = side == 1 and f > S[6] + 20
        hz = (0.42 + 0.1 * math.sin(f / 2.2)) if wave else (-0.18 + math.sin((f - 5) / 9) * 0.05)
        hx = side * (0.86 + (0.08 * math.sin(f / 2.2 + 1) if wave else 0))
        key(hands[side], "location", f, (hx, -0.1, hz))
key(mouth, "scale", 1, (1, 1, 1))
for a, b in WORDS:  # the mouth opens on each spoken word
    key(mouth, "scale", max(1, a - 1), (1, 1, 1))
    key(mouth, "scale", a + 2, (0.8, 1, 2.3))
    key(mouth, "scale", max(a + 4, min(b, a + 7)), (1, 1, 1))

# ---------------- light and camera: both travel with the story ----------------
rig = empty("rig")
lamp("key", "AREA", (-2.5, -3.5, 5), 520, (0.85, 0.92, 1.0), 4, parent=rig)
lamp("rim", "AREA", (3, 5, 3), 450, (0.1, 0.5, 1.0), 3, aim=(0, 0.5, 0.5), parent=rig)
lamp("side", "POINT", (-3.4, 0.4, 0.8), 160, (0.7, 1.0, 0.1), parent=rig)
world = bpy.data.worlds.new("w")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.008, 0.03, 1)
scene.world = world

cam_data = bpy.data.cameras.new("cam")
cam_data.lens = 34
cam_data.dof.use_dof = True
cam_data.dof.aperture_fstop = 2.4
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
target = empty("target")
cam_data.dof.focus_object = target
track = cam.constraints.new("TRACK_TO")
track.target = target
track.track_axis = "TRACK_NEGATIVE_Z"
track.up_axis = "UP_Y"
# (station, frame, camera position, what it looks at), positions relative to the station.
# The camera is still moving as each line starts and settles a moment after; it jolts closer on a reveal.
SHOTS = [
    (0, 1, (-3.6, -8.5, 6.5), (0, 0.6, 0.9)),
    (0, 34, (-0.9, -5.9, 4.0), (-0.2, 0.5, 0.75)),
    (0, REVEAL - 20, (-0.35, -5.4, 3.7), (-0.3, 0.5, 0.6)),
    (0, REVEAL, (-0.3, -5.3, 3.65), (-0.28, 0.5, 0.6)),
    (0, REVEAL + 3, (-0.3, -4.9, 3.4), (-0.25, 0.5, 0.55)),
    (0, S[1] - 8, (-0.22, -4.8, 3.35), (-0.25, 0.5, 0.55)),
    (1, S[1] + 14, (0.0, -8.4, 2.6), (0.0, 0.4, 1.25)),
    (1, YEARS, (0.1, -8.6, 2.7), (0.0, 0.4, 1.35)),
    (1, YEARS + 56, (0.5, -11.0, 4.4), (0.2, 0.4, 2.6)),
    (1, S[2] - 8, (0.5, -10.8, 4.3), (0.2, 0.4, 2.6)),
    (2, S[2] + 14, (0.0, -9.6, 2.9), (-0.1, 0.3, 1.85)),
    (2, COPY, (0.2, -9.2, 2.8), (-0.1, 0.3, 1.85)),
    (2, ROTATE + 22, (0.0, -8.6, 2.7), (-0.15, 0.3, 1.8)),
    (2, RETRACT, (0.0, -8.5, 2.7), (-0.15, 0.3, 1.8)),
    (2, RETRACT + 3, (0.0, -7.9, 2.6), (-0.15, 0.3, 1.8)),
    (2, S[3] - 8, (0.1, -8.0, 2.65), (-0.15, 0.3, 1.8)),
    (3, S[3] + 14, (0.0, -7.2, 7.4), (0.0, 0.5, 0.6)),
    (3, FOUR, (0.0, -6.9, 7.0), (0.0, 0.5, 0.6)),
    (3, FOUR + 14, (0.3, -6.2, 5.4), (0.0, 0.4, 0.75)),
    (3, S[4] - 8, (0.5, -6.0, 5.2), (0.0, 0.4, 0.75)),
    (4, S[4] + 14, (-4.6, -7.2, 4.0), (0.0, 0.2, 1.5)),
    (4, SCAN, (-4.2, -6.9, 3.8), (0.0, 0.2, 1.5)),
    (4, SCAN + 5, (-3.6, -6.2, 3.5), (0.1, 0.2, 1.45)),
    (4, S[5] - 8, (-3.2, -6.0, 3.4), (0.1, 0.2, 1.45)),
    (5, S[5] + 14, (0.3, -9.6, 3.0), (0.1, 0.3, 2.1)),
    (5, CHECK, (0.2, -9.0, 2.9), (0.1, 0.3, 2.1)),
    (5, CHECK + 4, (0.2, -8.3, 2.8), (0.1, 0.3, 2.1)),
    (5, S[6] - 8, (0.1, -8.2, 2.8), (0.1, 0.3, 2.1)),
    (6, S[6] + 14, (0.0, -9.4, 2.7), (0.0, 0.3, 2.0)),
    (6, FRAMES, (0.0, -8.4, 2.6), (0.0, 0.3, 2.0)),
]
for i, f, c, a in SHOTS:
    key(cam, "location", f, (X[i] + c[0], c[1], c[2]))
    key(target, "location", f, (X[i] + a[0], a[1], a[2]))
    key(rig, "location", f, (X[i], 0, 0))

# ---------------- render ----------------
r = scene.render
for engine in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        r.engine = engine
        break
    except Exception:
        pass
r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, SCALE
r.fps = FPS
try:
    scene.eevee.taa_render_samples = 20
    scene.eevee.use_raytracing = True
except Exception:
    pass
try:
    scene.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass
r.image_settings.file_format = "PNG"
print(f"FILM frames={FRAMES} starts={S}")
if arg("--save"):
    # A self-contained .blend to open or render on another computer: full size, frames next to the file.
    r.resolution_percentage = 100
    scene.frame_start, scene.frame_end = 1, FRAMES
    r.filepath = "//frames/f_"
    try:
        bpy.ops.file.pack_all()
    except Exception:
        pass
    bpy.ops.wm.save_as_mainfile(filepath=arg("--save"))
elif STILL:
    for f in [int(v) for v in STILL.split(",")]:
        scene.frame_set(f)
        r.filepath = f"{OUT}/still_{f:04d}.png"
        bpy.ops.render.render(write_still=True)
else:
    r.use_placeholder = True
    r.use_overwrite = False  # a stopped render carries on where it left off
    scene.frame_start, scene.frame_end = int(arg("--start", "1")), int(arg("--end", str(FRAMES)))
    r.filepath = f"{OUT}/f_"
    bpy.ops.render.render(animation=True)

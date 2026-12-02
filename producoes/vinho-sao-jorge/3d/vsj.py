"""
Vinho São Jorge — biblioteca 3D da produção (Blender 4.5, Cycles).

Todos os planos importam este módulo. Ele constrói as garrafas a partir das medidas extraídas
das fotos (dados/perfil-*.json), aplica os materiais e padroniza render e luz.
Unidades: metros. Eixo Z para cima. Garrafa com a base em z=0.
"""
import bpy, bmesh, math, os, sys, json
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(AQUI, "texturas")
FPS = 24

# ---------------------------------------------------------------------------
# Perfis (raio, z) em metros.
# NOVA: medida da silhueta de nova-embalagem-frente.jpg (borda esquerda, eixo x=548 px),
#       escala 0,0002 m/px (diâmetro do corpo 389 px = 7,8 cm). Topo da tampa y=20 px.
# ---------------------------------------------------------------------------
S = 0.0002
_NOVA_PX = [  # (y_px, raio_px) — do topo para a base
    (20, 0), (22, 38), (26, 55), (32, 64), (40, 70), (48, 73), (56, 74.5), (112, 74.5),
    (116, 70), (124, 70), (140, 72), (146, 66), (152, 63), (158, 66), (166, 72),
    (184, 75), (216, 81), (264, 90), (312, 101), (360, 112), (408, 126), (456, 143),
    (504, 161), (544, 175), (584, 186), (616, 191), (648, 193.5), (672, 194.5),
    (1250, 194.5), (1258, 189), (1288, 187), (1296, 194), (1328, 193), (1344, 189),
    (1368, 180), (1384, 166), (1394, 140), (1399, 100), (1400, 0),
]
TAMPA_BASE_PX = 114      # tampa: de 20 a 114 px
ROTULO_PX = (686, 1195)  # rótulo novo (inclui filetes)
Y_BASE = 1400


def perfil_nova():
    pts = [(r * S, (Y_BASE - y) * S) for y, r in _NOVA_PX]
    return list(reversed(pts))  # da base para o topo


ALTURA_NOVA = (Y_BASE - 20) * S
Z_TAMPA = (Y_BASE - TAMPA_BASE_PX) * S
R_CORPO = 194.5 * S
Z_ROT = ((Y_BASE - ROTULO_PX[1]) * S, (Y_BASE - ROTULO_PX[0]) * S)

# ANTIGA: PET de 750 ml (antiga-embalagem-foto.jpg). Foto em perspectiva, então as proporções
# foram estimadas pelos marcos visíveis: tampa mais baixa, gargalo curto com anel, ombro cônico
# reto e base petaloide. Altura igual à da nova, para a transformação acontecer no mesmo lugar.
_ANTIGA = [  # (z relativo 0..1, raio relativo ao corpo)
    (0.0, 0.0), (0.0, 0.80), (0.012, 0.93), (0.03, 0.97), (0.05, 0.92), (0.07, 0.99), (0.09, 1.0),
    (0.58, 1.0), (0.60, 0.99), (0.66, 0.92), (0.74, 0.74), (0.81, 0.55), (0.85, 0.44),
    (0.875, 0.40), (0.88, 0.47), (0.885, 0.47), (0.89, 0.40), (0.905, 0.39),
    (0.91, 0.41), (1.0, 0.41), (1.0, 0.0),
]
Z_ROT_ANT = (0.10, 0.555)  # fração da altura


def perfil_antiga():
    H = ALTURA_NOVA
    return [(rr * R_CORPO * 0.985, z * H) for z, rr in _ANTIGA]


# ---------------------------------------------------------------------------
# Utilidades de cena
# ---------------------------------------------------------------------------
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = FPS
    return sc


def args():
    """Argumentos depois de '--': --saida DIR --ini N --fim N --amostras N --escala F --still F"""
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    o = {"saida": "/tmp/vsj", "ini": 1, "fim": 1, "amostras": 48, "escala": 1.0, "still": None, "salvar": None}
    i = 0
    while i < len(a):
        k = a[i].lstrip("-")
        v = a[i + 1]
        o[k] = v if k in ("saida", "salvar") else float(v)
        i += 2
    for k in ("ini", "fim", "amostras"):
        o[k] = int(o[k])
    if o["still"] is not None:
        o["still"] = int(o["still"])
    return o


def render_setup(sc, o, ruido=0.02, motion_blur=False):
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.device = "CPU"
    c.samples = o["amostras"]
    c.use_adaptive_sampling = True
    c.adaptive_threshold = ruido
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.max_bounces = 10
    c.diffuse_bounces = 2
    c.glossy_bounces = 4
    c.transmission_bounces = 10
    c.transparent_max_bounces = 8
    c.volume_bounces = 0
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.blur_glossy = 1.0
    c.sample_clamp_indirect = 8
    sc.render.use_persistent_data = True
    sc.render.resolution_x = int(1080 * o["escala"])
    sc.render.resolution_y = int(1920 * o["escala"])
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.render.use_motion_blur = motion_blur
    sc.render.motion_blur_shutter = 0.4
    # Standard preserva as cores da marca (o AgX desloca o vermelho do rótulo para o rosa)
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = -0.6
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_depth = "8"
    sc.render.image_settings.compression = 15
    os.makedirs(o["saida"], exist_ok=True)
    sc.render.filepath = os.path.join(o["saida"], "q_")
    sc.frame_start, sc.frame_end = o["ini"], o["fim"]


def renderizar(sc, o):
    if o.get("salvar"):
        bpy.ops.wm.save_as_mainfile(filepath=o["salvar"])
    if o["still"] is not None:
        sc.frame_set(o["still"])
        sc.render.filepath = os.path.join(o["saida"], f"still_{o['still']:04d}.png")
        bpy.ops.render.render(write_still=True)
    else:
        bpy.ops.render.render(animation=True)


def mundo(sc, cor=(0.0015, 0.0013, 0.0012), forca=1.0):
    w = bpy.data.worlds.new("mundo")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*cor, 1)
    bg.inputs[1].default_value = forca
    sc.world = w
    return w


def camera(sc, nome="cam", lente=85, loc=(0, -1, 0.15), alvo=None, fstop=4.0, foco=None):
    cd = bpy.data.cameras.new(nome)
    cd.lens = lente
    cd.sensor_width = 36
    cd.clip_start = 0.005
    co = bpy.data.objects.new(nome, cd)
    sc.collection.objects.link(co)
    co.location = loc
    if alvo is not None:
        t = alvo if isinstance(alvo, bpy.types.Object) else vazio(sc, nome + "_alvo", alvo)
        c = co.constraints.new("TRACK_TO")
        c.target = t
        c.track_axis = "TRACK_NEGATIVE_Z"
        c.up_axis = "UP_Y"
    cd.dof.use_dof = fstop is not None
    if fstop:
        cd.dof.aperture_fstop = fstop
        if isinstance(foco, bpy.types.Object):
            cd.dof.focus_object = foco
        elif foco is not None:
            cd.dof.focus_distance = foco
    sc.camera = co
    return co


def vazio(sc, nome, loc=(0, 0, 0)):
    e = bpy.data.objects.new(nome, None)
    e.location = loc
    sc.collection.objects.link(e)
    return e


def luz_area(sc, nome, loc, alvo, energia, tam=(0.1, 0.6), cor=(1, 1, 1), forma="RECTANGLE", spread=None):
    L = bpy.data.lights.new(nome, "AREA")
    L.shape = forma
    L.size, L.size_y = tam
    L.energy = energia
    L.color = cor
    if spread is not None:
        L.spread = spread
    o = bpy.data.objects.new(nome, L)
    o.location = loc
    sc.collection.objects.link(o)
    t = alvo if isinstance(alvo, bpy.types.Object) else vazio(sc, nome + "_alvo", alvo)
    c = o.constraints.new("TRACK_TO")
    c.target = t
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    return o


def luz_spot(sc, nome, loc, alvo, energia, angulo=30, blend=0.3, cor=(1, 1, 1), raio=0.02):
    L = bpy.data.lights.new(nome, "SPOT")
    L.energy = energia
    L.spot_size = math.radians(angulo)
    L.spot_blend = blend
    L.color = cor
    L.shadow_soft_size = raio
    o = bpy.data.objects.new(nome, L)
    o.location = loc
    sc.collection.objects.link(o)
    t = alvo if isinstance(alvo, bpy.types.Object) else vazio(sc, nome + "_alvo", alvo)
    c = o.constraints.new("TRACK_TO")
    c.target = t
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    return o


def chave(obj, path, frames_vals, interp="BEZIER", easing="AUTO", idx=-1):
    """frames_vals: [(frame, valor)]; valor pode ser tupla para vetores."""
    for f, v in frames_vals:
        if isinstance(v, (tuple, list)):
            setattr(obj, path, v)
        else:
            if idx >= 0:
                getattr(obj, path)[idx] = v
            else:
                setattr(obj, path, v)
        obj.keyframe_insert(path, frame=f, index=idx)
    ad = obj.animation_data if hasattr(obj, "animation_data") else None
    if ad and ad.action:
        for fc in ad.action.fcurves:
            if fc.data_path == path:
                for k in fc.keyframe_points:
                    k.interpolation = interp
                    k.easing = easing


def suave(obj):
    """Curvas de câmera: easeInOutCubic aproximado com Bezier de alças automáticas 'clamped'."""
    ad = obj.animation_data
    if ad and ad.action:
        for fc in ad.action.fcurves:
            for k in fc.keyframe_points:
                k.interpolation = "BEZIER"
                k.handle_left_type = k.handle_right_type = "AUTO_CLAMPED"


# ---------------------------------------------------------------------------
# Malhas
# ---------------------------------------------------------------------------
def torno(nome, perfil, passos=128, fechar=True):
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in perfil]
    for a, b in zip(vs, vs[1:]):
        bm.edges.new((a, b))
    bmesh.ops.spin(bm, geom=bm.verts[:] + bm.edges[:], axis=(0, 0, 1), cent=(0, 0, 0),
                   angle=2 * math.pi, steps=passos, use_duplicate=False)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def cilindro_uv(nome, r, z0, z1, passos=192, seam_ang=math.pi / 2):
    """Cilindro aberto com UV de volta completa (u: 0..1 ao redor, v: base→topo).
    A costura fica em seam_ang (padrão: atrás da garrafa, frente = -Y)."""
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    anel0, anel1 = [], []
    for i in range(passos + 1):
        u = i / passos
        a = seam_ang + u * 2 * math.pi  # anti-horário visto de cima: o texto lê da esquerda para a direita vista de -Y
        anel0.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z0)))
        anel1.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z1)))
    for i in range(passos):
        f = bm.faces.new((anel0[i], anel0[i + 1], anel1[i + 1], anel1[i]))
        for l, (u, v) in zip(f.loops, [(i / passos, 0), ((i + 1) / passos, 0), ((i + 1) / passos, 1), (i / passos, 1)]):
            l[uvl].uv = (u, v)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(nome, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


# ---------------------------------------------------------------------------
# Materiais
# ---------------------------------------------------------------------------
def _mat(nome):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links


def mat_pet_vinho(nome="PET_vinho", tinta=(0.40, 0.035, 0.03), densidade=420.0):
    """PET escuro cheio de bebida: casca dielétrica lisa (brilho premium) + absorção volumétrica
    bordô. Quase preto de frente; acende em bordô com contraluz."""
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (1, 0.9, 0.85, 1)
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.015
    b.inputs["IOR"].default_value = 1.57
    b.inputs["Coat Weight"].default_value = 0.0
    va = n.new("ShaderNodeVolumeAbsorption")
    va.inputs["Color"].default_value = (*tinta, 1)
    va.inputs["Density"].default_value = densidade
    l.new(va.outputs[0], n["Material Output"].inputs["Volume"])
    return m


def mat_plastico(nome, cor, rugosidade=0.28, coat=0.3):
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rugosidade
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.08
    b.inputs["Subsurface Weight"].default_value = 0.08
    b.inputs["Subsurface Radius"].default_value = (0.004, 0.001, 0.001)
    return m


def _img(n, arquivo, nao_cor=False):
    t = n.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(os.path.join(TEX, arquivo), check_existing=True)
    t.interpolation = "Cubic"
    if nao_cor:
        t.image.colorspace_settings.name = "Non-Color"
    return t


def mat_rotulo_novo(nome="rotulo_novo"):
    """Papel com verniz: base da arte, filetes/cabeçalho em ouro metálico (máscara), arco branco
    acetinado. Microtextura de papel no bump."""
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    cor = _img(n, "rotulo-novo-4k.jpg")
    met = _img(n, "rotulo-novo-metal.png", True)
    l.new(cor.outputs[0], b.inputs["Base Color"])
    l.new(met.outputs[0], b.inputs["Metallic"])
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = 0.32
    mr.inputs["To Max"].default_value = 0.16
    l.new(met.outputs[0], mr.inputs["Value"])
    l.new(mr.outputs[0], b.inputs["Roughness"])
    b.inputs["Coat Weight"].default_value = 0.35
    b.inputs["Coat Roughness"].default_value = 0.12
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 900
    nz.inputs["Detail"].default_value = 4
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.04
    bp.inputs["Distance"].default_value = 0.0002
    l.new(nz.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs[0], b.inputs["Normal"])
    return m


def mat_rotulo_antigo(nome="rotulo_antigo"):
    """BOPP metalizado: o vermelho é filme metálico (brilho especular), branco/verde são tinta."""
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    cor = _img(n, "rotulo-antigo-4k.jpg")
    met = _img(n, "rotulo-antigo-metal.png", True)
    l.new(cor.outputs[0], b.inputs["Base Color"])
    l.new(met.outputs[0], b.inputs["Metallic"])
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = 0.35
    mr.inputs["To Max"].default_value = 0.12
    l.new(met.outputs[0], mr.inputs["Value"])
    l.new(mr.outputs[0], b.inputs["Roughness"])
    b.inputs["Coat Weight"].default_value = 0.5
    return m


def mat_ouro_antigo(nome="ouro_antigo", rug=0.28):
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.78, 0.55, 0.26, 1)
    b.inputs["Metallic"].default_value = 1.0
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 60
    nz.inputs["Detail"].default_value = 8
    mr = n.new("ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = rug * 0.6
    mr.inputs["To Max"].default_value = rug * 1.6
    l.new(nz.outputs[0], mr.inputs["Value"])
    l.new(mr.outputs[0], b.inputs["Roughness"])
    return m


# ---------------------------------------------------------------------------
# Garrafas
# ---------------------------------------------------------------------------
def _estrias_tampa(ob, n=60, prof=0.00045, z0=None, z1=None):
    """Estrias verticais da tampa via deslocamento procedural (onda radial)."""
    me = ob.data
    for v in me.vertices:
        r = math.hypot(v.co.x, v.co.y)
        if r < 1e-6 or not (z0 <= v.co.z <= z1):
            continue
        a = math.atan2(v.co.y, v.co.x)
        k = 1 - prof / r * (0.5 + 0.5 * math.cos(a * n)) ** 3
        v.co.x *= k
        v.co.y *= k


def garrafa_nova(sc, nome="nova", loc=(0, 0, 0), rot_z=0.0, passos=160):
    """Garrafa nova completa. Retorna o objeto pai (vazio) com corpo, tampa e rótulo."""
    pai = vazio(sc, nome, loc)
    perfil = perfil_nova()
    zt = Z_TAMPA
    corpo_pf = [(r, z) for r, z in perfil if z <= zt + 1e-6] + [(0.0125, zt), (0.0, zt)]
    corpo = torno(nome + "_corpo", corpo_pf, passos)
    corpo.data.materials.append(mat_pet_vinho())
    sub = corpo.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1
    # textura da base (pegada): ondulação sutil na faixa 0–0,03 m
    tampa_pf = [(0.0, zt - 0.0005), (0.0137, zt - 0.0005)] + [(r, z) for r, z in perfil if z > zt - 1e-6][::1]
    tampa_pf = [(0.0, zt - 0.001)] + [(74.5 * S, zt - 0.001)] + [(r, z) for r, z in perfil if z >= zt]
    tampa = torno(nome + "_tampa", tampa_pf, 360)
    _estrias_tampa(tampa, n=72, prof=0.00055, z0=zt + 0.002, z1=ALTURA_NOVA - 0.004)
    tampa.data.materials.append(mat_plastico("tampa_vermelha", (0.62, 0.012, 0.012), 0.22, 0.45))
    rot = cilindro_uv(nome + "_rotulo", R_CORPO + 0.00035, Z_ROT[0], Z_ROT[1], 256)
    rot.data.materials.append(mat_rotulo_novo())
    for o in (corpo, tampa, rot):
        o.parent = pai
    pai.rotation_euler = (0, 0, rot_z)
    return pai, corpo, tampa, rot


def garrafa_antiga(sc, nome="antiga", loc=(0, 0, 0), rot_z=0.0, passos=128, gravacao=True):
    pai = vazio(sc, nome, loc)
    H = ALTURA_NOVA
    perfil = perfil_antiga()
    zt = 0.875 * H
    corpo_pf = [(r, z) for r, z in perfil if z <= zt]
    corpo_pf += [(0.0, corpo_pf[-1][1])]
    corpo = torno(nome + "_corpo", corpo_pf, passos)
    pet = mat_pet_vinho("PET_antigo", tinta=(0.32, 0.07, 0.03), densidade=380)
    pet.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.04
    corpo.data.materials.append(pet)
    sub = corpo.modifiers.new("sub", "SUBSURF")
    sub.levels = sub.render_levels = 1
    tampa_pf = [(0.0, zt)] + [(r * 1.02, z) for r, z in perfil if z >= zt]
    tampa = torno(nome + "_tampa", tampa_pf, 240)
    _estrias_tampa(tampa, n=48, prof=0.0005, z0=zt + 0.004, z1=H - 0.003)
    tampa.data.materials.append(mat_plastico("tampa_antiga", (0.55, 0.02, 0.02), 0.3, 0.2))
    rot = cilindro_uv(nome + "_rotulo", R_CORPO * 0.985 + 0.0004, Z_ROT_ANT[0] * H, Z_ROT_ANT[1] * H, 256)
    rot.data.materials.append(mat_rotulo_antigo())
    objs = [corpo, tampa, rot]
    if gravacao:
        objs.append(_gravacao_ombro(sc, nome, pet))
    for o in objs:
        o.parent = pai
    pai.rotation_euler = (0, 0, rot_z)
    return pai, corpo, tampa, rot


def _gravacao_ombro(sc, nome, mat):
    """"São Jorge" em relevo no ombro (como na foto da embalagem antiga): texto extrudado,
    curvado sobre o ombro cônico."""
    H = ALTURA_NOVA
    out = []
    for i, (txt, z) in enumerate((("São", 0.705), ("Jorge", 0.655))):
        cu = bpy.data.curves.new(f"{nome}_grav{i}", "FONT")
        cu.body = txt
        cu.align_x = "CENTER"
        cu.align_y = "CENTER"
        cu.size = 0.026
        cu.extrude = 0.0006
        cu.resolution_u = 3
        ob = bpy.data.objects.new(f"{nome}_grav{i}", cu)
        sc.collection.objects.link(ob)
        ob.rotation_euler = (math.radians(90), 0, 0)
        zz = z * H
        r = _raio_antiga(zz)
        ob.location = (0, -r, zz)
        bpy.context.view_layer.objects.active = ob
        bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        mo = bpy.data.objects.new(f"{nome}_gravm{i}", me)
        sc.collection.objects.link(mo)
        mo.matrix_world = ob.matrix_world.copy()
        bpy.data.objects.remove(ob)
        # curvar: cada vértice vai para a superfície do cone, preservando a profundidade
        for v in mo.data.vertices:
            w = mo.matrix_world @ v.co
            prof = (-w.y) - r            # >0: para fora
            rz = _raio_antiga(w.z)
            ang = w.x / rz
            rr = rz + prof + 0.0002
            v.co = mo.matrix_world.inverted() @ Vector((rr * math.sin(ang), -rr * math.cos(ang), w.z))
        mo.data.materials.append(mat)
        out.append(mo)
    bpy.ops.object.select_all(action="DESELECT")
    for o in out:
        o.select_set(True)
    bpy.context.view_layer.objects.active = out[0]
    bpy.ops.object.join()
    return out[0]


def _raio_antiga(z):
    pf = perfil_antiga()
    for (r0, z0), (r1, z1) in zip(pf, pf[1:]):
        if z0 <= z <= z1 and z1 > z0:
            return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return R_CORPO


# ---------------------------------------------------------------------------
# Iluminação de estúdio do produto (low key, strips de recorte + contraluz âmbar)
# ---------------------------------------------------------------------------
def luz_produto(sc, alvo=(0, 0, 0.14), escala=1.0, chave_lado=-1, quente=(1.0, 0.78, 0.52)):
    z = alvo[2]
    ls = []
    ls.append(luz_area(sc, "recorte_E", (-0.32, 0.20, z + 0.02), (0, 0, z), 9 * escala, (0.04, 1.0), spread=math.radians(40)))
    ls.append(luz_area(sc, "recorte_D", (0.32, 0.20, z + 0.02), (0, 0, z), 9 * escala, (0.04, 1.0), spread=math.radians(40)))
    ls.append(luz_area(sc, "chave", (0.50 * chave_lado, -0.60, z + 0.22), (0, 0, z), 1.3 * escala, (0.22, 0.45), quente, spread=math.radians(60)))
    ls.append(luz_area(sc, "contra", (0.0, 0.55, z + 0.06), (0, 0, z + 0.04), 14 * escala, (0.14, 0.3), (1.0, 0.42, 0.22), spread=math.radians(50)))
    ls.append(luz_area(sc, "topo", (0.0, 0.05, z + 0.55), (0, 0, z + 0.1), 0.5 * escala, (0.3, 0.3)))
    return ls


def chao_espelho(sc, z=0.0, tam=1.2, rug=0.18, cor=(0.006, 0.0055, 0.005)):
    bpy.ops.mesh.primitive_plane_add(size=tam, location=(0, 0, z))
    p = bpy.context.active_object
    p.name = "chao"
    m, n, l = _mat("chao")
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rug
    b.inputs["Specular IOR Level"].default_value = 0.6
    p.data.materials.append(m)
    return p


# ---------------------------------------------------------------------------
# Cenário: pedra, relevo do cavaleiro, folhas de espada-de-São-Jorge, veludo
# ---------------------------------------------------------------------------
def mat_pedra(nome="pedra", escala=18.0, cor_a=(0.11, 0.10, 0.09), cor_b=(0.30, 0.27, 0.23), bump=0.35):
    """Pedra calcária envelhecida: poros, manchas e erosão (procedural)."""
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    tc = n.new("ShaderNodeNewGeometry")  # coordenadas de mundo: peças vizinhas sem emenda de textura
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = escala
    nz.inputs["Detail"].default_value = 12
    nz.inputs["Roughness"].default_value = 0.62
    l.new(tc.outputs["Position"], nz.inputs["Vector"])
    vo = n.new("ShaderNodeTexVoronoi")
    vo.inputs["Scale"].default_value = escala * 9
    l.new(tc.outputs["Position"], vo.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].position = 0.35
    cr.color_ramp.elements[0].color = (*cor_a, 1)
    cr.color_ramp.elements[1].position = 0.72
    cr.color_ramp.elements[1].color = (*cor_b, 1)
    l.new(nz.outputs["Fac"], cr.inputs["Fac"])
    l.new(cr.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.92
    b.inputs["Specular IOR Level"].default_value = 0.18
    mx = n.new("ShaderNodeMath")
    mx.operation = "MULTIPLY_ADD"
    mx.inputs[1].default_value = 0.6
    l.new(nz.outputs["Fac"], mx.inputs[0])
    l.new(vo.outputs["Distance"], mx.inputs[2])
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    bp.inputs["Distance"].default_value = 0.002
    l.new(mx.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs[0], b.inputs["Normal"])
    m["_bump"] = bp.name
    return m


def placa_relevo(sc, nome, largura, altura, profundidade, entalhe=False, res=420, loc=(0, 0, 0), mat=None):
    """Plano (no plano XZ, frente para -Y) com o cavaleiro do rótulo em relevo (stiacciato) ou entalhado.
    A silhueta vem de texturas/cavaleiro-mascara.png (extraída da arte do rótulo novo)."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=res, y_subdivisions=int(res * altura / largura),
                                    size=1, location=(0, 0, 0))
    p = bpy.context.active_object
    p.name = nome
    p.scale = (largura, altura, 1)
    bpy.ops.object.transform_apply(scale=True)
    p.rotation_euler = (math.radians(90), 0, 0)
    p.location = loc
    img = bpy.data.images.load(os.path.join(TEX, "cavaleiro-mascara.png"), check_existing=True)
    t = bpy.data.textures.new(nome + "_tex", "IMAGE")
    t.image = img
    t.extension = "CLIP"
    t.use_interpolation = True
    t.filter_size = 2.5
    d = p.modifiers.new("relevo", "DISPLACE")
    d.texture = t
    d.texture_coords = "UV"
    d.direction = "NORMAL"
    d.mid_level = 0.0
    d.strength = (-profundidade if entalhe else profundidade)
    for f in p.data.polygons:
        f.use_smooth = True
    if mat:
        p.data.materials.append(mat)
    return p


def bloco_pedra(sc, nome, tam=(0.3, 0.3, 0.2), loc=(0, 0, 0), chanfro=0.006, mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    b = bpy.context.active_object
    b.name = nome
    b.scale = tam
    bpy.ops.object.transform_apply(scale=True)
    bv = b.modifiers.new("chanfro", "BEVEL")
    bv.width = chanfro
    bv.segments = 3
    b.data.materials.append(mat or mat_pedra())
    return b


def mat_folha(nome="folha_espada"):
    """Espada-de-São-Jorge: verde profundo com faixas transversais claras e margem amarelo-esverdeada."""
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    uv = n.new("ShaderNodeUVMap")
    sep = n.new("ShaderNodeSeparateXYZ")
    l.new(uv.outputs[0], sep.inputs[0])
    nz = n.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 6
    nz.inputs["Detail"].default_value = 3
    wv = n.new("ShaderNodeTexWave")
    wv.wave_type = "BANDS"
    wv.bands_direction = "Y"
    wv.inputs["Scale"].default_value = 16
    wv.inputs["Distortion"].default_value = 2.2
    wv.inputs["Detail"].default_value = 4
    wv.inputs["Detail Scale"].default_value = 2.5
    l.new(uv.outputs[0], wv.inputs["Vector"])
    cr = n.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].color = (0.008, 0.028, 0.006, 1)
    cr.color_ramp.elements[1].color = (0.045, 0.10, 0.018, 1)
    cr.color_ramp.elements[0].position = 0.45
    cr.color_ramp.elements[1].position = 0.75
    l.new(wv.outputs["Fac"], cr.inputs["Fac"])
    # margem: |x-0.5| perto de 0.5
    mt = n.new("ShaderNodeMath"); mt.operation = "SUBTRACT"; mt.inputs[1].default_value = 0.5
    ab = n.new("ShaderNodeMath"); ab.operation = "ABSOLUTE"
    mg = n.new("ShaderNodeMapRange"); mg.inputs["From Min"].default_value = 0.40; mg.inputs["From Max"].default_value = 0.48
    l.new(sep.outputs["X"], mt.inputs[0]); l.new(mt.outputs[0], ab.inputs[0]); l.new(ab.outputs[0], mg.inputs["Value"])
    mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["B"].default_value = (0.22, 0.26, 0.04, 1)
    l.new(mg.outputs[0], mix.inputs["Factor"])
    l.new(cr.outputs[0], mix.inputs["A"])
    l.new(mix.outputs["Result"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.32
    b.inputs["Coat Weight"].default_value = 0.25
    b.inputs["Subsurface Weight"].default_value = 0.15
    b.inputs["Subsurface Radius"].default_value = (0.002, 0.006, 0.001)
    return m


def folha_espada(sc, nome, comp=0.42, larg=0.045, curva=0.06, torcao=0.5, loc=(0, 0, 0), rot=(0, 0, 0), mat=None,
                 nu=10, nv=60):
    """Folha lanceolada, rígida, com quilha central (seção em V) e ponta aguda."""
    me = bpy.data.meshes.new(nome)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new("UVMap")
    grid = []
    for j in range(nv + 1):
        t = j / nv
        w = larg * (math.sin(math.pi * min(1, t * 1.0 + 0.0)) ** 0.55 if t < 0.999 else 0.0)
        w *= (1 - 0.25 * t)
        if t < 0.08:
            w *= 0.6 + 0.4 * t / 0.08
        tw = torcao * t
        z = comp * t
        off = curva * t * t
        row = []
        for i in range(nu + 1):
            s = i / nu - 0.5
            x = s * w
            y = abs(s) * w * 0.35  # quilha: bordas para trás
            xr = x * math.cos(tw) - y * math.sin(tw)
            yr = x * math.sin(tw) + y * math.cos(tw) + off
            row.append(bm.verts.new((xr, yr, z)))
        grid.append(row)
    for j in range(nv):
        for i in range(nu):
            f = bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            for lp, (u, v) in zip(f.loops, [(i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv)]):
                lp[uvl].uv = (u, v)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(nome, me)
    sc.collection.objects.link(ob)
    so = ob.modifiers.new("esp", "SOLIDIFY")
    so.thickness = 0.0015
    ob.location = loc
    ob.rotation_euler = rot
    ob.data.materials.append(mat or mat_folha())
    return ob


def touceira(sc, centro=(0, 0, 0), n=7, raio=0.03, altura=0.42, abertura=18, seed=1, lado=1, mat=None, nome="touceira"):
    """Grupo de folhas, abrindo levemente para fora (lado=+1 direita, -1 esquerda)."""
    import random
    rnd = random.Random(seed)
    mat = mat or mat_folha()
    fs = []
    for k in range(n):
        a = rnd.uniform(-1, 1)
        comp = altura * rnd.uniform(0.7, 1.05)
        inc = math.radians(abertura * (0.3 + 0.7 * abs(a))) * (1 if a * lado >= 0 else -0.5) * lado
        rz = rnd.uniform(-0.8, 0.8)
        loc = (centro[0] + a * raio, centro[1] + rnd.uniform(-raio, raio), centro[2])
        fs.append(folha_espada(sc, f"{nome}_{k}", comp=comp, larg=rnd.uniform(0.032, 0.05),
                               curva=rnd.uniform(0.0, 0.05), torcao=rnd.uniform(-0.6, 0.6),
                               loc=loc, rot=(rnd.uniform(-0.08, 0.08), inc, rz), mat=mat))
    return fs


def mat_veludo(nome="veludo", cor=(0.05, 0.002, 0.006)):
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = 0.85
    b.inputs["Sheen Weight"].default_value = 1.0
    b.inputs["Sheen Roughness"].default_value = 0.35
    b.inputs["Sheen Tint"].default_value = (1.0, 0.25, 0.25, 1)
    return m


def cortina_veludo(sc, nome="cortina", larg=1.6, alt=1.2, loc=(0, 0.5, 0.5), dobras=9, amp=0.035, mat=None):
    """Pano de fundo com dobras verticais suaves (deslocamento senoidal com variação)."""
    import random
    rnd = random.Random(3)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=240, y_subdivisions=60, size=1)
    p = bpy.context.active_object
    p.name = nome
    p.scale = (larg, alt, 1)
    bpy.ops.object.transform_apply(scale=True)
    fases = [rnd.uniform(0, 6.28) for _ in range(3)]
    for v in p.data.vertices:
        x, y = v.co.x, v.co.y
        k = 2 * math.pi * dobras / larg
        v.co.z = amp * (math.sin(k * x + fases[0] + 0.6 * math.sin(y * 2)) * 0.7 +
                        0.3 * math.sin(k * 2.3 * x + fases[1])) * (0.7 + 0.3 * (y / alt + 0.5))
    p.rotation_euler = (math.radians(90), 0, 0)
    p.location = loc
    for f in p.data.polygons:
        f.use_smooth = True
    p.data.materials.append(mat or mat_veludo())
    return p


def mat_vinho(nome="vinho"):
    """Líquido: superfície lisa (IOR 1,34) + absorção volumétrica bordô; acende com contraluz."""
    m, n, l = _mat(nome)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (1, 1, 1, 1)
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.0
    b.inputs["IOR"].default_value = 1.34
    va = n.new("ShaderNodeVolumeAbsorption")
    va.inputs["Color"].default_value = (0.62, 0.015, 0.03, 1)
    va.inputs["Density"].default_value = 650
    l.new(va.outputs[0], n["Material Output"].inputs["Volume"])
    return m


def mascarar_por_anel(mat, anel, manter="acima", faixa=0.0025, brilho=(1.0, 0.72, 0.35), forca=60.0):
    """Faz o material sumir de um lado do plano horizontal do objeto `anel` (empty animado em Z).
    manter='acima' → visível só acima do anel (garrafa antiga); 'abaixo' → só abaixo (nova).
    Na faixa ±`faixa` em torno do anel, a superfície emite luz dourada (a "linha do tempo")."""
    n, l = mat.node_tree.nodes, mat.node_tree.links
    out = n["Material Output"]
    surf = out.inputs["Surface"].links[0].from_socket if out.inputs["Surface"].links else None
    tc = n.new("ShaderNodeTexCoord"); tc.object = anel
    sep = n.new("ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sep.inputs[0])
    cmp_ = n.new("ShaderNodeMath"); cmp_.operation = "GREATER_THAN" if manter == "acima" else "LESS_THAN"
    cmp_.inputs[1].default_value = 0.0
    l.new(sep.outputs["Z"], cmp_.inputs[0])
    tr = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    l.new(cmp_.outputs[0], mix.inputs[0]); l.new(tr.outputs[0], mix.inputs[1]); l.new(surf, mix.inputs[2])
    # faixa luminosa
    ab = n.new("ShaderNodeMath"); ab.operation = "ABSOLUTE"; l.new(sep.outputs["Z"], ab.inputs[0])
    mr = n.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = faixa; mr.inputs["From Max"].default_value = 0.0
    l.new(ab.outputs[0], mr.inputs["Value"])
    em = n.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*brilho, 1); em.inputs["Strength"].default_value = forca
    add = n.new("ShaderNodeMixShader")
    l.new(mr.outputs[0], add.inputs[0]); l.new(mix.outputs[0], add.inputs[1]); l.new(em.outputs[0], add.inputs[2])
    l.new(add.outputs[0], out.inputs["Surface"])
    # volume (bebida) também mascarado
    if out.inputs["Volume"].links:
        vol = out.inputs["Volume"].links[0].from_node
        dens = vol.inputs["Density"].default_value
        mul = n.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = dens
        l.new(cmp_.outputs[0], mul.inputs[0]); l.new(mul.outputs[0], vol.inputs["Density"])


def condensacao(sc, perfil=None, n=4000, tam=0.0015, z_min=0.004, z_max=None, seed=3, nome="gotas",
                evitar=None):
    """Gotas de condensação ("Beba gelado") como malha real: lentes d'água pousadas na superfície,
    orientadas pela normal do perfil de torno, com refração (IOR 1,33).
    evitar: lista de (z0, z1) onde não há gotas (ex.: rótulo de papel)."""
    import random
    rnd = random.Random(seed)
    perfil = perfil or perfil_nova()
    z_max = z_max if z_max is not None else Z_TAMPA - 0.002
    pf = [(r, z) for r, z in perfil]

    def raio_normal(z):
        for (r0, z0), (r1, z1) in zip(pf, pf[1:]):
            if z0 <= z <= z1 and z1 > z0:
                t = (z - z0) / (z1 - z0)
                r = r0 + (r1 - r0) * t
                ang = math.atan2(-(r1 - r0), (z1 - z0))  # inclinação da parede
                return r, ang
        return None, 0
    import numpy as np
    # gota-modelo: hemisfério (eixo X = normal), 10x6 segmentos
    uu, vv = np.meshgrid(np.linspace(0, 2 * np.pi, 11)[:-1], np.linspace(0, np.pi / 2, 5))
    tx = np.cos(vv).ravel(); ty = (np.sin(vv) * np.cos(uu)).ravel(); tz = (np.sin(vv) * np.sin(uu)).ravel()
    nv = len(tx)
    tf = []
    for a_ in range(4):
        for b_ in range(10):
            p0 = a_ * 10 + b_; p1 = a_ * 10 + (b_ + 1) % 10
            tf.append((p0, p1, p1 + 10, p0 + 10))
    tf = np.array(tf)
    V, F = [], []
    feitas = 0
    tent = 0
    while feitas < n and tent < n * 20:
        tent += 1
        z = rnd.uniform(z_min, z_max)
        if evitar and any(a <= z <= b for a, b in evitar):
            continue
        r, inc = raio_normal(z)
        if not r or rnd.random() > r / R_CORPO:
            continue
        a = rnd.uniform(0, 2 * math.pi)
        k = tam * (0.35 + 0.65 * rnd.random() ** 2)
        x = tx * 0.45 * k
        y = ty * k * rnd.uniform(0.9, 1.1)
        zz = tz * k * (1.0 + 0.5 * rnd.random())
        nx, nz = math.cos(inc), math.sin(inc)
        rr = r + x * nx
        zw = z + x * nz + zz * nx
        V.append(np.stack([rr * math.cos(a) - y * math.sin(a), rr * math.sin(a) + y * math.cos(a), zw], 1))
        F.append(tf + feitas * nv)
        feitas += 1
    V = np.concatenate(V); F = np.concatenate(F)
    me = bpy.data.meshes.new(nome)
    me.from_pydata(V.tolist(), [], F.tolist())
    me.update()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(nome, me)
    sc.collection.objects.link(ob)
    m, nn, l = _mat("agua")
    b = nn["Principled BSDF"]
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.0
    b.inputs["IOR"].default_value = 1.33
    ob.data.materials.append(m)
    return ob


def mirar(obj, alvo, rolagem=0.0):
    """Aponta a câmera para `alvo` (tupla) com rolagem em graus (ângulo holandês), sem constraint."""
    d = Vector(alvo) - obj.location
    q = d.to_track_quat("-Z", "Y")
    from mathutils import Quaternion
    q = q @ Quaternion((0, 0, 1), math.radians(rolagem))
    obj.rotation_mode = "XYZ"
    obj.rotation_euler = q.to_euler()

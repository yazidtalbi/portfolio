#!/usr/bin/env python3
"""Generate tiny placeholder GLB parts for the R3F scene.

These are intentionally simple proxy meshes. Replace them with production Blender
assets while keeping the same filenames and approximate local origins.
"""
from __future__ import annotations

from pathlib import Path
import math
import numpy as np
import trimesh

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "models"
OUT.mkdir(parents=True, exist_ok=True)


def material(name: str, rgba: tuple[int, int, int, int], roughness: float = 0.8, metallic: float = 0.0):
    return trimesh.visual.material.PBRMaterial(
        name=name,
        baseColorFactor=np.array(rgba, dtype=np.uint8),
        metallicFactor=metallic,
        roughnessFactor=roughness,
    )


def paint(mesh: trimesh.Trimesh, mat) -> trimesh.Trimesh:
    mesh.visual = trimesh.visual.TextureVisuals(material=mat)
    return mesh


def transform(mesh: trimesh.Trimesh, scale=(1, 1, 1), translate=(0, 0, 0), rotate=None):
    mesh = mesh.copy()
    mesh.apply_scale(scale)
    if rotate is not None:
        axis, angle = rotate
        mesh.apply_transform(trimesh.transformations.rotation_matrix(angle, axis))
    mesh.apply_translation(translate)
    return mesh


def export_scene(name: str, parts: list[tuple[str, trimesh.Trimesh]]):
    scene = trimesh.Scene()
    for node_name, mesh in parts:
        scene.add_geometry(mesh, node_name=node_name, geom_name=node_name)
    path = OUT / name
    path.write_bytes(scene.export(file_type="glb"))
    print(f"wrote {path.relative_to(ROOT)} ({path.stat().st_size / 1024:.1f} KiB)")


def frustum_mesh(top_x=0.76, top_z=0.43, bottom_x=1.42, bottom_z=0.72, height=2.2, segments=28):
    vertices = []
    for y, rx, rz in [(height / 2, top_x, top_z), (-height / 2, bottom_x, bottom_z)]:
        for i in range(segments):
            a = i / segments * math.tau
            vertices.append((math.cos(a) * rx, y, math.sin(a) * rz))
    faces = []
    for i in range(segments):
        j = (i + 1) % segments
        faces.append((i, j, segments + j))
        faces.append((i, segments + j, segments + i))
    top_center = len(vertices)
    vertices.append((0, height / 2, 0))
    bottom_center = len(vertices)
    vertices.append((0, -height / 2, 0))
    for i in range(segments):
        j = (i + 1) % segments
        faces.append((top_center, j, i))
        faces.append((bottom_center, segments + i, segments + j))
    return trimesh.Trimesh(vertices=np.array(vertices), faces=np.array(faces), process=True)


ivory = material("ivory_robe", (224, 217, 198, 255), roughness=0.95)
gold = material("embroidered_gold", (184, 148, 92, 255), roughness=0.62, metallic=0.18)
skin = material("warm_skin", (188, 126, 93, 255), roughness=0.82)
hair = material("black_hair", (21, 20, 20, 255), roughness=0.9)
wood = material("pencil_wood", (202, 150, 75, 255), roughness=0.7)
graphite = material("graphite", (32, 34, 35, 255), roughness=0.65)

# Torso / robe.
robe = paint(frustum_mesh(), ivory)
back_drape = paint(transform(trimesh.creation.icosphere(subdivisions=2), scale=(1.12, 0.78, 0.34), translate=(0, 0.32, 0.48)), ivory)
hood = paint(transform(trimesh.creation.torus(major_radius=0.52, minor_radius=0.105, major_sections=32, minor_sections=10), scale=(1.15, 0.88, 1), translate=(0, 0.92, 0.18), rotate=((1, 0, 0), math.radians(68))), ivory)
trim_left = paint(transform(trimesh.creation.capsule(radius=0.035, height=1.85, count=[8, 10]), translate=(-0.94, -0.1, 0.42), rotate=((0, 0, 1), math.radians(-7))), gold)
trim_right = paint(transform(trimesh.creation.capsule(radius=0.035, height=1.85, count=[8, 10]), translate=(0.94, -0.1, 0.42), rotate=((0, 0, 1), math.radians(7))), gold)
export_scene("torso.glb", [("robe", robe), ("drape", back_drape), ("hood", hood), ("trim_l", trim_left), ("trim_r", trim_right)])

# Head with a simple profile silhouette. Front points toward local -Z.
head = paint(transform(trimesh.creation.icosphere(subdivisions=3), scale=(0.42, 0.54, 0.45), translate=(0, 0.04, 0)), skin)
cranium = paint(transform(trimesh.creation.icosphere(subdivisions=2), scale=(0.46, 0.35, 0.47), translate=(0, 0.35, 0.04)), hair)
beard = paint(transform(trimesh.creation.icosphere(subdivisions=2), scale=(0.36, 0.38, 0.34), translate=(0, -0.3, -0.12)), hair)
nose = paint(transform(trimesh.creation.cone(radius=0.09, height=0.25, sections=12), scale=(1, 1, 1), translate=(0, 0.04, -0.5), rotate=((1, 0, 0), math.radians(-90))), skin)
ear = paint(transform(trimesh.creation.icosphere(subdivisions=2), scale=(0.08, 0.13, 0.045), translate=(0.42, 0.07, 0.02)), skin)
curls = []
for i, (x, y, z, s) in enumerate([
    (-0.28, 0.54, 0.13, 0.15), (-0.05, 0.62, 0.16, 0.16), (0.2, 0.55, 0.13, 0.15),
    (-0.35, 0.38, 0.1, 0.14), (-0.12, 0.42, 0.25, 0.15), (0.13, 0.42, 0.27, 0.15),
    (0.34, 0.36, 0.12, 0.13), (-0.26, 0.5, -0.18, 0.14), (0.02, 0.55, -0.24, 0.14),
]):
    curl = paint(transform(trimesh.creation.icosphere(subdivisions=1), scale=(s, s, s), translate=(x, y, z)), hair)
    curls.append((f"curl_{i}", curl))
head_parts = [("head", head), ("cranium", cranium), ("beard", beard), ("nose", nose), ("ear", ear), *curls]
export_scene("head.glb", head_parts)

# Arms point along local +Y, with their pivot intended at the group origin in R3F.
def capsule_y(radius, height, mat):
    mesh = trimesh.creation.capsule(radius=radius, height=height, count=[10, 14])
    mesh.apply_transform(trimesh.transformations.rotation_matrix(math.radians(90), (1, 0, 0)))
    return paint(mesh, mat)

upper = capsule_y(0.19, 0.82, ivory)
upper_trim = capsule_y(0.025, 0.78, gold)
upper_trim.apply_translation((0.17, 0, 0.02))
export_scene("upper-arm.glb", [("upper_arm", upper), ("trim", upper_trim)])

fore = capsule_y(0.16, 0.76, ivory)
fore_trim = capsule_y(0.022, 0.7, gold)
fore_trim.apply_translation((0.145, 0, 0.02))
export_scene("forearm.glb", [("forearm", fore), ("trim", fore_trim)])

palm = paint(transform(trimesh.creation.icosphere(subdivisions=2), scale=(0.17, 0.22, 0.11), translate=(0, 0.08, 0)), skin)
fingers = []
for i in range(4):
    finger = capsule_y(0.028, 0.22, skin)
    finger.apply_translation((-0.09 + i * 0.06, 0.28, -0.015 + abs(i - 1.5) * 0.006))
    fingers.append((f"finger_{i}", finger))
thumb = capsule_y(0.035, 0.18, skin)
thumb.apply_transform(trimesh.transformations.rotation_matrix(math.radians(-45), (0, 0, 1)))
thumb.apply_translation((0.15, 0.1, 0))
export_scene("hand.glb", [("palm", palm), ("thumb", thumb), *fingers])

shaft = trimesh.creation.cylinder(radius=0.022, height=0.86, sections=12)
shaft.apply_transform(trimesh.transformations.rotation_matrix(math.radians(90), (1, 0, 0)))
shaft = paint(shaft, wood)
tip = trimesh.creation.cone(radius=0.028, height=0.13, sections=12)
tip.apply_transform(trimesh.transformations.rotation_matrix(math.radians(90), (1, 0, 0)))
tip.apply_translation((0, 0.495, 0))
tip = paint(tip, graphite)
cap = trimesh.creation.cylinder(radius=0.025, height=0.08, sections=12)
cap.apply_transform(trimesh.transformations.rotation_matrix(math.radians(90), (1, 0, 0)))
cap.apply_translation((0, -0.47, 0))
cap = paint(cap, graphite)
export_scene("pencil.glb", [("shaft", shaft), ("tip", tip), ("cap", cap)])

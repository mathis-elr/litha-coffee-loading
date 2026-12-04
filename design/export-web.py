"""Build the lightweight Blender scene and GLB from the T06 master."""

from pathlib import Path

import bpy

project = Path(bpy.data.filepath).parent.parent
scene = bpy.context.scene
scene.cycles.preview_samples = 32
scene.cycles.use_preview_denoising = True

for obj in list(scene.objects):
    if obj.name.startswith("Paroi fumée"):
        bpy.data.objects.remove(obj, do_unlink=True)
    elif obj.name.startswith("Arabica"):
        modifier = obj.modifiers.new("Réduction web", "DECIMATE")
        modifier.ratio = 0.079
    elif obj.name.startswith("Trémie"):
        obj.name = "HopperLeft" if obj.location.x < 0 else "HopperRight"
    elif obj.name.startswith("Filet"):
        obj.name = "CoffeeStream"
    elif obj.name == "Café":
        obj.name = "CoffeeLiquid"
    elif obj.name == "Crema":
        obj.name = "CoffeeCrema"
    elif obj.name == "Dalle":
        obj.name = "DisplaySurface"
    elif obj.name in {"65 %", "Piste", "Progression"}:
        bpy.data.objects.remove(obj, do_unlink=True)

def set_web_glass(name, color, alpha, roughness):
    material = bpy.data.materials[name]
    nodes = material.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    output = nodes.get("Material Output")
    material.node_tree.links.new(shader.outputs[0], output.inputs["Surface"])
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Alpha"].default_value = alpha
    shader.inputs["Transmission Weight"].default_value = 0
    material.surface_render_method = "BLENDED" if alpha < 1 else "DITHERED"

set_web_glass("Bacs transparents", (.11, .069, .045), .145, .19)
set_web_glass("Verre", (.86, .94, .95), .13, .13)
for name in ("Bacs transparents", "Verre"):
    bpy.data.materials[name].use_backface_culling = True

for material in bpy.data.materials:
    if material.name.startswith("Torréfaction"):
        color = material.node_tree.nodes.get("Principled BSDF").inputs["Base Color"]
        color.default_value = (*(channel * .62 for channel in color.default_value[:3]), 1)

# The procedural color ramp in the studio scene has no glTF equivalent.
espresso = bpy.data.materials["Espresso"]
color = espresso.node_tree.nodes.get("Principled BSDF").inputs["Base Color"]
for link in list(color.links):
    espresso.node_tree.links.remove(link)
color.default_value = (.085, .019, .005, 1)

# Soften the panel reflections for the browser.
bpy.data.materials["Diamond Silver"].node_tree.nodes.get(
    "Principled BSDF"
).inputs["Roughness"].default_value = .37
scene.render.filepath = "//GIGA-W10-web.png"

studio = next(collection for collection in scene.collection.children
              if collection.name.startswith("06"))
bpy.ops.object.select_all(action="DESELECT")
for obj in scene.objects:
    if (obj.type == "MESH" and obj not in studio.objects[:]
            and not obj.name.startswith(("Arabica", "Réserve"))):
        obj.select_set(True)

bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(project / "design" / "GIGA-W10-web.blend"), compress=True)
bpy.ops.export_scene.gltf(
    filepath=str(project / "src" / "assets" / "giga-w10.glb"),
    export_format="GLB",
    use_selection=True,
    export_cameras=False,
    export_lights=False,
    export_animations=False,
    export_apply=True,
    export_draco_mesh_compression_enable=True,
)

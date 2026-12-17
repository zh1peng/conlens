"""Build the node map snapshot and chart geometry. Run from the ConLens root.

python -m website.scripts.build_map_preview ../conlens-resources

Requires nibabel, NumPy, Pillow, scipy, ENIGMA Toolbox's fsaverage5 aparc
annotations and a cached neuromaps fsaverage 10k atlas. The checked-in output
lets VitePress build without the resource checkout or neuroimaging packages.
"""

import csv
import hashlib
import importlib.util
import json
import shutil
import sys
from pathlib import Path

import nibabel as nib
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_fill_holes, gaussian_filter, maximum_filter, minimum_filter

from conlens import load_maps

SOURCE = Path(sys.argv[1])
OUT = Path(__file__).resolve().parents[1] / "public/maps-v1"
PET = "pet/receptor-react"
BASE = Path("resources") / PET
FS = Path.home() / "neuromaps-data/atlases/fsaverage"
APARC = Path(importlib.util.find_spec("enigmatoolbox").origin).parent / "permutation_testing/annot"
SIZE = (540, 396)


def write_json(path, data):
    (OUT / path).write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def copy(path):
    (OUT / path).parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(SOURCE / path, OUT / path)


def snapshot():
    registry = json.loads((SOURCE / "registry.json").read_text())
    entries = [r for r in registry["resources"] if r["kind"] == "node_features"]
    registry["resources"] = entries
    registry.pop("$schema")
    write_json("registry.json", registry)
    for entry in entries:
        folder = Path(entry["path"]).parent
        manifest = json.loads((SOURCE / entry["path"]).read_text(encoding="utf-8"))
        manifest.pop("$schema")
        manifest["checksums"] = {
            file: digest
            for file, digest in manifest["checksums"].items()
            if file == "features.tsv"
            or file.startswith("data/")
            or file
            in {
                "provenance/source_annotations.csv",
                "provenance/processing_audit.csv",
                "provenance/input_annotations.csv",
                "provenance/selection_audit.csv",
                "provenance/weighting_audit.csv",
                "provenance/dk68_processing_audit.csv",
                "provenance/schaefer_processing_audit.csv",
                "provenance/schaefer_atlas_alignment_audit.csv",
            }
        }
        for file in [*manifest["checksums"], "README.md", "provenance/README.md"]:
            copy(folder / file)
        write_json(entry["path"], manifest)
    for atlas in entries[0]["atlases"]:
        for file in ["nodes.tsv", "atlas.json"]:
            copy(Path("atlases") / atlas / file)
    return entries


def mesh(side, kind):
    return nib.load(FS / f"tpl-fsaverage_den-10k_hemi-{side}_{kind}.surf.gii").agg_data()


def annotations(side, atlas, maps):
    if atlas == "dk68":
        path = APARC / f"fsa5_{side.lower()}h_aparc.annot"
    else:
        size = len(maps.data)
        name = f"{side.lower()}h.Schaefer2018_{size}Parcels_7Networks_order.annot"
        path = SOURCE / "tools/neuromaps_raw_assets/schaefer-fsaverage5" / name
        with (SOURCE / BASE / "provenance/schaefer_atlas_alignment_audit.csv").open() as f:
            info = next(row for row in csv.DictReader(f) if row["AnnotFile"] == name)
        assert hashlib.sha256(path.read_bytes()).hexdigest() == info["SHA256"]
    labels, _, names = nib.freesurfer.read_annot(path)
    ids = maps.nodes.loc[maps.nodes.hemisphere == side + "H", "label"].tolist()
    lookup = np.zeros(len(names), dtype=np.uint8)
    for i, label in enumerate(names):
        key = label.decode()
        if atlas == "dk68":
            key = side + "_" + key
        if key in ids:
            lookup[i] = ids.index(key) + 1
    result = lookup[labels]
    assert set(np.unique(result)) == set(range(len(ids) + 1))
    return result


def project(points, faces, axes, scale):
    """Orthographic face buffer, with nearest vertex for categorical labels."""
    xyz = points[:, np.abs(axes) - 1] * np.sign(axes)
    xy = (xyz[:, :2] - (xyz.max(0)[:2] + xyz.min(0)[:2]) / 2) * scale + np.array(SIZE) / 2
    canvas = Image.new("I", SIZE, -1)
    draw = ImageDraw.Draw(canvas)
    polygons = xy[faces].round().astype(int).reshape(-1, 6).tolist()
    for i in np.argsort(xyz[faces, 2].mean(1)):
        draw.polygon(polygons[i], fill=int(i))
    face = np.asarray(canvas)
    visible = face >= 0
    y, x = np.where(visible)
    corners = faces[face[visible]]
    d2 = ((xy[corners] - np.stack([x, y], axis=1)[:, None]) ** 2).sum(2)
    nearest = corners[np.arange(len(x)), d2.argmin(1)]
    return xy, visible, nearest, xyz[:, 2]


def glass_brain(points, faces, axes):
    xy, visible, nearest, depth = project(points, faces, axes, 2.08 if axes[2] == 3 else 2.8)
    z = np.zeros_like(visible, dtype=float)
    z[visible] = depth[nearest]
    slope = np.hypot(*np.gradient(gaussian_filter(z, 2)))
    mask = binary_fill_holes(visible)
    grey = np.clip(245 - 6 * slope, 209, 245)
    grey[maximum_filter(mask, 5) != minimum_filter(mask, 5)] = 137
    grey[~maximum_filter(mask, 5)] = 255
    return xy, Image.fromarray(grey.astype(np.uint8))


def parcel_mask(labels, nearest, visible):
    """Soften vertex stair-steps by voting on labels, never on map values."""
    ids = np.full(visible.shape, 255, dtype=np.uint8)
    ids[visible] = labels[nearest]
    best = np.zeros(ids.shape)
    smooth = ids.copy()
    for label in np.unique(ids[visible]):
        weight = gaussian_filter((ids == label).astype(float), 2)
        smooth[weight > best] = label
        np.maximum(best, weight, out=best)
    smooth[~visible] = 255
    return smooth


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    entries = snapshot()
    hemispheres = [mesh(side, "pial") for side in "LR"]
    points = np.vstack([p for p, _ in hemispheres])
    left = hemispheres[0][1]
    right = hemispheres[1][1] + len(hemispheres[0][0])
    sides = {"left": left, "top": np.vstack([left, right]), "right": right}
    projections = []
    for name, axes in [("left", (-2, -3, -1)), ("top", (1, -2, 3)), ("right", (2, -3, 1))]:
        xy, background = glass_brain(points, sides[name], axes)
        projections.append(xy)
        background.save(OUT / f"{name}.png")

    views = []
    for side, (pial, triangles) in zip("LR", hemispheres, strict=True):
        inflated, _ = mesh(side, "inflated")
        for sign in [-1, 1]:
            _, visible, nearest, depth = project(
                0.75 * inflated + 0.25 * pial, triangles, (sign * 2, -3, sign), 2.48
            )
            views.append((visible, nearest, depth))

    for atlas in entries[0]["atlases"]:
        maps = load_maps(PET, atlas=atlas, source=OUT)
        labels = [annotations(side, atlas, maps) for side in "LR"]
        masks = np.full((4, SIZE[1], SIZE[0], 3), 255, dtype=np.uint8)
        for i, (visible, nearest, depth) in enumerate(views):
            # R = hemisphere-local parcel index, G = depth shading, B = boundary.
            ids = parcel_mask(labels[i // 2], nearest, visible)
            masks[i, :, :, 0] = ids
            masks[i, :, :, 1][visible] = np.clip(226 + depth[nearest] * 0.7, 195, 255)
            # Mark both sides of each parcel boundary for the interactive outline.
            rim = minimum_filter(ids, 5) != maximum_filter(ids, 5)
            border = minimum_filter(ids, 3) != maximum_filter(ids, 3)
            masks[i, :, :, 2] = np.where(border, 0, np.where(rim, 128, 255))
        Image.fromarray(masks.reshape(-1, SIZE[0], 3)).save(OUT / f"{atlas}.png")
        right = labels[1].astype(int)
        right[right > 0] += len(maps.data) // 2
        indices = np.concatenate([labels[0], right])
        coords = np.stack(projections, axis=1)
        centers = [
            coords[indices == i].mean(0).round(1).tolist() for i in range(1, len(maps.data) + 1)
        ]
        # Preserve the exact floats parsed by load_maps, including distance ties.
        collections = {}
        for entry in entries:
            key = entry["resource_id"]
            table = load_maps(key, atlas=atlas, source=OUT).data
            assert table.index.equals(maps.data.index)
            collections[key] = table.astype(object).where(table.notna(), None).to_dict("list")
        preview = dict(ids=maps.data.index.tolist(), centers=centers, maps=collections)
        if atlas.endswith("-7net"):
            assert maps.nodes["node_id"].tolist() == preview["ids"]
            preview["networks"] = maps.nodes["network"].tolist()
        (OUT / f"{atlas}.json").write_text(
            json.dumps(preview, separators=(",", ":"), allow_nan=False) + "\n"
        )


if __name__ == "__main__":
    main()

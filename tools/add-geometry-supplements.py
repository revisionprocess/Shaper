"""Append the three Geometry supplements (Right Triangle, Diamond, Tall Diamond) after the supplied
Geometry shapes in shapes/library.json. Run after tools/convert-shapes.js."""
import json, sys
path = sys.argv[1] if len(sys.argv) > 1 else "shapes/library.json"
lib = [s for s in json.load(open(path)) if not s.get("added")]
def poly(pts):
    a = sum(pts[k][0] * pts[(k + 1) % len(pts)][1] - pts[(k + 1) % len(pts)][0] * pts[k][1] for k in range(len(pts)))
    pts = pts if a >= 0 else list(reversed(pts))
    return [{"s": pts[0], "g": [list(p) for p in pts[1:]]}]
extra = [
    {"id": "v-geometry-s1", "file": "(added) right triangle", "name": "Right Triangle", "cat": "geometry", "aspect": 1, "subpaths": poly([[0, 0], [1, 1], [0, 1]]), "added": True},
    {"id": "v-geometry-s2", "file": "(added) diamond", "name": "Diamond", "cat": "geometry", "aspect": 1, "subpaths": poly([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]), "added": True},
    {"id": "v-geometry-s3", "file": "(added) tall diamond", "name": "Tall Diamond", "cat": "geometry", "aspect": 0.6, "subpaths": poly([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]), "added": True},
]
i = max(k for k, s in enumerate(lib) if s["cat"] == "geometry")
json.dump(lib[: i + 1] + extra + lib[i + 1 :], open(path, "w"), separators=(",", ":"))
print("library:", len(lib) + 3, "shapes")

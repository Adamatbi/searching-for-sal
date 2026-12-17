"""Turn building-local or nested group-local points into world views.

Buildings: block.js groups each lot at (-4 or 15.35, 0, 2 - 10i) with yaw
+pi/2 (west, even ids) or -pi/2 (east, odd ids); i = id // 2 - 1.
A chain is a list of (gx, gz, yaw) groups inside the building frame.
"""
import json
import math
import sys


def rot(th, x, z):
    c, s = math.cos(th), math.sin(th)
    return x * c + z * s, -x * s + z * c


def chain_for(bid, groups):
    i = bid // 2 - 1
    left = bid % 2 == 0
    return [(-4 if left else 15.35, 2 - 10 * i, math.pi / 2 if left else -math.pi / 2)] + list(groups)


def to_world(bid, groups, p):
    x, z = p
    for gx, gz, yaw in reversed(chain_for(bid, groups)):
        x, z = rot(yaw, x, z)
        x, z = x + gx, z + gz
    return x, z


def dir_world(bid, groups, d):
    x, z = d
    for _, _, yaw in reversed(chain_for(bid, groups)):
        x, z = rot(yaw, x, z)
    return x, z


def view(name, bid, groups, cam, target, n=2, pitch=0.0, y=None, level=0):
    cx, cz = to_world(bid, groups, cam)
    dx, dz = dir_world(bid, groups, (target[0] - cam[0], target[1] - cam[1]))
    yaw = math.atan2(-dx, -dz)
    v = {'name': name, 'x': round(cx, 4), 'z': round(cz, 4), 'yaw': round(yaw, 4), 'pitch': pitch, 'n': n}
    if y is None:
        v['level'] = level
    else:
        v.update(mode='fly', y=y)
    return v


if __name__ == '__main__':
    # Usage: frames.py id gx,gz,yaw[;gx,gz,yaw...] px,pz
    bid = int(sys.argv[1])
    groups = [tuple(map(float, g.split(','))) for g in sys.argv[2].split(';') if g]
    p = tuple(map(float, sys.argv[3].split(',')))
    print(json.dumps(to_world(bid, groups, p)))

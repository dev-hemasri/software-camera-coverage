function isCovered(softwareCamera, hardwareCameras) {
const { minDist, maxDist, minLight, maxLight } = softwareCamera;
  if (minDist >= maxDist || minLight >= maxLight) {
    return true;
  }
    if (!hardwareCameras || hardwareCameras.length === 0) {
    return false;
  }
  const distPoints = new Set([minDist, maxDist]);
for (const cam of hardwareCameras) {
    if (cam.minDist > minDist && cam.minDist < maxDist) distPoints.add(cam.minDist);
    if (cam.maxDist > minDist && cam.maxDist < maxDist) distPoints.add(cam.maxDist);
  }
  const lightPoints = new Set([minLight, maxLight]);
  for (const cam of hardwareCameras) {
    if (cam.minLight > minLight && cam.minLight < maxLight) lightPoints.add(cam.minLight);
    if (cam.maxLight > minLight && cam.maxLight < maxLight) lightPoints.add(cam.maxLight);
  }
const distAxis = [...distPoints].sort((a, b) => a - b);
  const lightAxis = [...lightPoints].sort((a, b) => a - b);
  for (let i = 0; i < distAxis.length - 1; i++) {
    for (let j = 0; j < lightAxis.length - 1; j++) {
      const midDist  = (distAxis[i]  + distAxis[i + 1])  / 2;
      const midLight = (lightAxis[j] + lightAxis[j + 1]) / 2;
      const covered = hardwareCameras.some(cam =>
        cam.minDist  <= midDist  && midDist  <= cam.maxDist &&
        cam.minLight <= midLight && midLight <= cam.maxLight
      );

        if (!covered) return false; 
    }
  }
    return true;
}
//test
let passed = 0;
let failed = 0;

function test(description, softwareCamera, hardwareCameras, expected) {
  const result = isCovered(softwareCamera, hardwareCameras);
  if (result === expected) {
    console.log("PASS:", description);
    passed++;
  } else {
    console.log("FAIL:", description);
    console.log("      expected", expected, "but got", result);
    failed++;
  }
}
  console.log("Running tests...\n");
test(
  "single camera - exact match",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [{ minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 }],
  true
);
test(
  "single camera - bigger than needed, still fine",
  { minDist: 10, maxDist: 50, minLight: 10, maxLight: 50 },
  [{ minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 }],
  true
);
test(
  "single camera - too small, doesnt cover everything",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [{ minDist: 0, maxDist: 50, minLight: 0, maxLight: 100 }],
  false
);
test(
  "no hardware cameras",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [],
  false
);

test(
  "two cameras splitting distance - no gap",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist:  0, maxDist: 50,  minLight: 0, maxLight: 100 },
    { minDist: 50, maxDist: 100, minLight: 0, maxLight: 100 }
  ],
  true
);

test(
  "two cameras splitting light - no gap",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist: 0, maxDist: 100, minLight:  0, maxLight: 50 },
    { minDist: 0, maxDist: 100, minLight: 50, maxLight: 100 }
  ],
  true
);

test(
  "four cameras - 2x2 grid, full coverage",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist:  0, maxDist: 50,  minLight:  0, maxLight: 50  },
    { minDist:  0, maxDist: 50,  minLight: 50, maxLight: 100 },
    { minDist: 50, maxDist: 100, minLight:  0, maxLight: 50  },
    { minDist: 50, maxDist: 100, minLight: 50, maxLight: 100 }
  ],
  true
);

test(
  "gap in distance axis (40 to 60 not covered)",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist:  0, maxDist: 40,  minLight: 0, maxLight: 100 },
    { minDist: 60, maxDist: 100, minLight: 0, maxLight: 100 }
  ],
  false
);

test(
  "gap in light axis (30 to 70 not covered)",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist: 0, maxDist: 100, minLight:  0, maxLight: 30 },
    { minDist: 0, maxDist: 100, minLight: 70, maxLight: 100 }
  ],
  false
);

test(
  "2x2 grid but one quadrant missing",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist:  0, maxDist: 50,  minLight:  0, maxLight: 50  },
    { minDist:  0, maxDist: 50,  minLight: 50, maxLight: 100 },
    { minDist: 50, maxDist: 100, minLight:  0, maxLight: 50  }
  ],
  false
);
test(
  "overlapping cameras - still fully covered",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist:  0, maxDist: 60,  minLight:  0, maxLight: 60  },
    { minDist: 40, maxDist: 100, minLight: 40, maxLight: 100 },
    { minDist:  0, maxDist: 60,  minLight: 40, maxLight: 100 },
    { minDist: 40, maxDist: 100, minLight:  0, maxLight: 60  }
  ],
  true
);

test(
  "diagonal cameras - corners not covered",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist:  0, maxDist: 60,  minLight: 40, maxLight: 100 },
    { minDist: 40, maxDist: 100, minLight:  0, maxLight: 60  }
  ],
  false
);

test(
  "cameras go beyond required range on all sides",
  { minDist: 20, maxDist: 80, minLight: 20, maxLight: 80 },
  [
    { minDist:  0, maxDist: 50,  minLight: 0, maxLight: 100 },
    { minDist: 50, maxDist: 100, minLight: 0, maxLight: 100 }
  ],
  true
);

test(
  "required range is empty (min equals max)",
  { minDist: 50, maxDist: 50, minLight: 0, maxLight: 100 },
  [],
  true
);

test(
  "tiny gap between light 49 and 51",
  { minDist: 0, maxDist: 100, minLight: 0, maxLight: 100 },
  [
    { minDist: 0, maxDist: 100, minLight:  0, maxLight: 49 },
    { minDist: 0, maxDist: 100, minLight: 51, maxLight: 100 }
  ],
  false
);

console.log(`\n${passed} passed, ${failed} failed out of ${passed + failed} tests`);
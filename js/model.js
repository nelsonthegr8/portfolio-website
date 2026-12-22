// Turns the simplified Bambutton CAD (js/bambutton-model.js) into three.js meshes, 1 unit = 1 mm.
window.bambuttonParts = function (THREE) {
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const geo = m => {
    const p = Float32Array.from(new Int16Array(bytes(m.p)), v => v / 100);
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.i)), 1));
    g = g.toNonIndexed(); g.computeVertexNormals(); return g;
  };
  return { base: geo(BAMBUTTON.base), top: geo(BAMBUTTON.top), pcb: geo(BAMBUTTON.pcb) };
};

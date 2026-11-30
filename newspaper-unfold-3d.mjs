import * as THREE from './vendor/three.module.mjs';

const ease = t => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;

export async function unfoldNewspaper({ dialog, startRect, spreadRect, signal, onReady }) {
  const loader = new THREE.TextureLoader();
  const urls = ['preview-assets/newspaper-page-1.jpeg', 'preview-assets/newspaper-page-2.jpeg', 'preview-assets/newspaper-folded.png'];
  const loaded = await Promise.allSettled(urls.map(url => loader.loadAsync(url)));
  const textures = loaded.filter(result => result.status === 'fulfilled').map(result => result.value);
  if (signal.aborted || loaded.some(result => result.status === 'rejected')) {
    textures.forEach(texture => texture.dispose());
    if (signal.aborted) return;
    throw new Error('报纸纹理加载失败');
  }
  textures.forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; });

  let renderer;
  const geometries = [];
  const materials = [];
  let frame;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(innerWidth, innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'newspaper-unfold-canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    dialog.append(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-innerWidth / 2, innerWidth / 2, innerHeight / 2, -innerHeight / 2, 1, 4000);
    camera.position.z = 2000;
    const paper = new THREE.Group();
    scene.add(paper);
    const pageWidth = spreadRect.width * .42;
    const pageHeight = spreadRect.height * .83;

    function panel(texture, x, y, top) {
      const geometry = new THREE.PlaneGeometry(pageWidth, pageHeight / 2, 20, 10);
      const uv = geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * .5 + (top ? .5 : 0));
      uv.needsUpdate = true;
      const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, 0);
      geometries.push(geometry); materials.push(material);
      return mesh;
    }

    const left = new THREE.Group();
    const right = new THREE.Group();
    const leftBottom = new THREE.Group();
    const rightBottom = new THREE.Group();
    // Keep folded surfaces on distinct depth planes so their pixels do not compete.
    leftBottom.position.z = 1;
    right.position.z = 4;
    rightBottom.position.z = 1;
    paper.add(left, right);
    left.add(panel(textures[0], -pageWidth / 2, pageHeight / 4, true));
    leftBottom.add(panel(textures[0], -pageWidth / 2, -pageHeight / 4, false));
    left.add(leftBottom);
    right.add(panel(textures[1], pageWidth / 2, pageHeight / 4, true));
    rightBottom.add(panel(textures[1], pageWidth / 2, -pageHeight / 4, false));
    right.add(rightBottom);

    const coverGeometry = new THREE.PlaneGeometry(pageWidth, pageHeight / 2);
    const coverMaterial = new THREE.MeshBasicMaterial({ map: textures[2], transparent: true, side: THREE.DoubleSide, depthTest: false });
    const cover = new THREE.Mesh(coverGeometry, coverMaterial);
    cover.position.set(-pageWidth / 2, pageHeight / 4, 5);
    cover.renderOrder = 2;
    paper.add(cover);
    geometries.push(coverGeometry); materials.push(coverMaterial);

    const startCenter = { x: startRect.left + startRect.width / 2, y: startRect.top + startRect.height / 2 };
    const endCenter = { x: spreadRect.left + spreadRect.width / 2, y: spreadRect.top + spreadRect.height / 2 };
    const startScale = Math.min(startRect.width / pageWidth, startRect.height / (pageHeight / 2));
    const duration = 2700;

    onReady?.();

    await new Promise(resolve => {
      let first;
      const stop = () => { cancelAnimationFrame(frame); resolve(); };
      signal.addEventListener('abort', stop, { once: true });
      function draw(now) {
        if (signal.aborted) return stop();
        if (first === undefined) first = now;
        const t = Math.min(1, (now - first) / duration);
        const travel = ease(t / .78);
        const vertical = ease((t - .16) / .38);
        const horizontal = ease((t - .52) / .4);
        const scale = mix(startScale, 1, travel);
        const foldedOffsetX = pageWidth / 2 * (1 - horizontal);
        const foldedOffsetY = pageHeight / 4 * (1 - vertical);
        paper.scale.setScalar(scale);
        paper.position.x = mix(startCenter.x, endCenter.x, travel) - innerWidth / 2 + foldedOffsetX * scale;
        paper.position.y = innerHeight / 2 - mix(startCenter.y, endCenter.y, travel) - foldedOffsetY * scale;
        paper.rotation.z = mix(-.07, 0, travel);
        paper.rotation.x = Math.sin(Math.PI * t) * .1;
        leftBottom.rotation.x = rightBottom.rotation.x = Math.PI * (1 - vertical);
        right.rotation.y = -Math.PI * (1 - horizontal);
        coverMaterial.opacity = 1 - ease((t - .09) / .16);
        renderer.render(scene, camera);
        if (t < 1) frame = requestAnimationFrame(draw);
        else { signal.removeEventListener('abort', stop); resolve(); }
      }
      frame = requestAnimationFrame(draw);
    });
  } finally {
    cancelAnimationFrame(frame);
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    textures.forEach(texture => texture.dispose());
    if (renderer) { renderer.domElement.remove(); renderer.dispose(); }
  }
}

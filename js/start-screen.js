
(() => {
  const canvas = document.getElementById("northstar3D");
  if (!canvas || !window.THREE) return;

  const THREE = window.THREE;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#102b46");
  scene.fog = new THREE.Fog("#102b46", 18, 65);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 7, 17);
  camera.lookAt(0, 2, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene.add(new THREE.HemisphereLight("#dceeff", "#24354b", 2));

  const moonLight = new THREE.DirectionalLight("#fff0c2", 3);
  moonLight.position.set(-6, 12, 8);
  moonLight.castShadow = true;
  scene.add(moonLight);

  // Snow-covered ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ color: "#e8f3fa", roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Mountains
  function mountain(x, z, height, radius, color) {
    const mesh = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 5),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    mesh.position.set(x, height / 2 - 0.2, z);
    mesh.rotation.y = 0.4;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  mountain(-12, -9, 12, 7, "#789bb5");
  mountain(-5, -11, 15, 8, "#a8c7d9");
  mountain(5, -12, 13, 8, "#789bb5");
  mountain(13, -9, 11, 7, "#b5d1df");

  // Christmas trees
  const treeGroup = new THREE.Group();

  function createTree(x, z, scale = 1) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.25, 1.1, 8),
      new THREE.MeshStandardMaterial({ color: "#65432d" })
    );
    trunk.position.y = 0.5;
    tree.add(trunk);

    for (let i = 0; i < 3; i++) {
      const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.15 - i * 0.2, 1.7, 9),
        new THREE.MeshStandardMaterial({
          color: i === 0 ? "#12634b" : "#187b59",
          roughness: 0.8
        })
      );
      leaves.position.y = 1.25 + i * 0.9;
      leaves.castShadow = true;
      tree.add(leaves);
    }

    const topper = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.25),
      new THREE.MeshStandardMaterial({
        color: "#ffd76e",
        emissive: "#c58b25",
        emissiveIntensity: 1.5
      })
    );
    topper.position.y = 4.1;
    tree.add(topper);

    // Colorful glowing decorations
    const colors = ["#ff5267", "#ffd34f", "#66d9ff", "#ffffff"];

    for (let i = 0; i < 12; i++) {
      const angle = i * 2.4;
      const y = 1.3 + (i % 4) * 0.75;
      const radius = 0.8 - (i % 4) * 0.13;

      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 10, 10),
        new THREE.MeshStandardMaterial({
          color: colors[i % colors.length],
          emissive: colors[i % colors.length],
          emissiveIntensity: 1.8
        })
      );

      bulb.position.set(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
      );
      tree.add(bulb);
    }

    tree.position.set(x, 0, z);
    tree.scale.setScalar(scale);
    treeGroup.add(tree);
  }

  createTree(-7, 1, 1.5);
  createTree(7, -1, 1.3);
  createTree(-11, -5, 1);
  createTree(11, -5, 1.1);
  createTree(3, 4, 0.8);
  scene.add(treeGroup);

  // Little Christmas village cabin
  const cabin = new THREE.Group();

  const house = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.4, 2.8),
    new THREE.MeshStandardMaterial({ color: "#a85e3c" })
  );
  house.position.y = 1.2;
  house.castShadow = true;
  cabin.add(house);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.7, 1.8, 4),
    new THREE.MeshStandardMaterial({ color: "#f3f6f8" })
  );
  roof.position.y = 3.1;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  cabin.add(roof);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.35, 0.12),
    new THREE.MeshStandardMaterial({ color: "#49352d" })
  );
  door.position.set(0, 0.68, 1.43);
  cabin.add(door);

  const windowMaterial = new THREE.MeshStandardMaterial({
    color: "#ffda85",
    emissive: "#ffad36",
    emissiveIntensity: 2
  });

  [-1, 1].forEach(x => {
    const windowMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.6, 0.1),
      windowMaterial
    );
    windowMesh.position.set(x, 1.45, 1.44);
    cabin.add(windowMesh);
  });

  cabin.position.set(0, 0, -5);
  scene.add(cabin);

  // Magical Northstar
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.8),
    new THREE.MeshStandardMaterial({
      color: "#ffe18b",
      emissive: "#ffbd43",
      emissiveIntensity: 2.5
    })
  );
  star.position.set(0, 7, -5);
  scene.add(star);

  // Falling snow particles
  const snowCount = 1300;
  const snowPositions = new Float32Array(snowCount * 3);

  for (let i = 0; i < snowCount; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * 45;
    snowPositions[i * 3 + 1] = Math.random() * 22;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 40;
  }

  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(snowPositions, 3)
  );

  const snow = new THREE.Points(
    snowGeometry,
    new THREE.PointsMaterial({
      color: "#ffffff",
      size: 0.09,
      transparent: true,
      opacity: 0.85
    })
  );
  scene.add(snow);

  // Animation
  function animate() {
    requestAnimationFrame(animate);

    star.rotation.y += 0.012;
    star.rotation.z += 0.005;
    star.position.y = 7 + Math.sin(Date.now() * 0.0015) * 0.25;

    treeGroup.rotation.y = Math.sin(Date.now() * 0.0003) * 0.025;

    const positions = snow.geometry.attributes.position.array;

    for (let i = 0; i < snowCount; i++) {
      positions[i * 3 + 1] -= 0.035;

      if (positions[i * 3 + 1] < 0) {
        positions[i * 3 + 1] = 20;
      }
    }

    snow.geometry.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // PLAY opens the existing dashboard
  document.getElementById("start3DPlay").addEventListener("click", () => {
    document.getElementById("northstarIntro").classList.add("intro-hidden");
    if (window.northstarAudio) window.northstarAudio.startMusic();
  });

  document.getElementById("introHow").addEventListener("click", () => {
    alert("Explore Snowfall Village, recover gifts, restore the Christmas lights and find the Northstar!");
  });

  document.getElementById("introAchievements").addEventListener("click", () => {
    document.getElementById("northstarIntro").classList.add("intro-hidden");
    if (window.northstarAudio) window.northstarAudio.startMusic();
    document.getElementById("achievements").scrollIntoView({ behavior: "smooth" });
  });
  const settingsPanel = document.getElementById("introSettingsPanel");

  document.getElementById("introSettings").addEventListener("click", () => {
    settingsPanel.hidden = false;
    document.querySelector(".intro-title").classList.add("settings-open");
  });

  document.getElementById("closeIntroSettings").addEventListener("click", () => {
    settingsPanel.hidden = true;
    document.querySelector(".intro-title").classList.remove("settings-open");
  });
})();


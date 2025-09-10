import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import TWEEN from 'three/examples/jsm/libs/tween.module.js';

const scene = new THREE.Scene();

const group = new THREE.Group();

const geometries = [
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.SphereGeometry(1, 32, 32),
    new THREE.ConeGeometry(1, 2, 32, 1),
    new THREE.RingGeometry(0.5, 1, 16),
    new THREE.TorusGeometry(1, 0.5, 16, 100),
    new THREE.TorusKnotGeometry(1, 0.3, 100, 16),
    new THREE.CylinderGeometry(1, 1, 2, 32),
    new THREE.OctahedronGeometry(1, 0),
    new THREE.TetrahedronGeometry(1, 0)
];

let index = 0;
let activeIndex = -1;
for (let i = -5; i <= 5; i += 5) {
    for (let j = -5; j <= 5; j += 5) {
        const material = new THREE.MeshBasicMaterial({
             color: 'gray', wireframe: true });
        const mesh = new THREE.Mesh(geometries[index], material);
        mesh.position.set(i, j, 10);
        mesh.index = index;
        mesh.basePosition = new THREE.Vector3(i, j, 10);
        group.add(mesh);
        index++;
    }
}

scene.add(group);

const resetActive = () => {
    group.children[activeIndex].material.color.set('gray');
    new TWEEN.Tween(group.children[activeIndex].position)
        .to({
            x: group.children[activeIndex].basePosition.x,
            y: group.children[activeIndex].basePosition.y,
            z: group.children[activeIndex].basePosition.z,
        }, 
        Math.random() * 1000 + 1000)
        .easing(TWEEN.Easing.Exponential.inOut)
        .start();
    activeIndex = -1;
}


const sizes = {
    width: innerWidth,
    height: innerHeight
};


const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height);
camera.position.z = 30;
scene.add(camera);


const canvas = document.querySelector('.canvas');

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;



const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(sizes.width, sizes.height);
renderer.render(scene, camera);


const clock = new THREE.Clock();
const tick = () => {
    const delta = clock.getDelta();
    if(activeIndex !== -1) {
        group.children[activeIndex].rotation.y += delta;
        group.children[activeIndex].rotation.x += delta;
        group.children[activeIndex].rotation.z += delta;

    }
    controls.update();
    TWEEN.update();
    renderer.render(scene, camera);
    window.requestAnimationFrame(tick);
}

tick();

const raycaster = new THREE.Raycaster();
const handleClick = (event) => {
    const pointer = new THREE.Vector2();
    pointer.x = (event.clientX / sizes.width) * 2 - 1;
    pointer.y = - (event.clientY / sizes.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const intersects = raycaster.intersectObjects(group.children);

    if(activeIndex !== -1) {
        resetActive();
    }

    for(let i = 0; i < intersects.length; i++) {
        intersects[i].object.material.color.set('purple');
        activeIndex = intersects[i].object.index;

        new TWEEN.Tween(intersects[i].object.position)
            .to({
                x: 0,
                y: 0,
                z: 25,
            }, 
            Math.random() * 1000 + 1000)
            .easing(TWEEN.Easing.Exponential.inOut)
            .start();
    }
}

window.addEventListener('click', handleClick);

window.addEventListener('resize', () => {
    sizes.width = innerWidth;
    sizes.height = innerHeight;

    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();

    renderer.setSize(sizes.width, sizes.height);
    renderer.setPixelRatio(Math.min
        (window.devicePixelRatio, 2));
    renderer.render(scene, camera);
});


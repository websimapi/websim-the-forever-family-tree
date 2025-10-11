import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let treeGroup = new THREE.Group();
const textureLoader = new THREE.TextureLoader();
const nodeMeshes = {}; // Store meshes by node.id

const NODE_RADIUS = 2;
const LEVEL_HEIGHT = 10;
let highlightedNode = null;

export function init() {
    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    scene.fog = new THREE.Fog(0x1a1a1a, 50, 200);
    
    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 40;
    camera.position.y = 20;

    // Renderer
    const container = document.getElementById('scene-container');
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x606060);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1).normalize();
    scene.add(directionalLight);

    // Grid Helper
    const gridHelper = new THREE.GridHelper(200, 20, 0x444444, 0x444444);
    gridHelper.position.y = -50;
    scene.add(gridHelper);

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Add tree group to scene
    scene.add(treeGroup);

    // Handle window resize
    window.addEventListener('resize', onWindowResize, false);

    // Start animation loop
    animate();
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    
    // Make highlighted node pulse
    if (highlightedNode) {
        const scale = 1 + Math.sin(Date.now() * 0.005) * 0.1;
        highlightedNode.scale.set(scale, scale, scale);
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

export function buildTree(nodes) {
    // Clear existing tree
    treeGroup.clear();
    for (const key in nodeMeshes) {
        delete nodeMeshes[key];
    }
    highlightedNode = null;

    if (nodes.length === 0) return;

    const nodesById = {};
    const childrenByParentId = {};

    nodes.forEach(node => {
        nodesById[node.id] = node;
        node.children = [];
        if (!childrenByParentId[node.parentId]) {
            childrenByParentId[node.parentId] = [];
        }
        childrenByParentId[node.parentId].push(node);
    });

    const rootNodes = childrenByParentId[null] || [];
    
    // Start drawing from the root nodes
    rootNodes.forEach((rootNode, index) => {
        const position = new THREE.Vector3(index * 30 - (rootNodes.length - 1) * 15, 0, 0);
        drawNode(rootNode, position, 0, childrenByParentId, nodesById);
    });
}

function drawNode(node, position, level, childrenByParentId, nodesById) {
    // Create sphere for the node
    const avatarUrl = `https://images.websim.com/avatar/${node.username}`;
    const map = textureLoader.load(avatarUrl);
    const material = new THREE.MeshPhongMaterial({ map: map, shininess: 50 });
    const geometry = new THREE.SphereGeometry(NODE_RADIUS, 32, 16);
    const sphere = new THREE.Mesh(geometry, material);
    sphere.position.copy(position);
    sphere.userData = node;
    treeGroup.add(sphere);
    nodeMeshes[node.id] = sphere;

    const children = childrenByParentId[node.id] || [];
    const angleStep = (2 * Math.PI) / children.length;

    children.forEach((child, index) => {
        const radius = Math.max(5, children.length * 1.5);
        const angle = index * angleStep;
        
        const childPosition = new THREE.Vector3(
            position.x + radius * Math.cos(angle),
            position.y - LEVEL_HEIGHT,
            position.z + radius * Math.sin(angle)
        );

        // Draw line connecting parent and child
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x4CAF50, transparent: true, opacity: 0.8 });
        const points = [position, childPosition];
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        treeGroup.add(line);

        drawNode(child, childPosition, level + 1, childrenByParentId, nodesById);
    });
}

export function highlightNode(nodeId) {
    // Reset previous highlight
    if (highlightedNode) {
        highlightedNode.scale.set(1, 1, 1);
    }
    
    const nodeMesh = nodeMeshes[nodeId];
    if (nodeMesh) {
        highlightedNode = nodeMesh;
    }
}
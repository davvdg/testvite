import { useEffect, useRef, type FC } from "react";
import { Button } from "react-bootstrap";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';

export type PlayerProps = {
    cubeScale: number;
}

export const PlayerSVG: FC<PlayerProps> = ({cubeScale}) => {

    const threeContainerRef=useRef<HTMLDivElement>(null);
    const cubeScaleRef=useRef<number>(cubeScale/10);
    const noteMixersRef =useRef(new Map<string, {mixer: THREE.AnimationMixer, action: THREE.AnimationAction}>());
    
    const noteBgIdleColor = new THREE.Color(0x505050);
    const noteBgActiveColor = new THREE.Color(1,0,0);
    const panBgColor = new THREE.Color(0,0,0);

    const noteOutlineIdleColor = new THREE.Color(1,0,0);
    const noteOutlineActiveColor = new THREE.Color(1,1,1);

    const lineWidthTrack = new THREE.NumberKeyframeTrack(
    "outline.material.linewidth",
        [0,.2   ],
        [10,2]
    );

    const lineColorTrack = new THREE.ColorKeyframeTrack(
    "outline.material.color",
        [0,.2   ],
        [...noteOutlineActiveColor, ...noteOutlineIdleColor],
        THREE.InterpolateDiscrete
    );

    const fillColorTrack = new THREE.ColorKeyframeTrack(
    "fill.material.color",
        [0,.5   ],
        [...noteBgActiveColor, ...noteBgIdleColor]
    , THREE.InterpolateSmooth);
    const clip = new THREE.AnimationClip("hit", -1, [lineWidthTrack, lineColorTrack, fillColorTrack]);

    const playAnimation = () => {
        const num= Math.floor(Math.random() *noteMixersRef.current.size);        
        const {action} = [...noteMixersRef.current.values()][num]
        action.reset();
        action.play()        
    }

    useEffect(()=>{cubeScaleRef.current = cubeScale/10}, [cubeScale])

    useEffect(()=>{
        const scene = new THREE.Scene();
        scene.background = new THREE.Color("skyblue");
        
        const renderer = new THREE.WebGLRenderer({antialias: true});
        const camera = new THREE.PerspectiveCamera( 75, (threeContainerRef.current?.clientWidth || 1 ) / (threeContainerRef.current?.clientHeight || 1), 0.1, 1000 );
        renderer.setSize( threeContainerRef.current?.clientWidth || 1, threeContainerRef.current?.clientHeight || 1 );        
        console.log(`added dom element ${renderer.domElement}`)
        threeContainerRef.current?.appendChild(renderer.domElement)
        

        const group = new THREE.Group();
        group.name = "inst";
        if (!scene.getObjectByName("inst"))
            scene.add( group);
        const svgLoader = new SVGLoader();

        const clock = new THREE.Clock();

        svgLoader.load("cellos-3-opt.svg", (data) => {

            const paths = data.paths;
            console.log(data);
            const viewBox: SVGAnimatedRect = (data.xml as any).viewBox;

            group.position.x = - viewBox.baseVal.width / 200
            group.position.y = + viewBox.baseVal.height / 200

            group.scale.y *= 1; // flip Y for SVG coords
            group.scale.multiplyScalar(0.01); 

            paths.forEach(path => {
                const id = path.userData?.node.id.split("-")[0] || 'unk';                
                const nodeIsPath = path.userData?.node.nodeName === "path";
                const noteElement = new THREE.Group();

                const shapes = SVGLoader.createShapes(path);
                const lines: THREE.Object3D[] = []
                const shapeMaterial = new THREE.MeshBasicMaterial({
                    color: nodeIsPath ? noteBgIdleColor : panBgColor,
                    side: THREE.DoubleSide,
                    depthWrite: false,
                });

                const lineMaterial  = new LineMaterial({
                        color: noteOutlineIdleColor,
                        linewidth: 2, // fractional width in world units
                });

                shapes.forEach((shape)=>{
                    const rShape = new THREE.Shape(shape.getPoints(64).map(p => {p.y *= -1; return p }));
                    const shapeGeometry = new THREE.ShapeGeometry(rShape);
                    const shapeMesh = new THREE.Mesh(shapeGeometry, shapeMaterial);
                    shapeMesh.name = "fill"
                    noteElement.add(shapeMesh);
                    
                    if (nodeIsPath && id !== "unk") {      

                        const lineGeometry = new LineGeometry();      
                        lineGeometry.setPositions(rShape.getPoints().flatMap(p=> ([p.x, p.y, 0])));
                        const lineMesh = new Line2(lineGeometry, lineMaterial);
                        lineMesh.name = "outline"
                        lines.push(lineMesh);
                        noteElement.add(lineMesh);
                    }
                })

                if (nodeIsPath && id !== "unk") {      
                    const mixer = new THREE.AnimationMixer(noteElement);
                    const action = mixer.clipAction(clip);
                    action.setLoop(THREE.LoopOnce, 1);
                    noteMixersRef.current.set(id, {mixer, action});
                }
                group.add(noteElement);
            }); 
        })

        camera.position.z = 5;
        const animate = () => {

            const delta = clock.getDelta();
            [...noteMixersRef.current.values()].forEach(({mixer}) => {       
                mixer.update(delta);                
            })
            renderer.render(scene, camera);
        }

        renderer.setAnimationLoop(animate);
        console.log("created scene");

        // cleanup function when component unmount
        return () => {
            // stop renderer;            
            renderer.dispose();
            // auto remove the canvas
            renderer.domElement.parentElement?.removeChild(renderer.domElement);                       
        }        
    },[])

    return <div ref={threeContainerRef} style={{ width: "100%", height: "100%" }}><Button onClick={playAnimation}>Play</Button></div>
}
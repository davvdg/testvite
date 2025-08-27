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
    
    const lineWidthTrack = new THREE.NumberKeyframeTrack(
    ".material.linewidth",
        [0,.3   ],
        [20,4]
    );
    const clip = new THREE.AnimationClip("hit", -1, [lineWidthTrack]);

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
        
        const renderer = new THREE.WebGLRenderer();
        const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );
        renderer.setSize( window.innerWidth, window.innerHeight );        
        console.log(`added dom element ${renderer.domElement}`)
        threeContainerRef.current?.appendChild(renderer.domElement)
        

        const group = new THREE.Group();
        group.name = "inst";
        if (!scene.getObjectByName("inst"))
            scene.add( group);
        const svgLoader = new SVGLoader();

        const clock = new THREE.Clock();

        svgLoader.load("cellos-3-opt.svg", (data)=>{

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

                for (let j = 0; j < path.subPaths.length; j++) {
                    const subPath = path.subPaths[j];
                    const points = subPath.getPoints(64);
                    const vertices = [];
                    const lmaterial  = new LineMaterial({
                        color: 0xff0000,
                        linewidth: 4, // fractional width in world units
                    });
                    lmaterial.resolution.set(window.innerWidth, window.innerHeight);

                    for (let k = 0; k < points.length - 1; k++) {
                        vertices.push(points[k].x, -points[k].y, 0);
                        vertices.push(points[k + 1].x, -points[k + 1].y, 0);
                    }
                    const geometry = new LineGeometry();      
                    geometry.setPositions(vertices);
                    geometry.computeBoundingSphere();

                    const line = new Line2(geometry, lmaterial);

                    if (nodeIsPath && id !== "unk") {                                                
                        const mixer = new THREE.AnimationMixer(line);
                        const action = mixer.clipAction(clip);
                        action.setLoop(THREE.LoopOnce, 1);
                        noteMixersRef.current.set(id, {mixer, action});
                    }                   

                    group.add(line);
                }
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

    return <div ref={threeContainerRef}><Button onClick={playAnimation}>Play</Button></div>
}
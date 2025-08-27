import { useEffect, useRef, type FC } from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
export type PlayerProps = {
    cubeScale: number;
}

export const PlayerSVG: FC<PlayerProps> = ({cubeScale}) => {

    const threeContainerRef=useRef<HTMLDivElement>(null);
    const cubeScaleRef=useRef<number>(cubeScale/10);

    useEffect(()=>{cubeScaleRef.current = cubeScale/10}, [cubeScale])

    useEffect(()=>{
        const scene = new THREE.Scene();
        const renderer = new THREE.WebGLRenderer();
        const camera = new THREE.PerspectiveCamera( 75, window.innerWidth / window.innerHeight, 0.1, 1000 );
        renderer.setSize( window.innerWidth, window.innerHeight );        
        console.log(`added dom element ${renderer.domElement}`)
        threeContainerRef.current?.appendChild(renderer.domElement)
        
        const geometry = new THREE.BoxGeometry( 1, 1, 1 );
        const material = new THREE.MeshBasicMaterial( { color: 0x00ff00 } );
        const cube = new THREE.Mesh( geometry, material );
        
        cube.scale.x = cubeScaleRef.current;
        cube.scale.y = cubeScaleRef.current;
        cube.scale.z = cubeScaleRef.current;

        scene.add( cube );
        const group = new THREE.Group();
        group.name = "inst";
        if (!scene.getObjectByName("inst"))
            scene.add( group);
        const svgLoader = new SVGLoader();
           
        svgLoader.load("cellos-3-opt.svg", (data)=>{
            const nodeLookup = new Map(data.paths.filter(({userData})=>userData?.node.nodeName === "path").map((obj)=> [obj.userData?.node.id.split("-")[0] || "ukn", obj]));            
            //const paths = [...nodeLookup].map(([_,b])=>b);
            const paths = data.paths;
            console.log(data);
            const viewBox: SVGAnimatedRect = (data.xml as any).viewBox;

            group.position.x = - viewBox.baseVal.width / 200
            group.position.y = + viewBox.baseVal.height / 200

            group.scale.y *= -1; // flip Y for SVG coords
            group.scale.multiplyScalar(0.01); 

            for (let i = 0; i < paths.length; i++) {
                const path = paths[i];

                const lmaterial = new THREE.LineBasicMaterial({
                    color: 0xff0000,
                    linewidth: 3,
                });

                for (let j = 0; j < path.subPaths.length; j++) {
                    const subPath = path.subPaths[j];
                    const points = subPath.getPoints(64);
                    const vertices = [];

                    for (let k = 0; k < points.length - 1; k++) {
                        vertices.push(points[k].x, points[k].y, 0);
                        vertices.push(points[k + 1].x, points[k + 1].y, 0);
                    }
                    const geometry = new THREE.BufferGeometry();
                    geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));

                    const line = new THREE.LineSegments(geometry, lmaterial);
                    group.add(line);
                }
            }
        })

        camera.position.z = 5;
        const animate = () => {
            cube.rotation.x += 0.01;
            cube.rotation.y += 0.01;
            cube.scale.x = cubeScaleRef.current;
            cube.scale.y = cubeScaleRef.current;
            cube.scale.z = cubeScaleRef.current;
            renderer.render(scene, camera);
        }

        renderer.setAnimationLoop(animate);
        console.log("created scene");

        // cleanup function when component unmount
        return () => {
            // stop renderer;            
            renderer.dispose();
            geometry.dispose();
            material.dispose();
            // auto remove the canvas
            renderer.domElement.parentElement?.removeChild(renderer.domElement);                       
        }        
    },[])

    return <div ref={threeContainerRef}></div>
}
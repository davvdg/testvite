import { useEffect, useRef, type FC } from "react";
import * as THREE from "three";
export const Player: FC<any> = () => {
    const threeContainerRef=useRef<HTMLDivElement>(null);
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
        scene.add( cube );

        camera.position.z = 5;
        const animate = () => {
            cube.rotation.x += 0.01;
            cube.rotation.y += 0.01;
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

    return <div ref={threeContainerRef}>HAHA</div>
}
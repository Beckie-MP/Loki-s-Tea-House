// function onWindiowResize()
// {
//   camera.aspect = window.innerWidth / window.innerHeight;

//   camera.updateProjectionMatrix();

//   renderer.setSize( window.innerWidth, window.innerHeight);
// }

// window.addEventListener('resize' , onWindiowResize);

//     //create skybox function
//       const createskybox = ()=>{
 
//         let bgMesh;
 
//         const loader  = new THREE.TextureLoader();
//         loader.load('./Images/snowpattern.png',function(texture)
//         {
//              //create a sphere
//         let sphereGeometry =new THREE.SphereGeometry(100, 60, 40);
//          //set up the sphere texture and make sure it is double sided
//         let sphereMaterial  =new THREE.MeshBasicMaterial({
//           map: texture,
//           side: THREE.DoubleSide
 
//         })
 
//         //scale the sphere
//         sphereGeometry.scale(-1, 1, 1);
 
//         bgMesh = new THREE.Mesh(sphereGeometry,sphereMaterial );
//         scene.add(bgMesh);
//         bgMesh.position.set(0,0,0);
       
 
//         })
 
       
//       }
 
//       //call the skybox fuction
//       createskybox();
import * as THREE from 'three';
import { ArcballControls } from 'three/addons/controls/ArcballControls.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';

const safeStartCode = ' G00 G18 G54 G40 G90 G20 '
let points = []; // Default part: let points = [[0, .5 ],[1,.5],[1.5,.5],[1.5,.25],[2,.1],[2,0]];
let miscPoints = []; // Default misc points let miscPoints = [[3.5,.75],[3.5,-.75]];
let mirrorPoints = [];
let stockPoints = [];
let operations = [];
let stockPointsCanvas =[];
var currOpPaths = [];
let simcutPoints = [];
let simCutPaths = [];
let indexlines = 0;
let arcs = [];
let defaultFeed = 6;
let editing = false;
let isDrawing = false;
let isCam = false;
let isSimulating = false;
let isPaused = false;
let showingPreview = false;
let strokePaths = false;
let isCurrOpError = false;
let isCreatingPoints = false;
let drawGrid = true;
let editingOp = null;
let renderScale = 1;
let simSpeed = 1;
let zero;
let camOperation;
let turretPos;
let selectedPoint;
let selectedLine;
let preSelectImage;
let currOpPoints;
let selectedTool;
let pointType;
let aproachStyle;
let retractStyle;

let currEditingTool;
let currOpPathPoints;
let entryStyle;
let isDragging;
let cutStyle = 'zigzag';
let stockPath = new Path2D;
const displacement = { x: 0, y: 0 };
let selectedAproach = false;
let selectedRetract = false;
let startX,startY;
let initialFinishPoint, finalFinishPoint;

let constraints = [];
let currEditingConstraint = -1;
let isSelecting; 
let IFP = null;
let FFP = null;
let modeDR = "R";
let retractApproach = null;

let toolTypeDict = {
  "circle" : {
    "angle" : false,
    "width" : true,
    "side" : true,
    "height": false,
    "anglePosition": false
  },
  "rhombic" : {
    "angle" : true,
    "width" : true,
    "side" : true,
    "height": false,
    "anglePosition": true
  },
  "groove" : {
    "angle" : false,
    "width" : true,
    "side" : true,
    "height": true,
    "anglePosition": false
  }
}
let loadedProject = null;
let editToolType = null;
let currNewOpParams = {
  type: "",
  angle: 0,
  width: 0,
  side: "front"
}

let tools = JSON.parse(window.localStorage.getItem('tools')) ?? []
const $ = (el) => document.querySelector(el);
//DOM OBJECTS

// top and bottom bars
const $scaleDown = $("#scaleDown");
const $scaleUp = $("#scaleUp");
const $cad = $("#cad");
const $cam = $("#cam");
const $inputX = $("#inputX");
const $inputY = $("#inputY");
const $deletePoint = $("#deletePoint");
//labels
const $selectedX = $("#selectedX");
const $selectedY = $("#selectedY");

//sidebar TODO organize
const $selectBtn = $("#selectBtn");
const $drawBtn = $("#drawBtn");
const $addPointsBtn = $("#addPointsBtn");
const $clearDrawing = $("#clearDrawing");
const $operations = $("#operations");
const $exportGcode = $("#exportGcode");

const $constraintsSide = $("#constraintsSide");
const $constraintsList = $("#constraintsList");
const $addConstraintBtn = $("#addConstraintBtn");

const $setWorkOffset = $("#setWorkOffset");
const $setStock = $("#setStock");
const $tools = $("#tools");
const $addOperation = $("#addOperation");
const $projectInputContainer = $("#projectInputContainer");
const $exportFile = $("#exportFile");
const $acceptExport = $("#acceptExport");
const $cancelExport = $("#cancelExport");
const $projectName = $("#projectName");
//canvas
const $canvas = $("#canvas");
const ctx = $canvas.getContext("2d", { willReadFrequently: true });

const $toolPreviewCanvas = $("#toolPreviewCanvas");
const ctx2 = $toolPreviewCanvas.getContext("2d", { willReadFrequently: true });


//loadproject
const $cancelPUBtn = $("#cancelPUBtn");
const $acceptPUBtn = $("#acceptPUBtn");

//message popup
const $messagePopup = $("#messagePopup");
const $alertMessage = $("#alertMessage");
const $messagePopupClose = $("#messagePopupClose");

//create operation popup
const $addOperationPopup = $("#addOperationPopup");
const $closeOp = $("#closeOp");
const $message = $("#message");

//simulation
const $1x = $("#oneX");
const $10x = $("#tenX");
const $100x = $("#hundredX");
const $simulateOp = $("#simulateOp");
const $pauseSim = $("#pauseSim");

//operations buttons on dropdown
const $openOperationsDropdown = $("#openOperationsDropdown");
const $roughOp = $("#roughOp");
const $faceOp = $("#faceOp");
const $profileOp = $("#profileOp");
const $grooveOp = $("#grooveOp");
const $gCodeOp = $("#gCodeOp");
const $profileFinishOp = $("#profileFinishOp");

const $publishOp = $("#publishOp");
const $calcOp = $("#calcOp");
const $selectLineBtn = $("#selectLineBtn");
const $SetAproachBtn = $("#SetAproachBtn");
const $AproachStyleBtn = $("#AproachStyleBtn");

const $SetRetractBtn = $("#SetRetractBtn");
const $RetractStyleBtn = $("#RetractStyleBtn");

const $aproachDiv = $("#aproachDiv");

//for profile op
const $stockLeftProfile = $("#stockLeftProfile");
const $dopProfile = $("#depthOfPassProfile");
const $nopProfile = $("#numberofPassesProfile");

//for rough op
const $initialLenRough = $("#initialLenRough");
const $finalLenRough = $("#entryLenRough");
const $finishDiameterRough = $("#finishDiameterRough");
const $dopRough = $("#dopRough");
const $othLenRough = $("#othLenRough");
const $initRadiusRough = $("#initRadiusRough");

//for parting op
const $lengthParting = $("#lengthParting");
const $diamterParting = $("#diamterParting");
const $peckDistance = $("#peckDistance");

//for gcode op
const $gCodeBox = $("#gCodeBox");
    
//cut style
const $cutStyleBtn = $("#cutStyleBtn");
const $cutStyleDiv = $("#cutStyleDiv");
const $cutStylesDropdown = $("#cutStylesDropdown");
const $front = $("#front");
const $back = $("#back");
const $frontcube = $("#frontcube");
const $backcube = $("#backcube");
const $zigzag = $("#zigzag");
const $zigzaginv = $("#zigzaginv");
const $entryLen = $("#entryLen");

//aproach
const $aproachStylesDropdown = $("#aproachStylesDropdown");
const $firstXAp = $("#firstXAp");
const $firstYAp = $("#firstYAp");
const $directAp = $("#directAp");
const $circleAp = $("#circleAp");
const $invCircleAp = $("#invCircleAp");

//entry
const $entryBtn = $("#entryBtn")
const $entryDropdown = $("#entryDropdown")
const $topEntryBtn = $("#topEntryBtn")
const $flatEntryBtn = $("#flatEntryBtn")
const $angleEntryBtn = $("#angleEntryBtn")
const $entryParams = $("#entryParams")

//tool selection
const $selectToolDropdown = $("#selectToolDropdown");
const $openSelectToolDropdown = $("#openSelectToolDropdown");

//op params
const $profileOpParams = $("#profileOpParams");
const $roughOpParams = $("#roughOpParams");
const $partingOpParams = $("#partingOpParams");
const $profileFinishOpParams = $("#profileFinishOpParams");

//choose op type
const $operationsDropDown = $('#operationsDropDown');
const $selectedOp = $("#selectedOp");
//choose line
const $selectedLine = $("#selectedLine");
const $selectLineDiv = $("#selectLineDiv");

//wo popup
const $woPopup = $("#woPopup");
const $woPosZ = $("#woPosZ");  
const $closePopupWo = $("#closePopupWo");

//stock popup
const $stockPopup = $("#stockPopup");
const $stockLength = $("#stockLength");
const $stockDiameter = $("#stockDiameter");
const $closePopupStock = $("#closePopupStock");

//tools popup
const $toolsPopup = $("#toolsPopup")
const $toolList = $("#toolList");
const $addTool = $("#addTool");
const $toolParams =$("#toolParams")
const $closePopupTools = $("#closePopupTools");

//select tool type 
const $toolTypeDropDownBtn = $("#toolTypeDropDownBtn"); 
const $toolTypeDropDownList = $("#toolTypeDropDownList");
const $rhombicSelect = $("#rhombicSelect");
const $grooveSelect = $("#grooveSelect");
const $circleSelect = $("#circleSelect");
const $toolTypeLbl = $("#toolTypeLbl");
const $toolTypeLblId = $("#toolTypeLblId");

//tooleditmodal
const $toolSideLbl = $("#toolSideLbl");
const $toggleToolSideBtn = $("#toggleToolSideBtn");
const $saveToolBtn = $("#saveToolBtn");
const $deleteToolBtn = $("#deleteToolBtn");

const $toolWidthInput = $("#toolWidthInput");
const $toolHeightInput = $("#toolHeightInput");
const $toolAngleInput = $("#toolAngleInput");
const $toolWOInput = $("#toolWOInput");
const $anglePosition = $("#anglePosition");

const $indicator = $("#indicator");
const $reCenter = $("#reCenter");
const $gcodePopup = $('#gcodePopup')
const $gcodeMessage = $('#gcodeMessage')
const $gCodePopupClose = $('#gCodePopupClose')

const $feedDiv = $('#feedDiv')
const $feed = $('#feed')

const $projectInput = $('#projectInput')

// profile finish op params
const $initialFinishPoint = $('#initialFinishPoint')
const $finalFinishPoint = $('#finalFinishPoint')
const $FFPLabel = $('#FFPLabel')
const $IFPLabel = $('#IFPLabel')

const $exportPU = $("#exportPU")
//Listeners 

const $exportMeshesBtn = $("#exportMeshesBtn");
const $visualization = $('#visualization');
const $VisualizationCBs = $('#VisualizationCBs');
// const $showMachined  = $('#showMachined'); 
const $showPart = $('#showPart');
const $showStock = $('#showStock');
const $exportMesh = $('#exportMesh');
const exporter = new STLExporter();
const exportOptions = { binary: true }; 

const $filletSize =  $("#filletSize");
const $addFillet =  $("#addFillet");
const $removeFillet = $("#removeFillet");
const $ModeChange = $("#ModeChange");
const $roughLineBtn = $("#roughLineBtn");


$roughLineBtn.addEventListener("click", ()=>{
  $roughLineBtn.classList.toggle("selected-btn");
  if($roughLineBtn.classList.contains("selected-btn")){
    $roughLineBtn.textContent = "Selecting";
    isSelecting = "lineRough";
  }else{
    $roughLineBtn.textContent = "Choose Line";
  }

})

 $filletSize.addEventListener("blur",()=>{
   if((arcs.filter(arc => arc.arcData.index == selectedPoint)).length >0){
    const arcData = getTangentArc(selectedPoint, +$filletSize.value);
    if(arcData){
      arcs = arcs.filter(arc => arc.arcData.index != selectedPoint);
      hide($addFillet)
      show($removeFillet)
      arcs.push({arcData});
      reRender();
    }
  }
 })

 $ModeChange.addEventListener("click", ()=>{
  if(modeDR == "R"){
    modeDR = "D"
    $ModeChange.textContent = "Diameter Mode"
    if(selectedPoint != undefined){
      $("#selectedY").textContent = points[selectedPoint][1] * 2;
    }
  }else{
    modeDR = "R"
    $ModeChange.textContent = "Radius Mode"
    $("#selectedY").textContent = points[selectedPoint][1] ;
  }
 })

$addFillet.addEventListener("click", ()=>{
    const arcData = getTangentArc(selectedPoint, +$filletSize.value);
    if(arcData){
      hide($addFillet)
      show($removeFillet)
      arcs.push({arcData});
      reRender();
    }else{
      show($addFillet)
      hide($removeFillet)
      $filletSize.value = "";
    }
});

$removeFillet.addEventListener("click", ()=>{
  arcs = arcs.filter(arc => arc.arcData.index != selectedPoint);
  $filletSize.value = "";
  reRender();
});


$exportMesh.addEventListener("click", ()=>{
  let selectedMesh = scene.children.filter(child=>child.isMesh)[0]
  let dataFile = exporter.parse( selectedMesh, exportOptions ); 
  saveSTL(dataFile, "mesh.stl")
})

function getTangentArc(index, radius) {
  if (radius <= 0)  return null
  let vertex = points[index]
  let p1 = points[index - 1];
  let p2 = points[index + 1];

  const v1 = { x: +p1[0] - +vertex[0], y: +p1[1] - +vertex[1] };
  const v2 = { x: +p2[0] - +vertex[0], y: +p2[1] - +vertex[1] };

  // normalize vectors
  const len1 = Math.hypot(v1.x, v1.y);
  const len2 = Math.hypot(v2.x, v2.y);
  if (len1 === 0 || len2 === 0) {
    console.log("Zero-length segment");
    return null;
  }
  const v1n = { x: v1.x / len1, y: v1.y / len1 };
  const v2n = { x: v2.x / len2, y: v2.y / len2 };

  // angle between normalized vectors
  let dot = v1n.x * v2n.x + v1n.y * v2n.y;
  dot = Math.min(1, Math.max(-1, dot));
  const angleBetween = Math.acos(dot);
  const halfAngle = angleBetween / 2;
  if (Math.abs(Math.sin(halfAngle)) < 1e-9){
    console.log("Vectors are parallel");
    return null;
  }
  const distToCenter = radius / Math.sin(halfAngle);
  if(distToCenter > Math.min(len1, len2)){ 
    console.log("Fillet too large for the segment lengths");
    return null;
  }
  let bisector = { x: v1n.x + v2n.x, y: v1n.y + v2n.y };
  let bisLen = Math.hypot(bisector.x, bisector.y);
  if (bisLen < 1e-9) {
    bisector = { x: -v1n.y, y: v1n.x };
    bisLen = Math.hypot(bisector.x, bisector.y);
  }
  bisector.x /= bisLen;
  bisector.y /= bisLen;

  const center = {
    x: +vertex[0] + bisector.x * distToCenter,
    y: +vertex[1] + bisector.y * distToCenter
  };
  // drawRect('red', thousToCanvasX(center.x), thousToCanvasY(center.y), 4, 4);
  const CVx = center.x - vertex[0];
  const CVy = center.y - vertex[1];
  const t1 = CVx * v1n.x + CVy * v1n.y;
  const t2 = CVx * v2n.x + CVy * v2n.y;
  const T1 = { x: +vertex[0] + v1n.x * t1, y: +vertex[1] + v1n.y * t1 };
  const T2 = { x: +vertex[0] + v2n.x * t2, y: +vertex[1] + v2n.y * t2 };

  // drawRect('blue', thousToCanvasX(T1.x), thousToCanvasY(T1.y), 4, 4);
  // drawRect('green', thousToCanvasX(T2.x), thousToCanvasY(T2.y), 4, 4);

  const startAngle = Math.atan2(T1.y - center.y, T1.x - center.x);
  const endAngle = Math.atan2(T2.y - center.y, T2.x - center.x);

  const crossProduct = (v1.x * v2.y) - (v1.y * v2.x);
  const isAnticlockwise = crossProduct < 0;

  return { center, startAngle, endAngle, radius, isAnticlockwise, index, T1, T2  };
}

function saveSTL( fileData, filename ) {
    const blob = new Blob( [ fileData ], { type: 'application/octet-stream' } );
    const link = document.createElement( 'a' );
    link.style.display = 'none';
    document.body.appendChild( link );
    link.href = URL.createObjectURL( blob );
    link.download = filename || 'model.stl';
    link.click();
    document.body.removeChild( link );
    URL.revokeObjectURL(link.href); // Clean up the URL object
}

$exportMeshesBtn.addEventListener('click', ()=>{
  closeAllPopups();
  hide($constraintsSide);
  
  $visualization.classList.toggle("invisible");
  $VisualizationCBs.classList.toggle("invisible");
  $canvas.classList.toggle("invisible");
  if($visualization.classList.contains("invisible")){
    $exportMeshesBtn.classList.remove("sidebar-selected")
    $cam.disabled = false;
    $clearDrawing.disabled = false;
    hide($exportMesh)
    
  }else{
    show($exportMesh)
    clearMeshes();
    $showPart.checked = false;
    $showStock.checked = false;
    // $showMachined.checked = false;
    $cam.disabled = true;
    $clearDrawing.disabled = true
    $exportMeshesBtn.classList.add("sidebar-selected")
    animate();
  }
})

$showStock.addEventListener("change",() =>{
  clearMeshes();
  $showPart.checked = false;
  if(!$showStock.checked || !stockPoints.length) return
  
  const meshPoints = [];

   meshPoints.push(new THREE.Vector2(0,0));
   meshPoints.push(new THREE.Vector2(+stockPoints[0][1]*25.4, 0));
   meshPoints.push(new THREE.Vector2(+stockPoints[1][1]*25.4, +stockPoints[1][0]*25.4));
   meshPoints.push(new THREE.Vector2(0, +stockPoints[1][0]*25.4));

  const geometry = new THREE.LatheGeometry(meshPoints, 100); 
  const material2 = new THREE.MeshNormalMaterial();
  const latheMesh = new THREE.Mesh(geometry, material2);
  latheMesh.rotation.x = Math.PI / 2;
  latheMesh.rotation.z = 1.5 *Math.PI ;
  scene.add(latheMesh); 
})


$showPart.addEventListener("change",() =>{
  clearMeshes();

  if(!$showPart.checked || !points.length) return
  $showStock.checked = false;
  const meshPoints = [];
  if(points[0][1] != 0)meshPoints.push(new THREE.Vector2(0, +points[0][0]*25.4));

  for(let index = 0; index < points.length; index++){
    const point = points[index];
    // Check if this point has a fillet
    const filletArc = arcs.find(arc => arc.arcData.index === index);
    
    if(filletArc){
      const arcData = filletArc.arcData;
      let angle = arcData.startAngle;
      let reachedEnd = false;
      let endAngle = arcData.endAngle;
      if (endAngle < 0 && arcData.isAnticlockwise && angle > 0) {
        endAngle += 2 * Math.PI;
      }
      const angleStep = .1 * (arcData.isAnticlockwise ? 1 : -1);
      angle += angleStep;
      for(; !reachedEnd; angle += angleStep){
         reachedEnd = angle < endAngle +.2 && angle > endAngle - .2;
        if(reachedEnd) break;
        const x = arcData.center.x + arcData.radius * Math.cos(angle);
        const y = arcData.center.y + arcData.radius * Math.sin(angle);
        meshPoints.push(new THREE.Vector2(+y*25.4, +x*25.4));
      }
    } else {
      // No fillet, just add the regular point
      meshPoints.push(new THREE.Vector2(+point[1] *25.4, +point[0]*25.4));
    }
  }
 
  const geometry = new THREE.LatheGeometry(meshPoints, 24); 
  const material2 = new THREE.MeshNormalMaterial();
  const latheMesh = new THREE.Mesh(geometry, material2);
  latheMesh.rotation.x = Math.PI / 2;
  latheMesh.rotation.z = 1.5 *Math.PI ;
  scene.add(latheMesh);
})

function clearMeshes(){
  scene.children.forEach(child =>{
    if(child.isMesh) {
      scene.remove(child)
      child.geometry.dispose();
      child.material.dispose();
    }
  })
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 1000 / (500), 0.1, 1000); // Adjust height
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('visualization') });
renderer.setSize(1000,500); // Adjust height

const controls = new ArcballControls( camera, renderer.domElement );
controls.minPolarAngle = 0;      // default
controls.maxPolarAngle = Math.PI; // default
controls.minAzimuthAngle = - 2* Math.PI; // default
controls.maxAzimuthAngle = 2* Math.PI;  // default

document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0x000000);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 555);
directionalLight.position.set(15,15,15);

scene.add(directionalLight);

camera.position.z = 85;

function animate() {
  if($visualization.classList.contains("invisible")) return;
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

$addConstraintBtn.addEventListener('click', ()=>{
  constraints.push({
    type: "none",
    value: 0,
    item1: selectedPoint,
    item2: null
  })
  updateConstraintsList();
})

$initialFinishPoint.addEventListener("click", ()=>{
  if(isSelecting == 'IFP') {isSelecting = null;} else {isSelecting = 'IFP';}
  if(isSelecting == 'IFP'){
    $selectLineBtn.classList.remove("selected-btn");
    $initialFinishPoint.classList.add("selected-btn");
    $finalFinishPoint.classList.remove("selected-btn");
  }else{
    $initialFinishPoint.classList.remove("selected-btn");
  }
})

$finalFinishPoint.addEventListener("click", ()=>{
  if(isSelecting == 'FFP') {isSelecting = null;} else {isSelecting = 'FFP';}
  if(isSelecting == 'FFP'){
    $selectLineBtn.classList.remove("selected-btn");
    $finalFinishPoint.classList.add("selected-btn");    
    $initialFinishPoint.classList.remove("selected-btn");

  }else{
    $finalFinishPoint.classList.remove("selected-btn");
  }
})

$gCodePopupClose.addEventListener('click',()=>{ hide($gcodePopup);})

$reCenter.addEventListener('click',()=>{
  displacement.x = 0;
  displacement.y =0;
  updateStockPath();
  reRender();
})

$topEntryBtn.addEventListener('click', ()=>{
  entryStyle ="top"
  hide($entryDropdown);
  $entryBtn.textContent = "top entry"
})

$flatEntryBtn.addEventListener('click', ()=>{
  entryStyle="flat"
  hide($entryDropdown);
  $entryBtn.textContent = "flat entry"
})

$angleEntryBtn.addEventListener('click', ()=>{
  entryStyle="angle"
  hide($entryDropdown);
  $entryBtn.textContent = "angle entry"
})

$entryBtn.addEventListener('click', ()=>{
  closeAllPopups('entryDropdown');
  if($entryDropdown.classList.contains("invisible")) {
    show($entryDropdown);
  }else{
    hide($entryDropdown);
  }
})

$cutStyleBtn.addEventListener('click',()=>{
  closeAllPopups('cutStylesDropdown');
  if($cutStylesDropdown.classList.contains("invisible")){ 
    show($cutStylesDropdown);
  }else{
    hide($cutStylesDropdown)
  }
});

$front.addEventListener('click',()=>{
  hide($cutStylesDropdown)
  cutStyle="front";
  $cutStyleBtn.textContent = "cut style: front"
});

$back.addEventListener('click',()=>{
  hide($cutStylesDropdown)
  cutStyle="back";
  $cutStyleBtn.textContent = "cut style: back"
});

$frontcube.addEventListener('click',()=>{
  hide($cutStylesDropdown)
  cutStyle="frontcube";
  $cutStyleBtn.textContent = "cut style: frontcube"
});

$backcube.addEventListener('click',()=>{
  hide($cutStylesDropdown)
  cutStyle="backcube";
  $cutStyleBtn.textContent = "cut style: backcube"
});

$zigzag.addEventListener('click',()=>{
  hide($cutStylesDropdown)
  cutStyle="zigzag";
  $cutStyleBtn.textContent = "cut style: zigzag"
});

$zigzaginv.addEventListener('click',()=>{
    hide($cutStylesDropdown)
    cutStyle="zigzaginv";
    $cutStyleBtn.textContent = "cut style: zigzaginv"
});

$messagePopupClose.addEventListener('click',()=>{
  hide($messagePopup);
});

$toolAngleInput.addEventListener("change", ()=>{
  clearToolCanvas();
  renderToolFromParams();
})

$anglePosition.addEventListener("change", ()=>{
  clearToolCanvas();
  renderToolFromParams();
})

$toolWidthInput.addEventListener("blur", ()=>{
  clearToolCanvas();
  renderToolFromParams();
})

$toolHeightInput.addEventListener("blur", ()=>{
  clearToolCanvas();
  renderToolFromParams();
})

$saveToolBtn.addEventListener('click',()=>{
  switch($toolTypeDropDownBtn.textContent){
    case "rhombic":
      currNewOpParams.angle = $toolAngleInput.value;
      currNewOpParams.height = null;
      currNewOpParams.width = $toolWidthInput.value;
      currNewOpParams.side = $toolSideLbl.textContent;
      currNewOpParams.anglePosition = $anglePosition.value;
    break
    case "groove":
      currNewOpParams.angle = null;
      currNewOpParams.height = $toolHeightInput.value;
      currNewOpParams.width = $toolWidthInput.value;
      currNewOpParams.side = $toolSideLbl.textContent;
    break
    case "circle":
      currNewOpParams.width = $toolWidthInput.value;
      currNewOpParams.side = $toolSideLbl.textContent;
    break
  }
  currNewOpParams.WO = $toolWOInput.value;
  currNewOpParams.type = $toolTypeDropDownBtn.textContent;
  tools[currEditingTool] = currNewOpParams;
  resetNewOpParams();
  isRecalcNeeded(currEditingTool);
  updateToolList();
  window.localStorage.setItem('tools', JSON.stringify(tools))
})

$toolTypeDropDownBtn.addEventListener('click',()=>{
  if($toolTypeDropDownList.classList.contains("invisible")){
    show($toolTypeDropDownList);
  }else{
    hide($toolTypeDropDownList);
  }
})

$rhombicSelect.addEventListener('click',()=>{
  $toolSideLbl.textContent = "front";
  hide($toolTypeDropDownList);
  currNewOpParams.type = "rhombic";
  $toolTypeDropDownBtn.textContent = "rhombic";
  editToolType = "rhombic";
  setToolTypeParams("rhombic");
  updateToolList();
})

$grooveSelect.addEventListener('click',()=>{
  $toolSideLbl.textContent = "front";
  hide($toolTypeDropDownList);
  currNewOpParams.type = "groove";
  $toolTypeDropDownBtn.textContent = "groove";
  editToolType = "groove";
  setToolTypeParams("groove");
  updateToolList();
})

$circleSelect.addEventListener('click',()=>{
  $toolSideLbl.textContent = "front";
  hide($toolTypeDropDownList);
  currNewOpParams.type = "circle";
  $toolTypeDropDownBtn.textContent = "circle";
  editToolType = "circle";
  setToolTypeParams("circle");
  updateToolList();
})

$deleteToolBtn.addEventListener('click',()=>{
  deleteCurrTool();
  window.localStorage.setItem('tools', JSON.stringify(tools))
})

$toggleToolSideBtn.addEventListener("click",() =>{ togglecurrToolSide(); })

//LISTENERS
$canvas.addEventListener("mousedown", clickHandler);
$canvas.addEventListener("mousemove", mouseMove);

$clearDrawing.addEventListener("click", ()=>{
  resetSelect();
  points = [];
  arcs = [];
  mirrorPoints = [];
  selectedPoint, (preSelectImage = undefined);
  clearCanvas();
  reRender();
});

$1x.addEventListener('click',()=>{ simSpeed = 1; });
$10x.addEventListener('click',()=>{ simSpeed = 10; });
$100x.addEventListener('click',()=>{ simSpeed = 100; });

$deletePoint.addEventListener('click',()=>{ deletePoint()});

$AproachStyleBtn.addEventListener("click",()=>{
  retractApproach = "aproach";
  closeAllPopups('aproachStylesDropdown');
  if($aproachStylesDropdown.classList.contains("invisible")){
    show($aproachStylesDropdown);
  }else{ hide($aproachStylesDropdown); }
});

$RetractStyleBtn.addEventListener("click",()=>{
  retractApproach = "retract";
  closeAllPopups('aproachStylesDropdown');
  if($aproachStylesDropdown.classList.contains("invisible")){
    show($aproachStylesDropdown);
  }else{ hide($aproachStylesDropdown);}
});


$addTool.addEventListener('click', ()=>{
  currNewOpParams = {
    type: "rhombic",
    angle: 0,
    width: 0,
    side: "front",
    WO: null,
    anglePosition: 0
  } 
  tools.push(currNewOpParams);
  updateToolList();
  resetNewOpParams();
})

$firstXAp.addEventListener('click',()=>{
  switch(retractApproach){
    case "aproach":
      $AproachStyleBtn.textContent = "First X then Y"
      aproachStyle = "firstXthenZ";
    break
    case "retract":
      $RetractStyleBtn.textContent = "First X then Y"
      retractStyle = "firstXthenZ";
    break
  }
  hide($aproachStylesDropdown);
});

$firstYAp.addEventListener('click',()=>{
  switch(retractApproach){
    case "aproach":
      aproachStyle = "firstZthenX";
      $AproachStyleBtn.textContent = "First Y then X"
    break
    case "retract":
      retractStyle = "firstZthenX";
      $RetractStyleBtn.textContent = "First Y then X"
    break
  }
  hide($aproachStylesDropdown);
});

$directAp.addEventListener('click',()=>{
  switch(retractApproach){
    case "aproach":
      aproachStyle = "direct";
      $AproachStyleBtn.textContent = "Direct"
    break
    case "retract":
      retractStyle = "direct";
      $RetractStyleBtn.textContent = "Direct"
    break
  }
  hide($aproachStylesDropdown);
});

$circleAp.addEventListener('click',()=>{
  aproachStyle = "circle";
  hide($aproachStylesDropdown);
  $AproachStyleBtn.textContent = "Circle"
});

$invCircleAp.addEventListener('click',()=>{
  aproachStyle = "invCircle";
  hide($aproachStylesDropdown);
  $AproachStyleBtn.textContent = "Inverse Circle"
});

$SetAproachBtn.addEventListener("click", ()=>{
  if(isSelecting == 'approach'){isSelecting = null;} else {isSelecting = 'approach';}
  if(isSelecting == 'approach'){
    $selectLineBtn.classList.remove("selected-btn");
    $SetAproachBtn.classList.add("selected-btn");
  }else{ $SetAproachBtn.classList.remove("selected-btn"); }
})

$SetRetractBtn.addEventListener("click", ()=>{
  if(isSelecting == 'retract'){isSelecting = null;} else {isSelecting = 'retract';}
  if(isSelecting == 'retract'){
    $selectLineBtn.classList.remove("selected-btn");
    $SetRetractBtn.classList.add("selected-btn");
  }else{ $SetRetractBtn.classList.remove("selected-btn"); }
})


$selectLineBtn.addEventListener("click", ()=>{
  if(isSelecting == 'line') {isSelecting = null;} else {isSelecting = 'line';}
  if(isSelecting == 'line'){
    $SetAproachBtn.classList.remove("selected-btn");
    $SetRetractBtn.classList.remove("selected-btn");
    $selectLineBtn.classList.add("selected-btn");
  }else{ $selectLineBtn.classList.remove("selected-btn"); }
})

$openSelectToolDropdown.addEventListener('click',()=>{
  updateToolList();
  closeAllPopups('selectToolDropdown');
  if(!$selectToolDropdown.classList.contains('invisible')){
    hide($selectToolDropdown);
  }else{ show($selectToolDropdown); }
})

$selectBtn.addEventListener("click", ()=>{  
  $selectBtn.classList.add("sidebar-selected")
  isDrawing = false;
    $drawBtn.classList.remove("sidebar-selected")
    $selectBtn.classList.add("sidebar-selected")
    $addPointsBtn.classList.remove("sidebar-selected")
});

$drawBtn.addEventListener("click", ()=>{
  isDrawing = true;
  isCreatingPoints = false;
  $drawBtn.classList.add("sidebar-selected")
  $selectBtn.classList.remove("sidebar-selected")
  $addPointsBtn.classList.remove("sidebar-selected")
});

$addPointsBtn.addEventListener("click", ()=>{
  isCreatingPoints = true;
  isDrawing = true;
  $drawBtn.classList.remove("sidebar-selected");
  $selectBtn.classList.remove("sidebar-selected");
  $addPointsBtn.classList.add("sidebar-selected");
});

$publishOp.addEventListener("click", ()=>{
  if((!currOpPoints.length || !currOpPaths.length)  && camOperation != "gCode") return
  let op;
  if(camOperation && currOpPoints && !isCurrOpError){
    switch(camOperation){
      case "rough":
        op = {
          type: camOperation,
          initialLen: $initialLenRough.value,
          finishLen: $finalLenRough.value,
          finishDiam: $finishDiameterRough.value,
          dop: $dopRough.value,
          othLen: $othLenRough.value != undefined ? $othLenRough.value : "",
          initRadius: $initRadiusRough.value  != undefined ? $initRadiusRough.value : "",
          points: currOpPoints,
          paths: currOpPathPoints,
          cutStyle : cutStyle,
          tool : selectedTool,
          selectedAproach : selectedAproach,  
          aproachStyle : aproachStyle,
          selectedRetract: selectedRetract,
          retractStyle: retractStyle,
          entryLen: entryLen.value,
          entryStyle: entryStyle,
          feed: $feed.value,
          selectedLine : selectedLine,
          status : "ok"
        }
      break
      case "profile":
        op = {
          type: camOperation,
          stockLeft: $stockLeftProfile.value,
          dop: $dopProfile.value,
          nop: $nopProfile.value,
          points: currOpPoints,
          line: selectedLine,
          paths: currOpPathPoints,
          cutStyle : cutStyle,
          selectedLine : selectedLine,
          turretPos : turretPos,
          tool : selectedTool,
          selectedAproach : selectedAproach,
          aproachStyle : aproachStyle,
          selectedRetract: selectedRetract,
          retractStyle: retractStyle,
          entryLen: entryLen.value,
          entryStyle: entryStyle,
          feed: $feed.value,
          status : "ok"
        }
      break
      case "gCode":
        op = {
          type: camOperation,
          gCode: $gCodeBox.value,
          status : "ok"
        }
      break
      case "groove":
        op = {
          type: camOperation,
          points: currOpPoints,
          length : $lengthParting.value,
          leftDiam: $diamterParting.value,
          line: selectedLine,
          paths: currOpPathPoints,
          turretPos : turretPos,
          tool : selectedTool,
          selectedAproach : selectedAproach,
          selectedRetract: selectedRetract,
          retractStyle: retractStyle,
          aproachStyle : aproachStyle,
          entryLen: entryLen.value,
          entryStyle: entryStyle,
          feed: $feed.value,
          status : "ok" 
        }
      break
      case "finish":
        op = {
          type: camOperation,
          points: currOpPoints,
          paths: currOpPathPoints,
          turretPos : turretPos,
          tool : selectedTool,
          IFP : IFP,
          FFP : FFP,
          selectedAproach : selectedAproach,
          selectedRetract: selectedRetract,
          retractStyle: retractStyle,
          aproachStyle : aproachStyle,
          entryLen: entryLen.value,
          entryStyle: entryStyle,
          feed: $feed.value,
          status : "ok" 
        }
      break
    }
    if(op){
      if(editingOp == null){
        operations.push(op)
      }else{
        operations[editingOp] = op;
      }
    }
    editingOp = null;
    reCalcOps();
    hide($addOperationPopup);
    show($selectedLine);
    $selectedLine.textContent =" No line selected"
    selectedLine = undefined;
    resetOpParams();
    reRender();
  }
})

$simulateOp.addEventListener("click", ()=>{
  isSimulating = !isSimulating;
  isPaused = false;
  $pauseSim.classList.remove("selected-btn");
  simulateOp(currOpPoints);
})

$pauseSim.addEventListener("click", ()=>{
  isPaused = !isPaused;
  if(!isPaused){
    $pauseSim.classList.remove("selected-btn");
  }else{ $pauseSim.classList.add("selected-btn"); }
})

$roughOp.addEventListener("click", ()=>{
  resetOpParams();
  show([$openSelectToolDropdown,$entryParams,$aproachDiv,$roughOpParams,$feedDiv]);
  hide([$cutStyleBtn,$operationsDropDown,$cutStyleDiv,$selectLineDiv]);
  camOperation = "rough";
  $selectedOp.textContent = "ROUGH"
  $openOperationsDropdown.textContent = "Rough"
})

$faceOp.addEventListener("click", ()=>{
  resetOpParams();
  hide([$operationsDropDown,$selectLineDiv])
  show([$openSelectToolDropdown,$aproachDiv,$cutStyleBtn,$cutStyleDiv,$feedDiv]);
  camOperation = "face"
  $selectedOp.textContent = "FACE"
  $openOperationsDropdown.textContent = "Face"
  reCalcOps();
})

$profileOp.addEventListener("click", ()=>{
  resetOpParams();
  hide($operationsDropDown);
  show([$openSelectToolDropdown,$entryParams,$profileOpParams,$selectLineDiv,$aproachDiv,$cutStyleBtn,$cutStyleDiv,$selectLineBtn,$feedDiv]);
  camOperation = "profile";
  $selectedOp.textContent = " Operation: Profile"
  $openOperationsDropdown.textContent = "Profile"
})

$grooveOp.addEventListener("click", ()=>{
  resetOpParams();
  camOperation = "groove"
  hide([$cutStyleBtn,$selectLineBtn,$operationsDropDown,$cutStyleDiv])
  show([$openSelectToolDropdown,$entryParams,$feedDiv,$partingOpParams,$aproachDiv]);
  $selectedOp.textContent = " Operation: groove"
  $openOperationsDropdown.textContent = "Parting/Groove"
  reCalcOps();
})

$gCodeOp.addEventListener("click", ()=>{
  resetOpParams();
  camOperation = "gCode"
  $selectedOp.textContent = " Operation: Custom G Code"
  hide($selectLineDiv);
  show([$publishOp,$gCodeBox]);
  $openOperationsDropdown.textContent = "G Code"
  reCalcOps(); // TODO VERIFY IF NEEDED ???
})

$profileFinishOp.addEventListener("click", ()=>{
  resetOpParams();
  camOperation = "finish"
  show([$entryParams,$aproachDiv,$openSelectToolDropdown,$publishOp,$profileFinishOpParams,$feedDiv]);
  $openOperationsDropdown.textContent = "Profile Finish"
  reCalcOps();
})

$cad.addEventListener("click", ()=>{
  isCam = false;
  hide([$setWorkOffset,$setStock,$operations,$exportGcode,$addOperation,$tools]);
  show([$exportFile,$clearDrawing,$selectBtn,$drawBtn,$addPointsBtn,$exportFile,$projectInputContainer, $exportMeshesBtn] );
  $cad.classList.add("selected-btn");
  $cam.classList.remove("selected-btn");
  hide($addOperationPopup);
});

$cam.addEventListener("click", ()=>{
  if(true){
    isCam = true;
    hide([$exportFile,$clearDrawing,$selectBtn,$drawBtn,$addPointsBtn,$exportFile,$projectInputContainer,$constraintsSide, $exportMeshesBtn] );
    show([$setWorkOffset,$setStock,$operations,$addOperation,$exportGcode,$tools]);

    $cad.classList.remove("selected-btn");
    $cam.classList.add("selected-btn");
  }else{
    show($addOperationPopup);
    $message.textContent = "please close your part before continuing to CAM (first point X position should be 0 and last point Y position should be 0)"
  }
});

$addOperation.addEventListener('click',()=>{
  if(!stockPoints.length){
    $alertMessage.textContent = "Error, Please set a stock size"
    show($messagePopup)
    return
  }
  show($addOperationPopup);
  showingPreview = operations.length;
  reRender();
  drawStockLeft();
  drawGridAndCL();
  drawMiscPoints();
})

$openOperationsDropdown.addEventListener('click',()=>{
  closeAllPopups('operationsDropDown');
  if(!$operationsDropDown.classList.contains('invisible')){
    hide($operationsDropDown);
  }else{
    show($operationsDropDown);
  }
})

$closeOp.addEventListener('click',()=>{
  editingOp = null;
  hide($addOperationPopup);
  resetOpParams();
  clearSelected();
})

$scaleDown.addEventListener("click", scaleDown);

$scaleUp.addEventListener("click", scaleUp);

$exportFile.addEventListener("click", (event) => { $exportPU.classList.toggle("invisible") });

$acceptExport.addEventListener("click", ()=>{
  const file = {
    tools: tools,
    stock: stockPoints,
    part: points,
    miscPoints: miscPoints,
    workOffset: zero,
    operations: operations,
    constraints: constraints,
    arcs: arcs
  }
  let fileName = ($projectName.value.length>0 ?$projectName.value + ".txt" :  "KENO_Project.txt");
  download(fileName, JSON.stringify(file))
})

$cancelExport.addEventListener("click", () =>{ hide($exportPU); })

$setStock.addEventListener("click", function () { show($stockPopup) });

$setWorkOffset.addEventListener("click", function () { show($woPopup); });

$inputX.addEventListener("click", function () { hide($selectedX) });

$inputY.addEventListener("click", function () { hide($selectedY); });

$inputX.addEventListener("blur", function () {
  show($selectedX);
  if(constraints.filter(c => (c.item1 == selectedPoint || c.item2 == selectedPoint) && c.type == "fixed").length >0){
    this.value = null;
    return
  }
  
  var input = this.value;
  var editedpoint = selectedPoint;
  resetSelect();
  // editing = true; TODO CHECK
  if(pointType == "part"){
    if (points[editedpoint] && input != points[editedpoint][0] && this.value) {
      this.value = null;
      points[editedpoint][0] = input;
      calcMirror();
    }
  }else{
    if (miscPoints[editedpoint] && input != miscPoints[editedpoint][0] && this.value) {
      this.value = null;
      miscPoints[editedpoint][0] = input;
      calcMirror();
    }
  }
  updateConstraints();
  calcMirror();
  reRender();
});

$inputY.addEventListener("blur", function () {
  show($selectedY);
  if(constraints.filter(c => (c.item1 == selectedPoint || c.item2 == selectedPoint) && c.type == "fixed").length >0){
    this.value = null;
    return
  }
  
  var input = this.value;
  var editedpoint = selectedPoint;
  // editing = true; TODO CHECK
  if(pointType == "part"){
    if (points[editedpoint]  && this.value) {
      this.value = null;
      if (input > $canvas.height / 2) input = $canvas.height / 2;
      points[editedpoint][1] = modeDR == "D" ? input/2 : input;
      calcMirror();
    }
  }else{
    if (miscPoints[editedpoint] && input != miscPoints[editedpoint][1] && this.value) {
      this.value = null;
      if (input > $canvas.height / 2) input = $canvas.height / 2;
      miscPoints[editedpoint][1] = input;
      calcMirror();
    }
  }
  updateConstraints()
  calcMirror();
  resetSelect();
  reRender();
});

$closePopupStock.addEventListener("click", function () {
  setStock($stockDiameter.value, $stockLength.value)
  hide($stockPopup);
  reRender();
});

$closePopupWo.addEventListener("click", function () {
  if($woPosZ.value) zero = $woPosZ.value;
  hide($woPopup);
  reRender();
});

$calcOp.addEventListener('click',()=>{ 
  CalcOperations();
  reDrawPaths();
  reRender();
  drawMiscPoints()
  drawPart();
 })

$tools.addEventListener('click',()=>{
  $toolTypeDropDownBtn.textContent = "Select"
  editToolType= null;
  show($toolsPopup);
})

$closePopupTools.addEventListener('click', ()=>{
  hide($toolsPopup);
  loadToolData(-1);
  resetOpParams();
})

$exportGcode.addEventListener('click', ()=>{
  if(!zero){
    $alertMessage.textContent = "Error, No work offset is selected"
    show($messagePopup)
    return
  }
  let outputCode = "";
  outputCode += ('(Code Generated with KENO)'  + '\n')
  outputCode += ('(generated on ' + (new Date()).toString().replace("(", "").replace(")", "") + ')\n')
  outputCode += (safeStartCode + ' (Safe Start Block) \n')
  if(operations.length>0){
    for(let i=0; i<operations.length; i++ ){
      switch(operations[i].type){
        case "gCode":
          outputCode += operations[i].gCode + "\n";
          break
        case "profile":
        case "groove":
        case "rough":
        case "finish":
          if( operations[i].WO ) outputCode += "G"+ operations[i].WO + " \n"
          outputCode += ("(" + operations[i].type  +  " operation " + i + ")\n") ;
          outputCode += "T" + (operations[i].tool.toString().length > 1 ? "" : "0") + (+operations[i].tool + 1)+ (operations[i].tool.toString().length > 1 ? "" : "0")  + (+operations[i].tool + 1) + "\n" 
          outputCode += "M03"  + "\n"
          for(let j=0; j<operations[i].points.length;j++){
            let speed;
            switch(operations[i].points[j][2]){
              case"cut":
              case "ctrlmove":
              case "exit":
              case "entry":
              speed = "G01"
              break
              case "aproach":
              speed = "G00"
              break
            }
            if(j == 0){
              outputCode += speed + " X" + Number((operations[i].points[j][0][1]).toFixed(5)) + " Z" + Number((operations[i].points[j][0][0] -zero).toFixed(5)) + " " + (( (speed == 'G01') ? (operations[i].feed ? ("F" + operations[i].feed) : "F" + defaultFeed) : "")) +  "\n";
            }
            if(operations[i].points[j].type == undefined){
              outputCode += speed 
              + " X" + Number((operations[i].points[j][1][1]).toFixed(5)) 
              + " Z" + Number((operations[i].points[j][1][0] -zero ).toFixed(5)) + " " + (( (speed == 'G01') ? (operations[i].feed ? ("F" + operations[i].feed) : "F" + defaultFeed) : "")) +  "\n";
            }else{
              let smallAngle = null
              speed = operations[i].points[j].arcData.isAnticlockwise ? "G03" : "G02";

              switch(speed){
                case "G02":
                  smallAngle = operations[i].points[j].arcData.startAngle - operations[i].points[j].arcData.endAngle > Math.PI ? 1 : -1;
                break
                case "G03":
                  smallAngle = operations[i].points[j].arcData.endAngle - operations[i].points[j].arcData.startAngle > Math.PI ? 1 : -1;
                break
              }

              if(speed == "G03" && smallAngle == -1){
                speed = "G02";
              }else if(speed == "G02" && smallAngle == -1){
                speed = "G03";
              }
              outputCode += speed 
              + " X" + Number((operations[i].points[j].arcData.T2.y).toFixed(5)) 
              + " Z" + Number((operations[i].points[j].arcData.T2.x - zero ).toFixed(5)) 
              + " R" + ( smallAngle * Number((operations[i].points[j].arcData.radius).toFixed(5)) ) + " " + (( (operations[i].feed ? ("F" + operations[i].feed) : "F" + defaultFeed) )) +  "\n";
              // + " I " + Number((operations[i].points[j].arcData.center.y - operations[i].points[j].arcData.T1.y ).toFixed(5)) 
              // + " J " + Number((operations[i].points[j].arcData.center.x - operations[i].points[j].arcData.T1.x - zero).toFixed(5)) + "\n";
            }
          }
          outputCode += "G40" + "\n";
          outputCode += "M05" + "\n";

      }
    }
    outputCode += "M30"
  }
  show($gcodePopup);
  $gcodeMessage.value = outputCode;
})

$projectInput.addEventListener("change", async function(event){
  let files = Array.from(event.target.files);
  let file = files[0]

  if (file) {
    document.getElementById("ACPULabel").textContent =  file.name;  
    show(document.getElementById("acceptCancelPU"));
      const reader = new FileReader();
      reader.onload = (e) => { loadedProject = JSON.parse(e.target.result); };
      reader.readAsText(file); // Read the file as text
  } else { console.log("No Project selected"); }
})

$cancelPUBtn.addEventListener("click", () =>{ hide(document.getElementById("acceptCancelPU")); })

$acceptPUBtn.addEventListener("click", () =>{
  introduceLoadedData($("#loadToolsCB").checked);
  hide(document.getElementById("acceptCancelPU"));
})

$canvas.addEventListener('mouseup', () => {
  isDragging = false;
  hide($indicator);

  if(selectedAproach!=null && (isSelecting == 'approach' || isSelecting == 'retract')) {
    isSelecting = null;
    $SetAproachBtn.classList.remove("selected-btn");
    $SetRetractBtn.classList.remove("selected-btn");
  }
  if(selectedLine && isSelecting == 'line') {
    isSelecting = null;
    $selectLineBtn.classList.remove("selected-btn");
  }
  if (isCreatingPoints) {
    $inputX.disabled = false;
    $inputY.disabled = false;
  }
  if (isDrawing) {
    $inputX.disabled = false;
    $inputY.disabled = false;
  }
});

function reDrawPaths(){
  drawPathsFn(currOpPaths);
  drawGridAndCL();
  drawOperation(currOpPoints, null,operations.length);
}

function clickHandler(event) {
  isDragging = true;
  show($indicator);
  startX = event.clientX;
  startY = event.clientY;
  if(!isCam){
    if (isDrawing) { //enters here when DRAW is chosen
      let [chosenX, chosenY] = [(event.offsetX - (displacement.x* ( renderScale))), (event.offsetY - (displacement.y* ( renderScale)))];
      if(!isCreatingPoints)//if not creating misc points enter here
      { 
          if (chosenY > $canvas.height / 2) chosenY = $canvas.height / 2;
          drawRect(null, chosenX, chosenY, 2, 2);
          points.push([canvasToThousX(chosenX),canvasToThousY(chosenY)]);
          calcMirror();
          reRender();
      }else{ //if creating misc points enters here
        miscPoints.push([canvasToThousX(chosenX),canvasToThousY(chosenY)]);
        reRender();
      }
    } else {
      if (!editing) { //enters here when SELECT is chosen
        let [chosenX, chosenY] = [event.offsetX * (1 / renderScale) - displacement.x, event.offsetY * (1 / renderScale) - displacement.y,];
        let closestPoint;
        let closestDist = 1000000000000;

        for (let i = 0; i < points.length; i += 1) {
          let [canvasX, canvasY] = [thousToCanvasX(points[i][0]), thousToCanvasY(points[i][1])];
          let dist = Math.sqrt(Math.abs(canvasX - chosenX) ** 2 + Math.abs(canvasY - chosenY) ** 2);
          if (dist < closestDist && dist < 20) {
            closestPoint = i;
            closestDist = dist;
            pointType = "part"
          }
        }
        if(closestPoint != 1000000000000 && miscPoints.length>0){
          for (let i = 0; i < miscPoints.length; i += 1) {
            let [canvasX, canvasY] = [thousToCanvasX(miscPoints[i][0]), thousToCanvasY(miscPoints[i][1])];
            let dist = Math.sqrt(Math.abs(canvasX - chosenX) ** 2 + Math.abs(canvasY - chosenY) ** 2);
            if (dist < closestDist && dist < 20) {
              closestPoint = i;
              closestDist = dist;
              pointType = "misc"
            }
          }
        }

        if (closestDist != 1000000000000) { 
          switch(isSelecting){
            case "constraintSelectPoint2":
              constraints[currEditingConstraint].item2 = closestPoint;
              currEditingConstraint = -1;
              updateConstraintsList()
              break
            default:
            $inputX.disabled = false;
            $inputY.disabled = false;
            $("#selectedX").textContent = pointType == "part" ? points[closestPoint][0] : miscPoints[closestPoint][0];

            $("#selectedY").textContent = pointType == "part" 
            ? (modeDR == "R" ? points[closestPoint][1] : points[closestPoint][1] * 2) 
            : miscPoints[closestPoint][1];

            if (selectedPoint != undefined) { ctx.putImageData(preSelectImage, 0, 0); }
            reRender();

            preSelectImage = ctx.getImageData(0, 0, $canvas.width, $canvas.height);
            if(pointType =="part"){
              drawRect("red", thousToCanvasX(points[closestPoint][0])-1 + displacement.x, thousToCanvasY(points[closestPoint][1])-1 + displacement.y , 3, 3)
            }else{
              drawRect("red", thousToCanvasX(miscPoints[closestPoint][0])-1 + displacement.x, thousToCanvasY(miscPoints[closestPoint][1]) -1 + displacement.y, 3, 3)
            }
            selectedPoint = closestPoint;
            show($deletePoint);
            if (pointType ==  "part" ) {
              show($constraintsSide);
              if((arcs.filter(arc => arc.arcData.index == selectedPoint)).length >0){
                $filletSize.value = arcs.find(arc => arc.arcData.index == selectedPoint).arcData.radius;
                show($removeFillet)
                hide($addFillet)
              }else{
                $filletSize.value = "";
                hide($removeFillet)
                show($addFillet)
              }
            }else{
              hide($constraintsSide);
            }
            updateConstraintsList();
            break
          }
        } else {
          hide($deletePoint);
          pointType = null;
          resetSelect();
          reRender();
        }
        isSelecting = null;
      }
    }
  }else{ 
    let closestPoint = null;   //enters here if CAM is enabled
    switch (isSelecting){
      case "line":
        currOpPoints= null;
        let pointinStroke = isPointInStroke(points,[event.offsetX - displacement.x,event.offsetY - displacement.y])
        if(pointinStroke != false || pointinStroke === 0){
          turretPos = tools[selectedTool].side == "front" ? "bottom" : "top"
          selectedLine = pointinStroke;
          show($selectedLine);
          $selectedLine.textContent = "Line " + selectedLine + " selected on " + turretPos + " side";
          drawLines("red",[points[selectedLine],points[selectedLine+1]],true);
          drawLines("red",[mirrorPoints[selectedLine],mirrorPoints[selectedLine+1]],true);
        }else{
          turretPos = undefined;
          show($selectedLine);
          $selectedLine.textContent = "no line selected";
        }
      break
      case "lineRough":
        currOpPoints= null;
        let pointinStroke2 = isPointInStroke(points,[event.offsetX - displacement.x,event.offsetY - displacement.y])
        if(pointinStroke2 != false || pointinStroke2 === 0){
          selectedLine = pointinStroke2;
          show($selectedLine);
          $roughLineBtn.textContent = "Line " + selectedLine + " selected" ;
          $roughLineBtn.style.backgroundColor = "#4CAF50";
          $roughLineBtn.classList.remove("selected-btn");
          drawLines("red",[points[selectedLine],points[selectedLine+1]],true);
          drawLines("red",[mirrorPoints[selectedLine],mirrorPoints[selectedLine+1]],true);
          isSelecting = null;
        }else{
          turretPos = undefined;
          show($selectedLine);
          $roughLineBtn.textContent = "no line selected";
        }
        
      break
      case "approach":
        if( miscPoints.length == 0){  
          resetAproachPoint(); 
          return
        }
        closestPoint = findClosestPoint(event.offsetX * (1 / renderScale) - displacement.x, event.offsetY * (1 / renderScale) - displacement.y, miscPoints);

        if(closestPoint != null){
          $SetAproachBtn.textContent  = "Selected", selectedAproach;
          selectedAproach = closestPoint;
          $SetAproachBtn.classList.remove("selected-btn");
          drawRect("red",thousToCanvasX(miscPoints[closestPoint][0])+ displacement.x, thousToCanvasY(miscPoints[closestPoint][1])+ displacement.y, 5,5);
          isSelecting = null;
        }
      break
      case "retract":
        if( miscPoints.length == 0){  
          resetAproachPoint(); 
          return
        }
        closestPoint = findClosestPoint(event.offsetX * (1 / renderScale) - displacement.x, event.offsetY * (1 / renderScale) - displacement.y, miscPoints);
        if(closestPoint != null){
          $SetRetractBtn.textContent  = "Selected", selectedRetract;
          selectedRetract = closestPoint;
          $SetRetractBtn.classList.remove("selected-btn");
          drawRect("red",thousToCanvasX(miscPoints[closestPoint][0])+ displacement.x, thousToCanvasY(miscPoints[closestPoint][1])+ displacement.y, 5,5);
          isSelecting = null;
        }
      break
      case "FFP":
        closestPoint = findClosestPoint((event.offsetX - (displacement.x* ( renderScale))), (event.offsetY - (displacement.y* ( renderScale))), points);
        FFP = closestPoint;
        if(closestPoint != null){
          $FFPLabel.textContent  = "Selected ", closestPoint;
          $finalFinishPoint.classList.remove("selected-btn");
          drawRect("red",thousToCanvasX(points[closestPoint][0])+ displacement.x, thousToCanvasY(points[closestPoint][1])+ displacement.y, 5,5);
          isSelecting = null;
        }
      break
      case "IFP":
        closestPoint = findClosestPoint((event.offsetX - (displacement.x* ( renderScale))), (event.offsetY - (displacement.y* ( renderScale))), points);
        IFP = closestPoint;
        if(closestPoint != null){
          $IFPLabel.textContent  = "Selected ", closestPoint;
          $initialFinishPoint.classList.remove("selected-btn");
          drawRect("red",thousToCanvasX(points[closestPoint][0])+ displacement.x, thousToCanvasY(points[closestPoint][1])+ displacement.y, 5,5);
          isSelecting = null;
          
        }
      break
    }
  }
}

function isPointInStroke(checkPoints,mousePos){
  for(let i = 0; i < checkPoints.length - 1; i++) { // SELECT LINE AND COLOR WITH RED
    ctx.beginPath();
    ctx.lineWidth = 15;                    // new segment
    ctx.moveTo(thousToCanvasX(checkPoints[i][0]), thousToCanvasY(checkPoints[i][1]));     // start is current point
    ctx.lineTo(thousToCanvasX(checkPoints[i+1][0]), thousToCanvasY(checkPoints[i+1][1]));
    if (ctx.isPointInStroke(mousePos[0], mousePos[1])) {
      ctx.lineWidth = 1;
      return i;
    }else{
      ctx.lineWidth = 1;
      clearSelected(true);
    }
  }
  return false;
}

function clearSelected(){
  selectedLine = undefined;
  reRender(true);
}

function reCalcOps(){
  while ($operations.firstChild) { $operations.removeChild($operations.firstChild); }

  operations.map((operation, index) => {
    var name = operation.type + " " +index;
    var parentDiv = document.createElement('div');
    parentDiv.setAttribute('class', 'row');
    parentDiv.setAttribute('class', 'operationItem');
    var buttonsDiv = document.createElement('div');
    buttonsDiv.setAttribute('class', 'operationButtons');

    var Label = document.createElement('label');
    var Node = document.createTextNode(name + " ");
    Label.style.fontWeight = "bold";
    Label.appendChild(Node);

    //adds status icon to operation
    var statusIcon = document.createElement('span');
    statusIcon.setAttribute('class', 'material-symbols-outlined');
    statusIcon.textContent = operations[index].status == "ok" ? "check" : "close";

    parentDiv.appendChild(statusIcon);
    parentDiv.appendChild(Label);
    var delOpBtn = document.createElement('button');
    var delOpIcon = document.createElement('span');
    delOpIcon.setAttribute('class', 'material-symbols-outlined');
    delOpIcon.textContent= "delete";

    delOpBtn.appendChild(delOpIcon);
    delOpBtn.addEventListener('click', ()=>{ removeOp(index); } )
 
    var viewOpBtn = document.createElement('button');
    var viewOpIcon = document.createElement('span');
    viewOpIcon.setAttribute('class', 'material-symbols-outlined');
    viewOpIcon.textContent= "visibility";

    viewOpBtn.appendChild(viewOpIcon);
    viewOpBtn.addEventListener('click', ()=>{
      if(operations[index].status != "ok" || operations[index]?.type == "gCode") return
      reRender(false);
      let oppaths = createAndMirrorPaths(operations[index].paths)
      if(index>0){
        drawOperation(operations[index].points,oppaths,index+1);
      }else{ drawOperation(operations[index].points,oppaths,index); }
      drawMiscPoints();
      drawPart();
     } 
    )

    var editOpBtn = document.createElement('button');
    editOpBtn.setAttribute('class', 'opButton');

    var editOpIcon = document.createElement('span');
    editOpIcon.setAttribute('class', 'material-symbols-outlined');
    editOpIcon.textContent= "edit";
    editOpBtn.appendChild(editOpIcon);

    editOpBtn.addEventListener('click', ()=>{ editOp(index); } )

    var goUpBtn = document.createElement('button');
    goUpBtn.setAttribute('class', 'opButton');
    goUpBtn.addEventListener('click', ()=>{ moveOpUp(index); } )

    var goUpIcon = document.createElement('span');
    goUpIcon.setAttribute('class', 'material-symbols-outlined');
    goUpIcon.textContent= "north";
    goUpBtn.appendChild(goUpIcon);


    var goDownBtn = document.createElement('button');
    goDownBtn.setAttribute('class', 'opButton');

    goDownBtn.addEventListener('click', ()=>{ moveOpDown(index); } )
    var goDownIcon = document.createElement('span');
    goDownIcon.setAttribute('class', 'material-symbols-outlined');
    goDownIcon.textContent= "south";
    goDownBtn.appendChild(goDownIcon);

    buttonsDiv.appendChild(viewOpBtn);
    buttonsDiv.appendChild(editOpBtn);
    buttonsDiv.appendChild(goUpBtn);
    buttonsDiv.appendChild(goDownBtn);
    buttonsDiv.appendChild(delOpBtn);

    parentDiv.appendChild(buttonsDiv);

    $operations.appendChild(parentDiv);
  });
}

function removeOp(index){ //remove operation from array at index
  operations.splice(index,1);
  reCalcOps();
  reRender();
}

function editOp(index){
  editingOp = index;
  show($addOperationPopup);
  reCalcOps();
  currOpPathPoints= operations[index].paths;

  camOperation = operations[index].type;
  switch(camOperation){
    case "rough":
      show([$entryParams,$roughOpParams,$feedDiv,$aproachDiv,$entryParams,$openSelectToolDropdown]);
      hide($cutStyleDiv);
      $initialLenRough.value = operations[index].initialLen
      $finalLenRough.value = operations[index].initialLen
      $finishDiameterRough.value = operations[index].finishDiam
      $dopRough.value = operations[index].dop
      $AproachStyleBtn.textContent = operations[index].aproachStyle
      $RetractStyleBtn.textContent = operations[index].retractStyle
      $SetAproachBtn.textContent = operations[index].selectedAproach != null ? "Selected" : "Select"
      $SetRetractBtn.textContent = operations[index].selectedRetract != null ? "Selected" : "Select"
      $initRadiusRough.value = operations[index].initRadius ?? "";
      $othLenRough.value = operations[index].othLen ?? "";
      selectedTool = operations[index].tool
      selectedAproach = operations[index].selectedAproach
      aproachStyle = operations[index].aproachStyle;
      selectedRetract = operations[index].selectedRetract;
      retractStyle = operations[index].retractStyle;
      selectedLine =  operations[index].selectedLine;
      $feed.value = operations[index].feed;
      if ( operations[index].entryLen){
        $entryLen.value = operations[index].entryLen
      }else{
        $entryLen.value = 0;
      }
      entryStyle = operations[index].entryStyle
      break
    case "profile":
      show([$entryParams,$feedDiv,$openSelectToolDropdown,$profileOpParams,$selectLineDiv,$aproachDiv,$cutStyleBtn,$selectLineBtn,$cutStyleDiv]);
      $entryLen.value = operations[index].entryLen ?? 0;
      $stockLeftProfile.value = operations[index].stockLeft
      $dopProfile.value = operations[index].dop
      $nopProfile.value = operations[index].nop
      $AproachStyleBtn.textContent = operations[index].aproachStyle
      $RetractStyleBtn.textContent = operations[index].retractStyle
      $SetAproachBtn.textContent = operations[index].selectedAproach != null ? "Selected" : "Select"
      $SetRetractBtn.textContent = operations[index].selectedRetract != null ? "Selected" : "Select"
      entryStyle = operations[index].entryStyle
      $feed.value = operations[index].feed;
      selectedLine =  operations[index].line
      selectedTool = operations[index].tool
      cutStyle = operations[index].cutStyle
      turretPos = operations[index].turretPos
      selectedAproach = operations[index].selectedAproach
      aproachStyle = operations[index].aproachStyle
      selectedRetract = operations[index].selectedRetract;
      retractStyle = operations[index].retractStyle;
      break
    case "face":
      break
    case "gCode":
      $gCodeBox.value = operations[index].gCode;
      show($gCodeBox);
      break

    case "groove":
      show([$feedDiv,$partingOpParams,$aproachDiv,$openSelectToolDropdown,$entryParams]);
      hide($cutStyleDiv);
      $entryLen.value = operations[index].entryLen
      $feed.value = operations[index].feed;
      entryStyle = operations[index].entryStyle
      $lengthParting.value = operations[index].length
      $diamterParting.value = operations[index].leftDiam
      $AproachStyleBtn.textContent = operations[index].aproachStyle
      $RetractStyleBtn.textContent = operations[index].retractStyle
      $SetAproachBtn.textContent = operations[index].selectedAproach != null ? "selected" : "Select"
      $SetRetractBtn.textContent = operations[index].selectedRetract != null ? "selected" : "Select"
      selectedTool = operations[index].tool
      turretPos = operations[index].turretPos
      selectedAproach = operations[index].selectedAproach
      aproachStyle = operations[index].aproachStyle
      selectedRetract = operations[index].selectedRetract;
      retractStyle = operations[index].retractStyle;
      $entryLen.value = operations[index].entryLen ?? 0;
      break

    case "finish":
      show([$entryParams,$aproachDiv,$openSelectToolDropdown,$publishOp,$profileFinishOpParams,$feedDiv]);
      $feed.value = operations[index].feed;
      entryStyle = operations[index].entryStyle
      selectedTool = operations[index].tool 
      selectedAproach = operations[index].selectedAproach
      aproachStyle = operations[index].aproachStyle    
      selectedRetract = operations[index].selectedRetract;
      retractStyle = operations[index].retractStyle;
      turretPos = operations[index].turretPos
      $entryLen.value = operations[index].entryLen ?? 0;
      $AproachStyleBtn.textContent = operations[index].aproachStyle
      $RetractStyleBtn.textContent = operations[index].retractStyle
      $SetAproachBtn.textContent = operations[index].selectedAproach != null ? "selected" : "Select"
      $SetRetractBtn.textContent = operations[index].selectedRetract != null ? "selected" : "Select"
      $FFPLabel.textContent = "Selected" + operations[index].FFP;
      $IFPLabel.textContent = "Selected" + operations[index].IFP;
      IFP = operations[index].IFP;
      FFP = operations[index].FFP;
      break
  }

  if(operations[editingOp].status  == "deletedTool") {
    $openSelectToolDropdown.textContent = "No tool assigned";
    isCurrOpError = true;
  }else{
    if(operations[editingOp].type == "gCode") return
      if(operations[editingOp].status  != "recalc") $openSelectToolDropdown.textContent = tools[operations[index].tool].type + operations[index].tool;
      CalcOperations();
      if(operations[editingOp].status == "ok")reDrawPaths();
  }
  drawMiscPoints();
}
function reRender(drawops = false) {//add parameter to draw curr simCutPaths
  clearCanvas();
  if(stockPoints.length){ //draw stock
    ctx.fillStyle = '#16a34a';
    ctx.fill(stockPath)
  }
  // if(drawops) drawPathsFn(currOpPaths, "blue");
  if(isSelecting == 'line' || isSelecting == 'approach' || isSelecting == 'retract'){
    if(operations.length > 0){
      drawOperation(currOpPoints, null, operations.length ?? null)}
    else { drawOperation(currOpPoints, null, null)}
  }

  if(currOpPathPoints && !isSimulating){
    currOpPaths = createAndMirrorPaths(currOpPathPoints)
    reDrawPaths();
  }
  // draw centerline
  drawPart()
  if(isSimulating && simcutPoints.length) {
    simCutPaths = createAndMirrorPaths(simcutPoints);
    drawPathsFn(simCutPaths); 
    drawOperation(currOpPoints, false, operations.length ?? null)
  }

  if(zero){  // draw work offset reference
    drawLines(null,[[thousToCanvasX(zero)+ 30 , thousToCanvasY(0)],[thousToCanvasX(zero), thousToCanvasY(0)],[thousToCanvasX(zero) , thousToCanvasY(0) - 30]],false, 1)
    drawRect("maroon", thousToCanvasX(zero)-2 + displacement.x, thousToCanvasY(0)-2 + displacement.y, 4, 4)
    drawRect("green", thousToCanvasX(zero)+ 30 +displacement.x , thousToCanvasY(0)-2 + displacement.y, 4, 4)
    drawRect("blue", thousToCanvasX(zero)-2 +displacement.x, thousToCanvasY(0)-2 - 30 + displacement.y, 4, 4)
  }
  drawGridAndCL();
  if(currOpPoints && drawops && operations.length>0){
    drawOperation(currOpPoints, null, operations.length)
  }
  if(showingPreview){
    drawOperation(null, null, showingPreview)
  }
  drawPart()
  drawGridAndCL();
  if(isSimulating){
    drawOperation(currOpPoints, false, operations.length ?? null)
  }
  drawMiscPoints()
  /// draw simCutPaths
  hide($deletePoint);

}

function drawMiscPoints(){
  let pointWidth = renderScale < 1 ? 2 : 3;
  if(miscPoints.length >0){
    for(let i =0; i<miscPoints.length; i++){ drawRect("blue", thousToCanvasX(miscPoints[i][0])-1 + displacement.x , thousToCanvasY(miscPoints[i][1])-1 + displacement.y, pointWidth, pointWidth) }
  }
}

function mouseMove(event) {
  if(isDragging && isSelecting != "line" && isSelecting != "approach") {
    displacement.x += (event.clientX - startX)/151;
    displacement.y += (event.clientY - startY)/151;
      updateStockPath();
      reRender();
  }
    $("#cursorX").textContent = "Z= " + Number(canvasToThousX(event.offsetX - displacement.x * renderScale)).toFixed(3) + " " // $("#cursorX").textContent = "X= " + canvasToThousX(event.offsetX) + " / " + event.offsetX + "---------";
    $("#cursorY").textContent = "X= " + (+canvasToThousY(event.offsetY - displacement.y * renderScale) ).toFixed(3) ; // $("#cursorY").textContent = "Y= " + canvasToThousY(event.offsetY) + " / " + event.offsetY;
  console.log((Number(canvasToThousY(displacement.y * renderScale)).toFixed(3) - 1))
  console.log(Number(canvasToThousY(event.offsetY) ))
    // if(true) { // this was for face operation, TODO: re introduce it
  //   if(camOperation && camOperation =="face") {
  //   reRender();
  //   let initY = event.offsetY < ( $canvas.height/2 ) ? $canvas.height/2 : event.offsetY;
  //   drawLines("black",[[$canvas.width *(1/renderScale),( $canvas.height- initY) *(1/renderScale)],[event.offsetX*(1/renderScale) ,($canvas.height- initY)*(1/renderScale)],[event.offsetX*(1/renderScale),0]])
  //   drawLines("black",[[$canvas.width *(1/renderScale),initY *(1/renderScale)],[event.offsetX*(1/renderScale) ,initY*(1/renderScale)],[event.offsetX*(1/renderScale),$canvas.height*(1/renderScale)]])
  // }
}

function resetSelect() {
  $inputX.disabled = true;
  $inputY.disabled = true;
  selectedPoint = undefined;
  $("#selectedX").textContent = null;
  $("#selectedY").textContent = null;
  hide($constraintsSide);
  constraints = constraints.filter(constraint =>  constraint.item1 != null  && constraint.item2 != null || constraint.type == "fixed");
}

function clearCanvas() { ctx.clearRect(0, 0, $canvas.width * (1 / renderScale), $canvas.height * (1 / renderScale)); }

function clearToolCanvas() { ctx2.clearRect(0, 0, $toolPreviewCanvas.width, $toolPreviewCanvas.height); }

function scaleDown() {
  isDrawing = false;
  $drawBtn.classList.remove("sidebar-selected");
  $addPointsBtn.classList.remove("sidebar-selected");
  if (renderScale > 0.125) {
    ctx.scale(0.5, 0.5);
    renderScale = renderScale * 0.5;
    if(stockPoints.length) updateStockPath()
    calcMirror();
    reRender();
    if(currOpPaths.length >0) reDrawPaths();
  }
}

function scaleUp() {
  isDrawing = false;
  $drawBtn.classList.remove("sidebar-selected");
  $addPointsBtn.classList.remove("sidebar-selected");
  if (renderScale < 8) {
    ctx.scale(2, 2);
    renderScale = renderScale * 2;
    if(stockPoints.length) updateStockPath()
    calcMirror();
    reRender();
    if(currOpPaths.length >0) reDrawPaths();
  }
}

function calcMirror() { //draws mirror lines on bottom side of centerline
  mirrorPoints = structuredClone(points);
  for (let i = 0; i < points.length; i++) {
    let canvasY = points[i][1];
    mirrorPoints[i][0] = points[i][0];
    mirrorPoints[i][1] =  - canvasY;
  }
}

function setStock(diameter, length){ 
  stockPoints = [[0,diameter/2],[length, diameter/2],[length,-diameter/2],[0,-diameter/2]];
  // stockPointsCanvas = [ [thousToCanvasX(0),thousToCanvasY(diameter/2)],[thousToCanvasX(length), thousToCanvasY(diameter/2)],[thousToCanvasX(length),thousToCanvasY(-diameter/2)],[thousToCanvasX(0),thousToCanvasY(-diameter/2)]]
  updateStockPath();
}

function updateStockPath(){
  if (!stockPoints.length) return 
  stockPointsCanvas = [ 
  [thousToCanvasX(stockPoints[0][0])+ displacement.x, thousToCanvasY(stockPoints[0][1])+ displacement.y],
  [thousToCanvasX(stockPoints[1][0])+ displacement.x,thousToCanvasY(stockPoints[1][1])+ displacement.y],
  [thousToCanvasX(stockPoints[2][0])+ displacement.x,thousToCanvasY(stockPoints[2][1])+ displacement.y],
  [thousToCanvasX(stockPoints[3][0])+ displacement.x,thousToCanvasY(stockPoints[3][1])+ displacement.y]]
  stockPath = new Path2D();
  stockPath.moveTo(stockPointsCanvas[0][0],stockPointsCanvas[0][1])
  for(let i =1;i<stockPoints.length; i++){stockPath.lineTo(stockPointsCanvas[i][0],stockPointsCanvas[i][1]);}
  stockPath.closePath();
}

function thousToCanvasX(thousX) { return Math.ceil( +((thousX * 250) / (1 / renderScale) / renderScale));}

function thousToCanvasY(thousY) { return +((-(thousY / (1 / renderScale) - $canvas.height / 500) * 250) / renderScale).toFixed(0);}

function canvasToThousX(canvasX) { return ((canvasX / 250) * (1 / renderScale)).toFixed(3); }

function canvasToThousY(canvasY) { return (($canvas.height / 500 - canvasY / 250) * (1 / renderScale)).toFixed(3); }

function drawRect(fill, initX, initY, width, height, context){// draws any filled rectangle
  if(fill) ctx.fillStyle = fill;
  if(context)  {
    if(fill) context.fillStyle = fill;
    context.fillRect( initX, initY, width, height );}
  else{
    ctx.fillRect( initX, initY, width, height );
  }
}

function drawLines(color,points, isThous, strokeWidth = 1){ //draws any line
  ctx.lineWidth = strokeWidth;
  if (color) { ctx.strokeStyle = color;
  }else{ ctx.strokeStyle = "black"; }
  ctx.beginPath();
  if(!isThous){
    ctx.moveTo(points[0][0]+ displacement.x, points[0][1]+ displacement.y)
    for(let i=0; i<points.length;i++){ ctx.lineTo(points[i][0]+ displacement.x,points[i][1]+ displacement.y); }
  }else{
    ctx.moveTo(thousToCanvasX(points[0][0])+ displacement.x, thousToCanvasY(points[0][1])+ displacement.y);
    for (let i = 0; i < points.length; i += 1) { ctx.lineTo(thousToCanvasX(points[i][0])+ displacement.x, thousToCanvasY(points[i][1])+ displacement.y); }
  }
  ctx.stroke();
}

function resetOpParams(){
  hide([$feedDiv,$selectedLine,$selectLineBtn,$entryParams,$profileFinishOpParams]);

  $AproachStyleBtn.textContent = "Style"
  $RetractStyleBtn.textContent = "Style"
  $SetAproachBtn.classList.remove("selected-btn");
  $selectLineBtn.classList.remove("selected-btn");
  $SetAproachBtn.textContent = "Point";
  $SetRetractBtn.textContent = "Point";
  $cutStyleBtn.textContent = "cut style"
  $entryBtn.textContent = "Style"
  $openOperationsDropdown.innerHTML = "<b>Set Op Type</b>"
  $entryLen.value = null;
  $initRadiusRough.value = null;
  entryStyle = null;
  currOpPathPoints = null;
  isCurrOpError = false;
  cutStyle = null;
  turretPos = null;
  showingPreview = null;
  currOpPaths = [];
  currOpPoints = [];
  camOperation = null;
  isSimulating = false;
  isPaused = false;
  isSelecting = null;
  IFP = null;
  FFP = null;
  
  $IFPLabel.textcontent = "None Selected";
  $FFPLabel.textcontent = "None Selected";
  $openSelectToolDropdown.textContent = "Select Tool";
  currNewOpParams = {
    type: "",
    angle: 0,
    width: 0,
    side: ""
  }
  selectedAproach = null;
  selectedRetract = null;
  retractStyle = null;
  aproachStyle = null;
  $gCodeBox.value = "";
  
  hide($openSelectToolDropdown);
  hide($operationsDropDown);
  hide($profileOpParams);
  hide($roughOpParams);
  hide($partingOpParams);
  hide($gCodeBox);
  hide($aproachDiv);
  hide($cutStyleBtn);
  hide($cutStyleDiv);
  $stockLeftProfile.value = null;
  $nopProfile.value = null;
  $dopProfile.value = null;

  $initialLenRough.value = null;
  $finalLenRough.value = null;
  $finishDiameterRough.value = null;
  $dopRough.value = null;
  $selectedOp.textContent = "No operation selected"
}

function generateProfile(line, stock, dop, passes, side ){
  if (!cutStyle) return
  let machinePoints = [];
  let controlledmoves = [];
  let exportPoints = [];
  let drawPoints = side =="top" ? points : mirrorPoints;
  let dir = side =="top" ? 1 : -1;

  // let machinePoints = stock == 0 ? [drawPoints[line],drawPoints[lines+1]] : []
  let processPoints = [];

  let x1 = +drawPoints[line][0];      //definition of initial line
  let x2 = +drawPoints[line+1][0];
  let y1 = +drawPoints[line][1];
  let y2 = +drawPoints[line+1][1];

  // TODO: Make compensations smarter depending on tool type and cut style
  if( y1 == y2 && tools[selectedTool].type == "groove"){  x2 = x2 - tools[selectedTool].width }

  if( x2 > x1 && y2 != y1 && tools[selectedTool].type == "groove"){ 
    x2 = x2 - tools[selectedTool].width
    x1 = x1 - tools[selectedTool].width
  }
  if( y1 == y2 && tools[selectedTool].type == "circle"){ x2 = x2 - 2 * tools[selectedTool].width }

  if( x2 > x1 && y2 != y1 && tools[selectedTool].type == "circle"){ 
    x2 = x2 - tools[selectedTool].width
    x1 = x1 - tools[selectedTool].width
  }
  var offsetPixels = -stock;
  let L = Math.sqrt((x1-x2)*(x1-x2)+(y1-y2)*(y1-y2)) //length of line

  var x1p = x1 + offsetPixels * (y2-y1) / L * dir//defining second line
  var x2p = x2 + offsetPixels * (y2-y1) / L * dir
  var y1p = y1 + offsetPixels * (x1-x2) / L * dir
  var y2p = y2 + offsetPixels * (x1-x2) / L * dir

  let reverse = 0;
    switch(cutStyle){
      case "zigzaginv":
      case "back":
      case "backcube":
        reverse = 1;
      break
    }
  if(reverse ==1){
    processPoints.push([x1p,y1p],[x2p,y2p]);
    machinePoints.push([[x1p,y1p],[x2p,y2p],"cut"]);
  }else{
    processPoints.push([x2p,y2p],[x1p,y1p]);
    machinePoints.push([[x2p,y2p],[x1p,y1p],"cut"]);
  }

  if(passes >= 1){
    let big;
    switch(cutStyle){
      case "zigzag":
      case "zigzaginv":
        for(let i = 0; i<passes; i++){
          var newx1p = +processPoints[processPoints.length-2][0] + dop * (y2-y1) / L * -dir
          var newx2p = +processPoints[processPoints.length-1][0] + dop * (y2-y1) / L * -dir
          var newy1p = +processPoints[processPoints.length-2][1] + dop * (x1-x2) / L * -dir
          var newy2p = +processPoints[processPoints.length-1][1] + dop * (x1-x2) / L * -dir
          processPoints.push([newx1p,newy1p],[newx2p,newy2p]);
          if(i%2 == 1){
            machinePoints.push([[newx1p,newy1p],[newx2p,newy2p],"cut"]);
          }else{
            machinePoints.push([[newx2p,newy2p],[newx1p,newy1p],"cut"]);
          }
          controlledmoves.push([[machinePoints[machinePoints.length-2][1][0],machinePoints[machinePoints.length-2][1][1]],[machinePoints[machinePoints.length-1][0][0],machinePoints[machinePoints.length-1][0][1]],"ctrlmove"])
        }
        big = machinePoints.length>controlledmoves.length ? machinePoints.length : controlledmoves.length
        for(let i = 0 ; i<big;i++){
          if(machinePoints[i]) exportPoints.push(machinePoints[i])
          if(controlledmoves[i]) exportPoints.push(controlledmoves[i])
        }
        exportPoints = exportPoints.reverse();
        for(let i=0; i<exportPoints.length; i++){
          let y = exportPoints[i][1];
          exportPoints[i][1] = exportPoints[i][0];
          exportPoints[i][0] = y;
        }
      break
      case "front":
      case "back":
        for(let i = 0; i<passes; i++){
          var newx1p = +processPoints[processPoints.length-2][0] + dop * (y2-y1) / L * -dir
          var newx2p = +processPoints[processPoints.length-1][0] + dop * (y2-y1) / L * -dir
          var newy1p = +processPoints[processPoints.length-2][1] + dop * (x1-x2) / L * -dir
          var newy2p = +processPoints[processPoints.length-1][1] + dop * (x1-x2) / L * -dir

          processPoints.push([newx1p,newy1p],[newx2p,newy2p]);
          machinePoints.push([[newx1p,newy1p],[newx2p,newy2p],"cut"]);
          controlledmoves.push([[machinePoints[machinePoints.length-2][1][0],machinePoints[machinePoints.length-2][1][1]],[machinePoints[machinePoints.length-1][0][0],machinePoints[machinePoints.length-1][0][1]],"ctrlmove"])
        }
        big = machinePoints.length>controlledmoves.length ? machinePoints.length : controlledmoves.length
        for(let i = 0 ; i<big;i++){
          if(machinePoints[i]) exportPoints.push(machinePoints[i])
          if(controlledmoves[i]) exportPoints.push(controlledmoves[i])
        }
        exportPoints = exportPoints.reverse();
        for(let i=0; i<exportPoints.length; i++){
          let y = exportPoints[i][1];
          exportPoints[i][1] = exportPoints[i][0];
          exportPoints[i][0] = y;
        }
      break
      case "frontcube":
      case "backcube":
        for(let i = 0; i<passes; i++){
          var newx1p = +processPoints[processPoints.length-2][0] + dop * (y2-y1) / L * -dir
          var newx2p = +processPoints[processPoints.length-1][0] + dop * (y2-y1) / L * -dir
          var newy1p = +processPoints[processPoints.length-2][1] + dop * (x1-x2) / L * -dir
          var newy2p = +processPoints[processPoints.length-1][1] + dop * (x1-x2) / L * -dir

          processPoints.push([newx1p,newy1p],[newx2p,newy2p]);
          machinePoints.push([[newx1p,newy1p],[newx2p,newy2p],"cut"]);
          controlledmoves.push([[machinePoints[machinePoints.length-2][1][0],machinePoints[machinePoints.length-2][1][1]],[newx2p,newy2p],"ctrlmove"])
          controlledmoves.push([[newx2p,newy2p],[newx1p,newy1p],"ctrlmove"])
        }
        exportPoints.push(machinePoints.shift())

        while (machinePoints.length-1){
          exportPoints.push(controlledmoves.shift())
          exportPoints.push(controlledmoves.shift())
          exportPoints.push(machinePoints.shift())
        }
        exportPoints = exportPoints.reverse();
        for(let i=0; i<exportPoints.length; i++){
          let y = exportPoints[i][1];
          exportPoints[i][1] = exportPoints[i][0];
          exportPoints[i][0] = y;
        }
        break
        
      case "ELSE": //TODO change to actual cut style
        for(let i = 0; i<passes; i++){
          var newx1p = +processPoints[processPoints.length-2][0] + dop * (y2-y1) / L * -dir
          var newx2p = +processPoints[processPoints.length-1][0] + dop * (y2-y1) / L * -dir
          var newy1p = +processPoints[processPoints.length-2][1] + dop * (x1-x2) / L * -dir
          var newy2p = +processPoints[processPoints.length-1][1] + dop * (x1-x2) / L * -dir
          // drawLines("blue",[[thousToCanvasX(newx1p),thousToCanvasY(newy1p)],[thousToCanvasX(newx2p),thousToCanvasY(newy2p)]], false);
          processPoints.push([newx1p,newy1p],[newx2p,newy2p]);
          machinePoints.push([[newx1p,newy1p],[newx2p,newy2p]]);

        }
        break
    }
  }else{
    processPoints.push("cut");
    exportPoints.push(processPoints);
  }
  return exportPoints
}

function drawOperation(opPoints, renderPaths, index){
  if(index != null && operations.length){
    if((index ==0 || index==1) && editingOp == null){
      if(operations[0].paths){
        var pathsToDraw = createAndMirrorPaths(operations[0].paths);
        drawPathsFn(pathsToDraw);
      }
    }else{
      for(let i=0; i<index;i++){
        if(editingOp != null && i == index-1){ break}
        if(operations[i].paths){
          var pathsToDraw = createAndMirrorPaths(operations[i].paths);
          drawPathsFn(pathsToDraw);
        }
      }
    }
  }

  if(renderPaths) drawPathsFn(renderPaths)

  if(opPoints){
    for(let i =0; i<opPoints.length ; i++){
      let color;
      switch(opPoints[i][2]){
        case "cut":
          color = "blue"
        break
        case "ctrlmove":
          color = "yellow"
        break
        case "aproach":
          color = "red"
        break
      }
      if(opPoints[i].type !== "arc"){ drawLines(color,[[thousToCanvasX(opPoints[i][0][0]),thousToCanvasY(opPoints[i][0][1])],[thousToCanvasX(opPoints[i][1][0]),thousToCanvasY(opPoints[i][1][1])]], false); }
    }
  }
  drawGridAndCL();
}

function simulateOp(opPoints){
  simcutPoints = [];
  simCutPaths = [];
  indexlines = 0;
  simulateLine(opPoints, opPoints[indexlines]);
}

function simulateLine(opPoints,line){
  if(line && isSimulating){
      // Handle arc objects
      if(line.type === "arc"){
        const arcData = line.arcData;
        let angle = arcData.startAngle;
        const endAngle = arcData.endAngle;
        let multiplicator = 0.01;

        function simulateArc() {
          if(isSimulating){
            if(!isPaused){//  angle increments towards end angle
              const angleStep = multiplicator * (arcData.isAnticlockwise ? 1 : -1);
              angle += angleStep;
              // check if end was reached
              const reachedEnd = arcData.isAnticlockwise ?  angle >= endAngle :  angle <= endAngle;
              
              if(!reachedEnd){// Calculate current position on arc
                const currX = arcData.center.x + arcData.radius * Math.cos(angle);
                const currY = arcData.center.y + arcData.radius * Math.sin(angle);
                
                reRender(true);
                drawRect("cyan", thousToCanvasX(currX)+ displacement.x, thousToCanvasY(currY) + displacement.y, 4, 4);
                renderTool(thousToCanvasX(currX)+ displacement.x, thousToCanvasY(currY)+displacement.y,selectedTool, false);
                addRendertoList(currX, currY,selectedTool);
              }
            }
            setTimeout(function() {
              multiplicator = 0.01 * ( simSpeed/25);
              const reachedEnd = arcData.isAnticlockwise ?  angle >= endAngle :  angle <= endAngle;
              
              if(!reachedEnd) {
                simulateArc();
              }else{
                indexlines++;
                simulateLine(opPoints,opPoints[indexlines]);
              }
            }, 20);
          }
        }
        simulateArc();
        return;
      }
      
      let i = 0;
      let slope = (+line[1][1] - +line[0][1]) / (+line[1][0] -+line[0][0])
      let xDir = (+line[1][0] - +line[0][0]) > 0 ? 1: -1;
      var currPos;
      var finishPos;
      var multiplicator;
      var dir;

      switch(slope){
        case -Infinity:
        case +Infinity:
          currPos = line[0][1]; //
          finishPos = line[1][1] //
          dir = (finishPos - currPos)>0 ? 1 : -1; //
          multiplicator = .010;

          function f1() {
            if(isSimulating){
              if(!isPaused){
                currPos += (multiplicator) * dir;
              }
            setTimeout(function() {
              multiplicator = .010 * ( simSpeed/25)
              if((dir === -1 && currPos >= finishPos) || (dir === 1 && currPos <= finishPos)) {
                  reRender(true);
                  drawRect("cyan", thousToCanvasX(line[1][0])+ displacement.x, thousToCanvasY(currPos) + displacement.y, 4, 4); //amedias
                  renderTool(thousToCanvasX(line[1][0])+ displacement.x, thousToCanvasY(currPos)+displacement.y,selectedTool, false); //amdedias
                  addRendertoList(line[1][0], currPos,selectedTool); //amedias
                  f1();
                }else{
                  indexlines++;
                  simulateLine(opPoints,opPoints[indexlines]);
                }
            }, 20 );
          }}
          f1();
        break

        default:
          var b = line[0][1] - (slope * line[0][0] );
          dir = (line[1][0] - line[0][0])>0 ? 1 : -1;
          currPos = line[0][0];
          finishPos = line[1][0];
          multiplicator = .010;
          function f() {
            if(isSimulating){
              if(!isPaused){
                currPos += (multiplicator) * dir;
              }
              setTimeout(function() {
                multiplicator = .010 * ( simSpeed/25)
                if((xDir === -1 && currPos >= finishPos) || (xDir === 1 && currPos <= finishPos)) {
                    reRender(true);
                    drawRect("cyan", thousToCanvasX(currPos)+ displacement.x, thousToCanvasY(slope * currPos + b)+ displacement.y , 4, 4);
                    renderTool(thousToCanvasX(currPos)+ displacement.x, thousToCanvasY(slope * currPos + b)+ displacement.y,selectedTool,false);
                    addRendertoList(currPos, slope * currPos + b,selectedTool);
                    f();
                  }else{
                    indexlines++;
                    simulateLine(opPoints,opPoints[indexlines]);
                  }
              }, 20);
          }}
          f();
      }
  }else{
    isSimulating = false;
  }
}

function endX(startY, slope){
  let workingPoints = tools[selectedTool].side == "back" ? points : mirrorPoints;
  return ((startY - workingPoints[selectedLine][1] + slope * workingPoints[selectedLine][0]) / slope) + .01;
}

function generateRough(start, end, diameter, dop){
  let machinePoints = [];
  let processPoints = [];
  let turretSide = tools[selectedTool].side == "front" ? 1 : -1;
  let corner = +$othLenRough.value ? +$othLenRough.value : +stockPoints[1][0];
  let initRadiusRough = +$initRadiusRough.value ? +$initRadiusRough.value : +stockPoints[0][1];

  let lines = -1;
  if(selectedLine){
    let workingPoints = turretSide == 1 ?  mirrorPoints : points;
    let slope = (workingPoints[selectedLine+1][1] - workingPoints[selectedLine][1]) / (workingPoints[selectedLine+1][0] -workingPoints[selectedLine][0])
    let startY =  turretSide == -1 ?  (Math.max(workingPoints[selectedLine][1], workingPoints[selectedLine+1][1])) : (Math.min(workingPoints[selectedLine][1], workingPoints[selectedLine+1][1]))
    let endY =  turretSide == -1 ?  (Math.min(workingPoints[selectedLine][1], workingPoints[selectedLine+1][1])) : (Math.max(workingPoints[selectedLine][1], workingPoints[selectedLine+1][1]))
    let startX = +$othLenRough.value ? +$othLenRough.value : stockPoints[1][0];
    lines = Math.abs(Math.ceil(( startY - endY) / +dop));

    processPoints.push([[+startX,+startY],[+endX(startY, slope),+startY],"cut"])
    for(let i=1; i<=lines; i++){ processPoints.push([ [+startX,+startY + (i * turretSide* +dop)] , [endX(+startY + (i * turretSide * +dop), slope),+startY + (i * turretSide* +dop)] ,"cut"]); }
  }else{
    if (start>stockPoints[1][0] || !start || !diameter || !dop ) return
    if(+diameter/2 < initRadiusRough ){
      lines = Math.ceil((+initRadiusRough - (diameter)) / +dop);
      processPoints.push([[+corner, -turretSide* +diameter],[+start, -turretSide* +diameter],"cut"])
      for(let i=1; i<lines; i++){ processPoints.push([ [+corner,-turretSide* +diameter + -turretSide*(i * +dop)] , [+start, -turretSide* +diameter + -turretSide*(i *+ dop)] ,"cut"]);  }
      processPoints = processPoints.reverse();
    }
  }
  for(let i=0; i<processPoints.length; i++){
    if(i != 0){
      machinePoints.push([[+processPoints[i-1][1][0],+processPoints[i-1][1][1]], [+processPoints[i-1][1][0] ,+processPoints[i-1][1][1]+ -turretSide*.1], "ctrlmove"])
      machinePoints.push([[+processPoints[i-1][1][0] ,+processPoints[i-1][1][1]+ -turretSide*.1], [+corner + -turretSide*.003 ,+processPoints[i-1][1][1]+ -turretSide*.1], "ctrlmove"])
      machinePoints.push([[+corner+ -turretSide*.003 ,+processPoints[i-1][1][1]+ -turretSide*.1], [+processPoints[i][0][0]+ -turretSide*.003 ,+processPoints[i][0][1]], "ctrlmove"])
    }
    machinePoints.push(processPoints[i]);
  }
  return machinePoints
}
function generateFinish(){
  let machinePoints = [];
  let inverse = IFP > FFP ? true : false;
  let workPoints;
  let turretSide = tools[selectedTool].side == "front" ? -1 : 1;
  if(tools[selectedTool].side == "front"){ workPoints = mirrorPoints; }else{ workPoints = points; }
  if(inverse){ // from front to back
    for(let i=IFP; i > FFP; i-- ){ 
      let WorkingArc = arcs.filter(arc=> arc.arcData.index == i - 1 && arc.arcData.index != FFP);
      if(WorkingArc.length){
        machinePoints.push( [[+workPoints[i][0],+workPoints[i][1] ],[WorkingArc[0].arcData.T2.x, turretSide * WorkingArc[0].arcData.T2.y], "cut"] )
        
        let arcDataToUse = WorkingArc[0].arcData;
        if(turretSide === -1){
          arcDataToUse = {
            ...WorkingArc[0].arcData,
            center: { x: WorkingArc[0].arcData.center.x, y: -WorkingArc[0].arcData.center.y },
            startAngle: -WorkingArc[0].arcData.endAngle,
            endAngle: -WorkingArc[0].arcData.startAngle,
            T1: { x: WorkingArc[0].arcData.T2.x, y: -WorkingArc[0].arcData.T2.y },
            T2: { x: WorkingArc[0].arcData.T1.x, y: -WorkingArc[0].arcData.T1.y },
            isAnticlockwise: WorkingArc[0].arcData.isAnticlockwise
          };
        }else{
          arcDataToUse = {
            ...WorkingArc[0].arcData,
            startAngle: WorkingArc[0].arcData.endAngle,
            endAngle: WorkingArc[0].arcData.startAngle,
            isAnticlockwise: !WorkingArc[0].arcData.isAnticlockwise
          };
        }
        machinePoints.push({
          type: "arc",
          arcData: arcDataToUse
        });
      }else{
        let WorkingArc2 = arcs.filter(arc=> arc.arcData.index == i && arc.arcData.index != FFP);
        if(WorkingArc2.length){
          machinePoints.push( [[WorkingArc2[0].arcData.T1.x, turretSide * WorkingArc2[0].arcData.T1.y],[+workPoints[i-1][0], +workPoints[i-1][1] ], "cut"])
        }else{
          machinePoints.push( [[+workPoints[i][0], +workPoints[i][1] ],[+workPoints[i-1][0], +workPoints[i-1][1] ], "cut"])
        }
      }
    }
  }  
  else{ // from back to front 
    for(let i=IFP; i < FFP; i++ ){ 
      let WorkingArc = arcs.filter(arc=> arc.arcData.index == i + 1 && arc.arcData.index != FFP)
      if(WorkingArc.length){
        machinePoints.push( [[+workPoints[i][0],+workPoints[i][1] ],[WorkingArc[0].arcData.T1.x, turretSide * WorkingArc[0].arcData.T1.y], "cut"] )
        
        let arcDataToUse = WorkingArc[0].arcData;
        if(turretSide === -1){
          // Mirror arc for front side
          arcDataToUse = {
            ...WorkingArc[0].arcData,
            center: { x: WorkingArc[0].arcData.center.x, y: -WorkingArc[0].arcData.center.y },
            T1: { x: WorkingArc[0].arcData.T1.x, y: -WorkingArc[0].arcData.T1.y },
            T2: { x: WorkingArc[0].arcData.T2.x, y: -WorkingArc[0].arcData.T2.y },
            startAngle: -WorkingArc[0].arcData.startAngle,
            endAngle: -WorkingArc[0].arcData.endAngle,
            isAnticlockwise: !WorkingArc[0].arcData.isAnticlockwise
          };
        }
        machinePoints.push({
          type: "arc",
          arcData: arcDataToUse
        });
      }else{
        let WorkingArc2 = arcs.filter(arc=> arc.arcData.index == i && arc.arcData.index != FFP);
        if(WorkingArc2.length){
          machinePoints.push( [[WorkingArc2[0].arcData.T2.x, turretSide * WorkingArc2[0].arcData.T2.y],[+workPoints[i+1][0], +workPoints[i+1][1] ], "cut"])
        }else{ machinePoints.push( [[+workPoints[i][0],+workPoints[i][1] ],[+workPoints[i+1][0], +workPoints[i+1][1] ], "cut"] ) }
      }
    }
  }
  return machinePoints
}

function generateParting(length, diam){
  let toolcomp = 0;
  switch(tools[selectedTool].type){
    case "groove":
    case "circle":
      toolcomp = tools[selectedTool].width
    break
  }
  let cutZpos =  +length - toolcomp
  let machinePoints = [];
  if($peckDistance.value){
    let times = ((stockPoints[0][1]-diam)/$peckDistance.value)

    switch(tools[selectedTool].side){
      case "back":
        for(let i=0; i<times; i++){
          let dropDistance = stockPoints[0][1] - ((i+1) * +$peckDistance.value)
          if (dropDistance < diam ) dropDistance = +diam;
          machinePoints.push( [[cutZpos,stockPoints[0][1] ],[cutZpos, dropDistance ], "cut"] )
          machinePoints.push( [[cutZpos, dropDistance],[cutZpos,stockPoints[0][1] ], "cut"] )
        }
      break
      case "front":
        for(let i=0; i<times; i++){
          let dropDistance = stockPoints[2][1] + ((i+1) * +$peckDistance.value)
          if (dropDistance > diam ) dropDistance = -diam;
          machinePoints.push( [[cutZpos ,stockPoints[2][1]],[cutZpos, dropDistance ], "cut"] )
          machinePoints.push( [[cutZpos, dropDistance],[cutZpos ,stockPoints[2][1]] , "cut"] )
        }
      break
    }

  }else{
    switch(tools[selectedTool].side){
      case "back":
        machinePoints.push( [[cutZpos ,stockPoints[0][1]],[cutZpos,+diam], "cut"] )
        machinePoints.push( [[cutZpos,+diam],[cutZpos,stockPoints[0][1]], "cut"] )
      break
      case "front":
        machinePoints.push( [[cutZpos ,stockPoints[2][1]],[cutZpos, -diam], "cut"] )
        machinePoints.push( [[cutZpos, -diam],[cutZpos,stockPoints[2][1]], "cut"] )
      break
    }
  }
  return machinePoints
}

function renderTool(posX, posY,toolId, isToolSetup){
    let context = isToolSetup ? ctx2 : ctx
    if(isToolSetup){
      posX = posX
      posY = posY 
      drawRect('red',posX, posY, 3, 3,ctx2)
    }
    let toolType = tools[toolId].type;
    let isFlipped = tools[toolId].side == "back" ? -1 : 1;
    let insertWidth;
    let insertHeight
    let toolPts = [];

    switch(toolType){
      case "rhombic":
        insertWidth = tools[toolId].width;
        let toolAngleRad = ((90 - tools[toolId].angle)/2) * Math.PI / 180;
        let toolWidthCanvas = +thousToCanvasX(insertWidth).toFixed(0);

        let difY =  (Math.cos(toolAngleRad) * toolWidthCanvas)
        let difX = (Math.sin(toolAngleRad) * toolWidthCanvas)
        let verts = [ 
          {x:  difX ,   y:  (difY * isFlipped)}, 
          {x:  difX + difY ,   y:  (difY * isFlipped) + (difX * isFlipped)},
          {x:  difY ,   y:  (difX * isFlipped)}
          ]
        toolPts.push([posX, posY])

        for (let v = 0; v < verts.length; v++) {
          const rotated = rotateAroundPivot(verts[v].x, verts[v].y, posX, posY, (( 90- (tools[toolId].anglePosition ?? 90)  )* Math.PI / 180));
          toolPts.push([rotated.x, rotated.y])
        }
        toolPts.push([posX, posY])
      break

      case "groove":
        insertWidth = thousToCanvasX(tools[toolId].width);
        insertHeight = thousToCanvasX(tools[toolId].height);
        toolPts.push( [posX, posY ]);
        toolPts.push( [posX + insertWidth ,   posY ]);
        toolPts.push( [posX + insertWidth  ,  posY + (insertHeight * isFlipped) ]);
        toolPts.push( [posX ,   posY + (insertHeight * isFlipped)  ]);
        toolPts.push( [posX, posY ]);
        break
      case "circle":
        insertWidth = thousToCanvasX(tools[toolId].width);
        let numberOfSides = 12;
        toolPts.push (posX +  insertWidth * Math.cos(0) + insertWidth, posY +  insertWidth *  Math.sin(0) + insertWidth);          
        for (var i = 1; i <= numberOfSides+1;i += 1) {
          toolPts.push ([(posX + insertWidth * Math.cos(i * 2 * Math.PI / numberOfSides)) +insertWidth, (posY + insertWidth * Math.sin(i * 2 * Math.PI / numberOfSides)) +( isFlipped * insertWidth)]);
        }
        break
    } 
    context.strokeStyle = "#000000";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(toolPts[0][0],toolPts[0][1]);
    for(let i= 1; i<toolPts.length; i++){
      context.lineTo(toolPts[i][0],toolPts[i][1]);
    }
    context.stroke();
}

function addRendertoList(posX, posY,toolId){
  let exportSimcutPoints = [];

  let toolType = tools[toolId].type;
  let isFlipped = tools[toolId].side == "front" ? -1 : 1;
  let insertWidth;
  let insertHeight
  let toolPts = [];

  switch(toolType){
    case "rhombic":
      insertWidth = tools[toolId].width;
      let toolAngleRad = ((90 - tools[toolId].angle)/2) * Math.PI / 180;
      let positionAngleRad = isFlipped * (90 - tools[toolId].anglePosition) * Math.PI / 180;

      let toolWidth = +insertWidth;

        let difY =  (Math.cos(toolAngleRad) * toolWidth)
        let difX = (Math.sin(toolAngleRad) * toolWidth)
        let verts = [ 
          {x:  difX ,   y:  (difY * isFlipped)}, 
          {x:  difX + difY ,   y:  (difY * isFlipped) + (difX * isFlipped)},
          {x:  difY ,   y:  (difX * isFlipped)}
          ]

        toolPts.push([posX, posY])

        for (let i = 0; i < verts.length; i++) {
          const v = verts[i];
          const r = rotateAroundPivot(v.x, v.y, posX, posY, positionAngleRad);
          toolPts.push([r.x, r.y])
        }
        toolPts.push([posX, posY])
    break

    case "groove":
      insertWidth = +(tools[toolId].width);
      insertHeight = +(tools[toolId].height);
      toolPts.push( [posX, posY ]);
      toolPts.push( [posX + insertWidth ,   posY ]);
      toolPts.push( [posX + insertWidth  ,  posY + (insertHeight * isFlipped) ]);
      toolPts.push( [posX ,   posY + (insertHeight * isFlipped)  ]);
      toolPts.push( [posX, posY ]);
      break
    case "circle":
      insertWidth = +(tools[toolId].width);
      let numberOfSides = 12;
      toolPts.push (posX +  insertWidth * Math.cos(0), posY +  insertWidth *  Math.sin(0));          
      
      for (var i = 1; i <= numberOfSides+1;i += 1) {
        toolPts.push ([(posX + insertWidth * Math.cos(i * 2 * Math.PI / numberOfSides)) +insertWidth, (posY + insertWidth * Math.sin(i * 2 * Math.PI / numberOfSides)) +( isFlipped * insertWidth)]);
      }
      break
  } 
  if(isSimulating){
    for(let i=0; i<toolPts.length; i++){ exportSimcutPoints.push([toolPts[i][0],toolPts[i][1]]) }
    simcutPoints.push(exportSimcutPoints)
  }
}

function rotateAroundPivot(XPos, YPos, pivotX, pivotY, angleRad){
  const coseno = Math.cos(angleRad);
  const seno = Math.sin(angleRad);
  return {
    x: pivotX + XPos * coseno - YPos * seno,
    y: pivotY + XPos * seno + YPos * coseno
  };
}

function renderToolFromParams(){
  let dir = $toolSideLbl.textContent == "front" ? -1 : + 1; 
  let isFlipped = $toolSideLbl.textContent == "back" ? -1 : 1;

  let posX = ($toolPreviewCanvas.width/2);
  let posY = ($toolPreviewCanvas.height/2) + dir * thousToCanvasX($toolWidthInput.value) /2;

  let insertWidth;
  let insertHeight
  let drawTracking = true;
  let editToolType = tools[currEditingTool].type;
  switch(editToolType){
    case "rhombic":
      insertWidth = $toolWidthInput.value;
      let toolAngleRad = ((90 - $toolAngleInput.value) / 2) * Math.PI / 180;
      let positionAngleRad = (90 - $anglePosition.value) * Math.PI / 180;

      let toolWidthCanvas = +thousToCanvasX(insertWidth).toFixed(0);

      let dx = Math.sin(toolAngleRad) * toolWidthCanvas;
      let dy = Math.cos(toolAngleRad) * toolWidthCanvas;

      ctx2.beginPath();
      if (drawTracking) drawRect('red', posX, posY, 3, 3, ctx2);

      const verts = [
        {x: 0, y: 0},
        {x: dx, y: dy * isFlipped},
        {x: dx + dy, y: (dy * isFlipped) + (dx * isFlipped)},
        {x: dy, y: dx * isFlipped}
      ];
      
      const r0 = rotateAroundPivot(verts[0].x, verts[0].y, posX, posY, positionAngleRad);
      ctx2.moveTo(r0.x, r0.y);
      for (let i = 1; i < verts.length; i++){
        const v = verts[i];
        const r = rotateAroundPivot(v.x, v.y, posX, posY, positionAngleRad);
        ctx2.lineTo(r.x, r.y);
      }
      ctx2.lineTo(r0.x, r0.y);
      ctx2.stroke();
    break

    case "groove":
      insertWidth = thousToCanvasX($toolWidthInput.value);
      insertHeight = thousToCanvasX($toolHeightInput.value);
      ctx2.beginPath();
      if(drawTracking) drawRect('red',posX, posY, 3, 3,ctx2)

      ctx2.moveTo( posX, posY );
      ctx2.lineTo( posX + insertWidth ,   posY );
      ctx2.lineTo( posX + insertWidth  ,  posY + (insertHeight * isFlipped) );
      ctx2.lineTo( posX ,   posY + (insertHeight * isFlipped)  );
      ctx2.lineTo( posX, posY );
      ctx2.stroke();
      break

    case "circle":
      posX = ($toolPreviewCanvas.width/2);
      posY = ($toolPreviewCanvas.height/2);
      insertWidth = thousToCanvasX($toolWidthInput.value);
      let numberOfSides = 12;
      ctx2.beginPath();
      if(drawTracking) drawRect('red',posX, posY, 3, 3,ctx2)
      ctx2.moveTo (posX +  insertWidth * Math.cos(0), posY +  insertWidth *  Math.sin(0));          
      
      for (var i = 1; i <= numberOfSides;i += 1) {
        ctx2.lineTo (posX + insertWidth * Math.cos(i * 2 * Math.PI / numberOfSides), posY + insertWidth * Math.sin(i * 2 * Math.PI / numberOfSides));
      }
      ctx2.strokeStyle = "#000000";
      ctx2.lineWidth = 1;
      ctx2.stroke();
      break
  } 
}
function getToolVerticePos(posX, posY,toolId){
  let toolType = tools[toolId].type;
  let isFlipped = tools[toolId].side == "back" ? 1 : -1;
  let insertWidth;
  let insertHeight
  let vertex = [];
  switch(toolType){
    case "rhombic":
      insertWidth = tools[toolId].width;
      let toolAngleRad = ((90 - tools[toolId].angle)/2) * Math.PI / 180;
      let positionAngleRad = isFlipped * (90 - tools[toolId].anglePosition) * Math.PI / 180;

      let toolWidthCanvas = +(insertWidth);

        let difY =  (Math.cos(toolAngleRad) * toolWidthCanvas)
        let difX = (Math.sin(toolAngleRad) * toolWidthCanvas)
        let verts = [ 
          {x:  difX ,   y:  (difY * isFlipped)}, 
          {x:  difX + difY ,   y:  (difY * isFlipped) + (difX * isFlipped)},
          {x:  difY ,   y:  (difX * isFlipped)}
          ]
        vertex.push([posX, posY])
        for (let i = 0; i < verts.length; i++) {
          const v = verts[i];
          const r = rotateAroundPivot(v.x, v.y, posX, posY, positionAngleRad);
          vertex.push([r.x, r.y])
        }
        vertex.push([posX, posY])
    break

    case "groove":
      insertWidth = (tools[toolId].width);
      insertHeight = (tools[toolId].height);

      vertex.push([posX, posY]);
      vertex.push([+posX + +insertWidth ,   posY ]);
      vertex.push([+posX + +insertWidth  ,  posY + (insertHeight * isFlipped) ]);
      vertex.push([posX ,   posY + (insertHeight * isFlipped)]);
      break

    case "circle":
      insertWidth = (tools[toolId].width);
      let numberOfSides = 12;
      vertex.push (posX +  insertWidth * Math.cos(0), posY +  insertWidth *  Math.sin(0));          
      for (var i = 1; i <= numberOfSides+1;i += 1) {
        vertex.push ([(posX + insertWidth * Math.cos(i * 2 * Math.PI / numberOfSides)) +insertWidth, (posY + insertWidth * Math.sin(i * 2 * Math.PI / numberOfSides)) +( isFlipped * insertWidth)]);
      }
      break
  }
  return vertex;
}

function updateToolList(){
  while ($toolList.firstChild) {
    $toolList.removeChild($toolList.firstChild);
  }

  while ($selectToolDropdown.firstChild) {
    $selectToolDropdown.removeChild($selectToolDropdown.firstChild);
  }

  tools.map((tool,index)=>{
    //adding to tools list
    var parentDiv = document.createElement('div');
    parentDiv.setAttribute('class', 'row unitTool');
    var type = tool.type + " " +index;
    var Label = document.createElement('label');
    var Node = document.createTextNode(type + " ");
    var editToolBtn = document.createElement('button');

    var editToolIcon = document.createElement('span');
    editToolIcon.setAttribute('class', 'material-symbols-outlined');
    editToolIcon.textContent= "edit";
    editToolBtn.appendChild(editToolIcon);

    editToolBtn.addEventListener('click', ()=>{ setCurrTool(index); } )

    Label.appendChild(Node);
    parentDiv.appendChild(Label);
    parentDiv.appendChild(editToolBtn);
    $toolList.appendChild(parentDiv);

    //adding to select tool dd
    var parentDiv = document.createElement('div');
    var type = tool.type + " " +index;
    var selectBtn = document.createElement('button');
    var Node = document.createTextNode(type + " ");
    
    selectBtn.setAttribute('class', 'toolBtn');
    selectBtn.appendChild(Node);
    parentDiv.appendChild(selectBtn);
    $selectToolDropdown.appendChild(selectBtn);

    selectBtn.addEventListener('click', ()=>{
      selectedTool = index;
      hide($selectToolDropdown);
      $openSelectToolDropdown.textContent = type; 
    } )
  });
  reCalcOps();
}

function generateEntry(){
  let lengthVal = $entryLen.value;
  if (!lengthVal || !entryStyle) return 
  let isFlipped = tools[selectedTool].side == "back" ? 1 : -1;
  let aproach = [];
  let retract = [];

  let firstPointX = currOpPoints[0][0][0];
  let firstPointY = currOpPoints[0][0][1];

  let lastPointX = currOpPoints[currOpPoints.length-1][1][0];
  let lastPointY = currOpPoints[currOpPoints.length-1][1][1];
  switch(entryStyle) {
    case "top":
      aproach.push([[firstPointX,firstPointY + (lengthVal * isFlipped)], [firstPointX, firstPointY],"entry"]);
      retract.push([[lastPointX, lastPointY], [lastPointX, lastPointY + (lengthVal * isFlipped)],"exit"]);
    break
    case "flat":
      aproach.push([[firstPointX + +lengthVal,firstPointY], [firstPointX, firstPointY],"entry"]);
      retract.push([[lastPointX, lastPointY], [lastPointX + +lengthVal, lastPointY ],"exit"]);
    break
    case "angle":
      aproach.push([[firstPointX + (lengthVal * Math.cos(45)),firstPointY + (lengthVal * Math.cos(45) * isFlipped)], [firstPointX, firstPointY],"entry"]);
      retract.push([[lastPointX, lastPointY], [lastPointX + (lengthVal * Math.cos(45)), lastPointY + (lengthVal * Math.cos(45) * isFlipped)],"exit"]);
    break
  }

  currOpPoints.unshift(aproach[0]);
  currOpPoints.push(retract[0]);
}

function generateAproach(){
  let aproach = [];
  let aproachX = miscPoints[selectedAproach][0];
  let aproachY = miscPoints[selectedAproach][1];

  let firstPointX = currOpPoints[0][0][0];
  let firstPointY = currOpPoints[0][0][1];

  switch(aproachStyle){
    case "firstXthenZ":
      aproach.push([[+aproachX, +aproachY],[+aproachX,+firstPointY],"aproach"]);
      aproach.push([[+aproachX,+firstPointY],[+firstPointX,+firstPointY],"aproach"]);
      currOpPoints.unshift(aproach[1]);
      currOpPoints.unshift(aproach[0]);
    break
    case "firstZthenX":
      aproach.push([[+aproachX, +aproachY],[+firstPointX,+aproachY],"aproach"]);
      aproach.push([[+firstPointX,+aproachY],[+firstPointX,+firstPointY],"aproach"]);
      currOpPoints.unshift(aproach[1]);
      currOpPoints.unshift(aproach[0]);
    break
    case "direct":
      aproach = [[+aproachX, +aproachY],[+firstPointX,+firstPointY],"aproach"];
      currOpPoints.unshift(aproach);
    break
    // case "circle": // old method before creating retract
    //   aproach.push([[+aproachX,+ aproachY],[+aproachX,+firstPointY],"aproach"])
    //   aproach.push([[+aproachX,+firstPointY],[+firstPointX,+firstPointY],"aproach"])
    //   retract.push([[+lastPointX,+lastPointY], [+aproachX, +lastPointY],"aproach"]);
    //   retract.push([[+aproachX, +lastPointY], [+aproachX, +aproachY],"aproach"]);
    //   currOpPoints.unshift(aproach[1]);
    //   currOpPoints.unshift(aproach[0]);
    //   currOpPoints.push(retract[0]);
    //   currOpPoints.push(retract[1]);
    // break
    // case "invCircle":
    //   aproach.push([[+aproachX, +aproachY],[+firstPointX, +aproachY],"aproach"])
    //   aproach.push([[+firstPointX, +aproachY],[+firstPointX,+firstPointY],"aproach"])
    //   retract.push([[+lastPointX,+lastPointY], [+lastPointX, +aproachY],"aproach"]);
    //   retract.push([[+lastPointX, +aproachY], [+aproachX, +aproachY],"aproach"]);
    //   currOpPoints.unshift(aproach[1]);
    //   currOpPoints.unshift(aproach[0]);
    //   currOpPoints.push(retract[0]);
    //   currOpPoints.push(retract[1]);
    // break
  }
}

function generateRetract(){
  let retract = [];
  let aproachX = miscPoints[selectedRetract][0];
  let aproachY = miscPoints[selectedRetract][1]

  let lastPointX = currOpPoints[currOpPoints.length-1][1][0]
  let lastPointY = currOpPoints[currOpPoints.length-1][1][1]
  switch(retractStyle){
    case "firstXthenZ":
      retract.push([[+lastPointX,+lastPointY], [+lastPointX, +aproachY],"aproach"]);
      retract.push([[+lastPointX, +aproachY], [+aproachX, +aproachY],"aproach"]);

      currOpPoints.push(retract[0]);
      currOpPoints.push(retract[1]);
    break
    case "firstZthenX":
      retract.push([[+lastPointX,+lastPointY], [+aproachX, +lastPointY],"aproach"]);
      retract.push([[+aproachX, +lastPointY], [+aproachX, +aproachY],"aproach"]);

      currOpPoints.push(retract[0]);
      currOpPoints.push(retract[1]);
    break
    case "direct":
      retract = [[+lastPointX,+lastPointY], [+aproachX, +aproachY],"aproach"];
      currOpPoints.push(retract);
    break
  }
}

function CalcOperations(){
  switch(camOperation){
    case "profile":
      if(selectedTool == null){
        show($messagePopup);
        $alertMessage.textContent = "Please Choose a tool";
        return
      }
      if(!((tools[selectedTool].side == "back" && turretPos == "top") || (tools[selectedTool].side == "front" && turretPos == "bottom") )) {
        show($messagePopup);
        $alertMessage.textContent = "Error, face side does not match tool side";
        return
      }
      if($stockLeftProfile.value == "" || $dopProfile.value == ""  || $nopProfile.value == "" ){
        show($messagePopup);
        $alertMessage.textContent = "Error, choose all profile parameters";
        return
      }
      if(selectedLine != null && selectedLine != undefined)  {
        currOpPoints = generateProfile(selectedLine, $stockLeftProfile.value,$dopProfile.value,$nopProfile.value, turretPos);
      }
      break
    case "rough":
      if(selectedTool == null){
        show($messagePopup);
        $alertMessage.textContent = "Please Choose a tool";
        return
      }
      currOpPoints = generateRough($initialLenRough.value, $finalLenRough.value, $finishDiameterRough.value, $dopRough.value);
      break
    case "groove":
      if(selectedTool == null){
        show($messagePopup);
        $alertMessage.textContent = "Please Choose a tool";
        return
      }
      currOpPoints = generateParting($lengthParting.value,$diamterParting.value ?? 0 )
      break
    case "finish":
      if(selectedTool == null){
        show($messagePopup);
        $alertMessage.textContent = "Please Choose a tool"
        return
      }
      currOpPoints = generateFinish();
      break
  }
  if(!currOpPoints) return
  generateEntry();
  if(selectedAproach != null && currOpPoints) generateAproach();
  if(selectedRetract != null && currOpPoints) generateRetract();
  let outlines = [];
  currOpPaths = [];
  // <--------- CREATES INSERT OUTLINES ----------->
  outlines = getInsertOutlines(currOpPoints);

  var OLIntersectedAndLoneLyAndOrdered = [];
  OLIntersectedAndLoneLyAndOrdered = processOutlines (outlines);
  
  // <--------- CREATE PATH2D ----------->
  currOpPathPoints = OLIntersectedAndLoneLyAndOrdered;
  currOpPaths = createAndMirrorPaths(OLIntersectedAndLoneLyAndOrdered);
  isCurrOpError = false;
}

function processOutlines (OLs){
  var OLIntersectedAndLoneLyAndOrdered = [];
  for(let i=0; i<OLs.length; i++){ 
    let slope = (+OLs[i][0][1][1] - +OLs[i][0][0][1]) / (+OLs[i][0][1][0] -+OLs[i][0][0][0])
    if(!((tools[selectedTool].type == "groove" || tools[selectedTool].type == "circle" ) && (slope == -Infinity || slope == +Infinity || slope == 0 ))){
    let OLIntersected = intersect(OLs, i); //intersect
    let OLIntersectedAndLoneLy = lonelyParent(OLIntersected); //remove lonely
    OLIntersectedAndLoneLyAndOrdered.push(orderOutLines(OLIntersectedAndLoneLy)); // order and get list of points

    }else{ //enters here if tool is groove and performing horizontal or vertical cut
      switch(tools[selectedTool].type){
        case "groove":
          switch (slope){
            case 0:
              let grooveptsH = getGroovePointsHorizontal(currOpPoints[i]);
              OLIntersectedAndLoneLyAndOrdered.push(grooveptsH);
              break
            case Infinity:
            case -Infinity:
              let grooveptsV = getGroovePointsVertical(currOpPoints[i]);
              OLIntersectedAndLoneLyAndOrdered.push(grooveptsV);
            break
          }
        break
        case "circle":
          switch (slope){
            case 0:
              let circleptsH = geCirclePointsHorizontal(currOpPoints[i]);
              OLIntersectedAndLoneLyAndOrdered.push(circleptsH);
              break
            case Infinity:
            case -Infinity:
              let circleptsV = getCirclePointsVertical(currOpPoints[i]);
              OLIntersectedAndLoneLyAndOrdered.push(circleptsV);
            break
          }
        break
      }
    }
  }
  return OLIntersectedAndLoneLyAndOrdered
}

function isPointInArray(point, array){
  for(let i in array){
    if(array[i][0] == array[i][0] && point[1] == array[i][1] ) return i
  }
  return false
}

function createAndMirrorPaths(outlines){
  let outputPaths = []
  for(let i=0; i<outlines.length; i++){ 
    let path = new Path2D;
    path.moveTo(thousToCanvasX(outlines[i][0][0]) + displacement.x,thousToCanvasY(outlines[i][0][1]) + displacement.y);
    for(let j=1; j<outlines[i].length; j++){
      path.lineTo(thousToCanvasX(outlines[i][j][0]) + displacement.x,thousToCanvasY(outlines[i][j][1]) + displacement.y);
    }
    path.closePath();
    outputPaths.push(path);
  }
  // <--------- GENERATE MIRROR ----------->
  for(let i=0; i<outlines.length; i++){ // each line of a path containing two final draws of tool and conections between vertices
    let mirrorpath = new Path2D;
    mirrorpath.moveTo(thousToCanvasX(outlines[i][0][0])+ displacement.x,mirrorYCanvas(thousToCanvasY(outlines[i][0][1])+ displacement.y) );
    for(let j=1; j<outlines[i].length; j++){
      mirrorpath.lineTo(thousToCanvasX(outlines[i][j][0])+ displacement.x,mirrorYCanvas(thousToCanvasY(outlines[i][j][1])+ displacement.y));
    }
    mirrorpath.closePath();
    outputPaths.push(mirrorpath);
  }
  return outputPaths;
}

function lonelyLine(flatenned, line){
  if(flatenned.filter(x => x[0] == line[0][0] && x[1] == line[0][1] ).length > 1){
    if(flatenned.filter(x => x[0] == line[1][0] && x[1] == line[1][1] ).length > 1) return false
  }
  return true
}

function intersection(p0x, p0y, p1x, p1y, p2x, p2y, p3x, p3y) {
  let l0x = p0x.toFixed(0),
      l0y = p0y.toFixed(0),
      l1x = p1x.toFixed(0),
      l1y = p1y.toFixed(0),
      l2x = p2x.toFixed(0),
      l2y = p2y.toFixed(0),
      l3x = p3x.toFixed(0),
      l3y = p3y.toFixed(0)

  var d1x = l1x - l0x,
      d1y = l1y - l0y,
      d2x = l3x - l2x,
      d2y = l3y - l2y
      // determinator
      if(d1x >0){
        l0x = p0x;
        l1x = l1x; 
      }else{
        l0x = p0x;
        l1x = l1x; 
      }
      if(d1y >0){
        l0y = p0y;
        l1y = p1y; 
      }else{
        l0y = p0y;
        l1y = p1y; 
      }
      if(d2x >0){
        l2x = p2x;
        l3x = l3x; 
      }else{
        l2x = p2x;
        l3x = l3x; 
      }
      if(d2y >0){
        l2y = p2y;
        l3y = p3y; 
      }else{
        l2y = p2y;
        l3y = p3y; 
      }
      d1x = l1x - l0x,
      d1y = l1y - l0y,
      d2x = l3x - l2x,
      d2y = l3y - l2y

      var d = d1x * d2y - d2x * d1y,
      px, py, s, t;

  if (d) { // intersecting and not parallel
    px = l0x - l2x;
    py = l0y - l2y;
    s = (d1x * py - d1y * px) / d;
    if (s > .05 && s < .95) {
      t = (d2x * py - d2y * px) / d;
      if (t > .05 && t < .95) { return {x: p0x + (t * d1x), y: p0y + (t * d1y)} }
    }
  }
  return null
}

function getGroovePointsHorizontal(cutPoints){
  let outputPoints = [];
  let dir = tools[selectedTool].side == "back" ? 1 : -1

  let wt = (tools[selectedTool].width);

    if( cutPoints[1][0] < cutPoints[0][0]){
      outputPoints.push(cutPoints[1]);
      outputPoints.push([cutPoints[1][0], (cutPoints[1][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[0][0]+wt, (cutPoints[0][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[0][0]+wt, cutPoints[0][1]]);
    }

    else{
      outputPoints.push(cutPoints[0]);
      outputPoints.push([cutPoints[0][0], (cutPoints[0][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[1][0]+wt, (cutPoints[1][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[1][0]+wt, cutPoints[1][1]]);
    }
  return outputPoints;
}

function getGroovePointsVertical(cutPoints){
  let dir = tools[selectedTool].side == "back" ? 1 : -1
  let outputPoints = [];
  let wt = +(tools[selectedTool].width);

    if( cutPoints[1][1] < cutPoints[0][1] && dir != -1){
      outputPoints.push(cutPoints[1]);
      outputPoints.push([cutPoints[1][0], (cutPoints[0][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[1][0] + wt, (cutPoints[0][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[1][0] + wt, cutPoints[1][1]]);
    }

    else{
      outputPoints.push(cutPoints[0]);
      outputPoints.push([cutPoints[0][0], (cutPoints[1][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[0][0] + wt, (cutPoints[1][1] + dir * tools[selectedTool].height)]);
      outputPoints.push([cutPoints[0][0] + wt, cutPoints[0][1]]);
    }
  return outputPoints;
}

function getCirclePointsVertical(cutPoints){
  let outputPoints = [];
  let wt = +(tools[selectedTool].width);
  let numberOfSides = 12;
  let posXlow,posYlow,posXHigh,posYHigh

    if( cutPoints[1][1] > cutPoints[0][1]){
      posXlow = cutPoints[1][0];
      posYlow = cutPoints[1][1];
      posXHigh = cutPoints[0][0];
      posYHigh = cutPoints[0][1];
    }
    else{
      posXlow = cutPoints[0][0];
      posYlow = cutPoints[0][1];
      posXHigh = cutPoints[1][0];
      posYHigh = cutPoints[1][1];
    }

    outputPoints.push([posXlow +  wt * Math.cos(0), posYlow +  wt *  Math.sin(0)]);           
    for (var i = 1; i <= numberOfSides/2;i += 1) {
      outputPoints.push([posXlow + wt * Math.cos(i * 2 * Math.PI / numberOfSides), posYlow + wt * Math.sin(i * 2 * Math.PI / numberOfSides)]);
    }
    for (var i = numberOfSides/2; i <= numberOfSides;i += 1) {
      outputPoints.push([posXHigh + wt * Math.cos(i * 2 * Math.PI / numberOfSides), posYHigh + wt * Math.sin(i * 2 * Math.PI / numberOfSides)]);
    }
  return outputPoints;
}

function geCirclePointsHorizontal(cutPoints){
  let outputPoints = [];
  let wt = +(tools[selectedTool].width);
  let numberOfSides = 12;
  let posXlow,posYlow,posXHigh,posYHigh

    if( cutPoints[1][0] > cutPoints[0][0]){
      posXlow = cutPoints[1][0];
      posYlow = cutPoints[1][1];
      posXHigh = cutPoints[0][0];
      posYHigh = cutPoints[0][1];
    }
    else{
      posXlow = cutPoints[0][0];
      posYlow = cutPoints[0][1];
      posXHigh = cutPoints[1][0];
      posYHigh = cutPoints[1][1];
    }
    let dir = tools[selectedTool].side == "back" ? 1 : -1

    outputPoints.push([posXlow +  wt * Math.cos(0)  + (wt), posYlow +  wt *  Math.sin(0) + (dir * wt)]);           

    for (var i = numberOfSides/4; i <= numberOfSides - numberOfSides/4;i += 1) {
      outputPoints.push([posXHigh + wt * Math.cos(i * 2 * Math.PI / numberOfSides)  + (wt) , posYHigh + wt * Math.sin(i * 2 * Math.PI / numberOfSides) + (dir * wt)]);
    }
    for (var i = numberOfSides - numberOfSides/4; i <= numberOfSides;i += 1) {
      outputPoints.push([posXlow + wt * Math.cos(i * 2 * Math.PI / numberOfSides)+ ( wt), posYlow + wt * Math.sin(i * 2 * Math.PI / numberOfSides) + (dir * wt)]);
    }
    outputPoints.push([posXlow +  wt * Math.cos(0), posYlow +  wt *  Math.sin(0)]);           
    for (var i = 1; i <= numberOfSides/4;i += 1) {
      outputPoints.push([posXlow + wt * Math.cos(i * 2 * Math.PI / numberOfSides) + ( wt), posYlow + wt * Math.sin(i * 2 * Math.PI / numberOfSides) + (dir * wt)]);
    }
  return outputPoints;
}

function getInsertOutlines(cutPoints, midPoint = null){
  let outputOutlines = [];
  let index1, index2
  switch(midPoint){
    case "first":
      index1=0
      index2=line.length-1
    break
    case "last":
      index1=line.length-1
      index2=1
    break
    default:
      index1=0
      index2=1
    break
  }
  for(let i=0;i<cutPoints.length;i++){
    let line = cutPoints[i]; // current single movement inside operation
    if(!line.type){
      let initPoint = getToolVerticePos((line[index1][0]),(line[index1][1]),selectedTool) //vertices of initial point
      let finishPoint = getToolVerticePos((line[index2][0]),(line[index2][1]),selectedTool) //vertices of final point
      let currLineVertices = []; //all vertces within this line, for rhombic would be 12
    
      for(let j=0;j<initPoint.length;j++){
        currLineVertices.push([initPoint[j],finishPoint[j]]);
        if(j+1<initPoint.length){
          currLineVertices.push([initPoint[j],initPoint[j+1]]);
          currLineVertices.push([finishPoint[j],finishPoint[j+1]]);
        }else if(j+1 ==initPoint.length ){
          currLineVertices.push([initPoint[0],initPoint[initPoint.length-1]]);
          currLineVertices.push([finishPoint[0],finishPoint[initPoint.length-1]]);
        }
      }
      outputOutlines.push(currLineVertices);
    }
  }
  return outputOutlines;
}

function orderOutLines(cleanOutlines){
  let orderedpath = [],
      usedLines = [];
  for(let m=0; m<cleanOutlines.length; m++){ // iterates through all lines
    loop2:
      if(usedLines.indexOf(m)<0){  //checks if current checking line is not already used
        for(let j=0; j<cleanOutlines.length; j++){ //iterates again through all lines to compare agains first one
          let index = m==0? 0 : usedLines[usedLines.length-1];     
          if(j!=index && usedLines.indexOf(j)<0){ // checks that we are not comparing the same line and that compared against line does not have been used befoire
            for (let k=0; k<=1;k++){  
               //iterates through both end points of first line 0 and 1
              let x1 = cleanOutlines[index][k][0];
              let y1 = cleanOutlines[index][k][1];
              for (let l=0; l<=1;l++){
                let x2 = cleanOutlines[j][l][0];
                let y2 = cleanOutlines[j][l][1];
                if(x1 == x2 && y1 == y2){ //compares lines
                  usedLines.push(m);
                  usedLines.push(j);
                  if(m==0) {
                    orderedpath.push(cleanOutlines [m][Math.abs(1-k)]);
                    orderedpath.push(cleanOutlines[m][k]);
                  }
                  orderedpath.push(cleanOutlines[j][Math.abs(1-l)])
                  if(m=0) usedLines.push(m);
                  break loop2;
                }
              }
            }
          }
        }
      }
  }
  return orderedpath;
}

function mirrorYCanvas(ypos){ 
  let CL = (((thousToCanvasY(stockPoints[2][1]) - thousToCanvasY(stockPoints[1][1]))/2) + thousToCanvasY(stockPoints[1][1])+ displacement.y) 
  return ypos < CL ? CL - (ypos - CL) : CL + (CL - ypos)
}

function drawGridAndCL(){
  drawLines("blue",[[0, $canvas.height / 2 / renderScale],[$canvas.width / renderScale, $canvas.height / 2 / renderScale]], false);
  $("#distanceLabel").textContent = "Viewport " + 4 * (1 / renderScale) + "in x " + (4 * (1 / renderScale)) / 2 + "in";


  if(drawGrid){  // draw grid
    let width = 4 * (1 / renderScale);
    let height = width / 2;
    for (let i = -width/2; i < 2* width; i++) {
      ctx.beginPath();
      ctx.lineWidth = 0.2;
      ctx.moveTo((($canvas.width / width) * i * 1) / renderScale + displacement.x, 0 );
      ctx.lineTo( (($canvas.width / width) * i * 1) / renderScale + displacement.x, ($canvas.height * 1) / renderScale  );
      ctx.stroke();
    }
    for (let i = - height/2; i < 2*height; i++) {
      ctx.beginPath();
      ctx.lineWidth = 0.2;
      ctx.moveTo(0 , (($canvas.height / height) * i * 1) / renderScale  + displacement.y);
      ctx.lineTo($canvas.width * (1 / renderScale) ,(($canvas.height / height) * i * 1) / renderScale + displacement.y);
      ctx.stroke();
    }
    ctx.lineWidth = 1;
  }
}

function drawStockLeft(){
  for(let i=0; i<operations.length;i++){
    if(operations[i].paths){
      let prevPaths = createAndMirrorPaths(operations[i].paths);
      drawPathsFn(prevPaths)
    }
  }
}

function deleteCurrTool(){
  tools.splice(currEditingTool,1);
  loadToolData(-1)
  clearToolCanvas();
  isRecalcNeeded(currEditingTool, true);
  updateToolList();
}

function togglecurrToolSide(){
  tools[currEditingTool].side = tools[currEditingTool].side == "back" ? "front" : "back"
  $toolSideLbl.textContent = $toolSideLbl.textContent == "back" ? "front" : "back"
  clearToolCanvas();
  renderToolFromParams();
}

function setCurrTool(tool){
  currEditingTool = tool;
  setToolTypeParams(tools[tool].type);
  loadToolData(tool);
  clearToolCanvas();
  renderToolFromParams();
}

function loadToolData(index){
  if(index>=0 && tools[index].WO) { setValInput($toolWOInput,tools[index].WO) }
  if(index>=0 && tools[index].width) { setValInput($toolWidthInput,tools[index].width) }
  if(index>=0 && tools[index].height) { setValInput($toolHeightInput,tools[index].height) }
  if(index>=0 && tools[index].angle) { setValInput($toolAngleInput,tools[index].angle) }
  if(index>=0 && tools[index].side) { 
    $toolSideLbl.textContent = tools[index].side
  }else{  $toolSideLbl.textContent = ""; }
  if(index>=0 && tools[index].type == "rhombic") { setValInput($anglePosition,tools[index].anglePosition ?? 90) }

  let toolType = tools[index] ? tools[index].type : "";
  $toolTypeDropDownBtn.textContent = "" + toolType;
}

function setToolTypeParams(type){
  let selectedTool = toolTypeDict[type];
  if(selectedTool) {  enableInput($toolWOInput) }else{ disableInput($toolWOInput);}
  if(selectedTool  && selectedTool.width) {  enableInput($toolWidthInput) }else{ disableInput($toolWidthInput);}
  if(selectedTool  && selectedTool.height) { enableInput($toolHeightInput) }else{ disableInput($toolHeightInput); }
  if(selectedTool  && selectedTool.angle) { enableInput($toolAngleInput) }else{ disableInput($toolAngleInput); }
  if(selectedTool && selectedTool.anglePosition) { enableInput($anglePosition) }else{ disableInput($anglePosition); }
}

function disableInput(element){
  element.disabled = true;
  element.value = "";
}

function enableInput(element){
  element.disabled = false;
  element.value = "";
}

function setValInput(element, val){
  element.disabled = false;
  element.value = val;
}

function resetNewOpParams(){
  currNewOpParams = {
    type: "",
    angle: 0,
    width: 0,
    side: "front"
  }
}

function drawPathsFn(paths, color = null){
  currEditingTool = null;
  paths.forEach((path,index)=>{
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'blue';
    ctx.fillStyle = color ? color : "white";
    if(strokePaths) ctx.stroke(path); //TODO NEEDED TOP FIX STUFF
    ctx.fill(path)
    ctx.lineWidth = 1;
  })
}

function isRecalcNeeded(tool, del = false){
  operations.forEach((op, index) =>{
    if(op.tool == tool) {
      operations[index].status = (del == false ? "recalc" : "deletedTool")
      operations[index].tool = null;
    }
  })
}

function drawPart(){
  if (points.length) {  //draw part
    drawLines(null,points,true);
    if (mirrorPoints) drawLines(null,mirrorPoints,true);
    editing = false;
  } 

  for(let arcIndex in arcs){
    let arcData = arcs[arcIndex].arcData;
    ctx.beginPath(); 
    ctx.arc(thousToCanvasX(arcData.center.x )+ displacement.x, thousToCanvasY(arcData.center.y )+ displacement.y, thousToCanvasX(arcData.radius), -arcData.startAngle, -arcData.endAngle, arcData.isAnticlockwise);
    ctx.stroke();

    ctx.beginPath(); 
    ctx.arc(thousToCanvasX(arcData.center.x )+ displacement.x, thousToCanvasY(-arcData.center.y )+ displacement.y, thousToCanvasX(arcData.radius), arcData.startAngle, arcData.endAngle, !arcData.isAnticlockwise);
    ctx.stroke();
  }
}

function intersect(outlinesInput, i){
  let intersectedOutput = []
  for(let j=0; j<outlinesInput[i].length; j++){//iterates through all lines
    let intersected = false;
    for(let k=0; k<outlinesInput[i].length; k++){  // (COMPARISON BETWEEN ALL OTHERS)
      if(j != k) {
        let p0x = thousToCanvasX(outlinesInput[i][j][0][0]);
        let p0y = thousToCanvasY(outlinesInput[i][j][0][1]);
        let p1x = thousToCanvasX(outlinesInput[i][j][1][0]);
        let p1y = thousToCanvasY(outlinesInput[i][j][1][1]);
        let p2x = thousToCanvasX(outlinesInput[i][k][0][0]);
        let p2y = thousToCanvasY(outlinesInput[i][k][0][1]);
        let p3x = thousToCanvasX(outlinesInput[i][k][1][0]);
        let p3y = thousToCanvasY(outlinesInput[i][k][1][1]);

        ctx.lineWidth = 1;
        let intersectionPoint = intersection(p0x, p0y, p1x, p1y, p2x, p2y, p3x, p3y);
        if(intersectionPoint){
          intersected = true;
          break
        }
      }
    }
    if(!intersected) { intersectedOutput.push(outlinesInput[i][j]); }
  }
  return intersectedOutput;
}

function lonelyParent(OLIntersectedInput){
  let lonelyOutput = []
  for (let l=0;l<OLIntersectedInput.length;l++){
    if(!lonelyLine(OLIntersectedInput.flat(1), OLIntersectedInput[l])) lonelyOutput.push(OLIntersectedInput[l]);
  }
  return lonelyOutput
}

function closeAllPopups(id = ""){
  let popups = document.getElementsByClassName("pu");
  for (let i = 0; i < popups.length; i++) { if(popups[i].id != id){ popups[i].classList.add("invisible") } }
}

function deletePoint(){
  switch(pointType){
    case "part":
      arcs = arcs.filter(arc => arc.arcData.index != selectedPoint);
      arcs.forEach(item=>{
        if(item.arcData.index > selectedPoint) item.arcData.index -=1;
      })
      constraints = constraints.filter(constraint => constraint.item1 != selectedPoint && constraint.item2 != selectedPoint);
      points.splice(selectedPoint,1);
      constraints.forEach(item=>{
        if(item.item1 > selectedPoint) item.item1 -=1;
        if(item.item2 > selectedPoint) item.item2 -=1;
      })
      break
    default:
      miscPoints.splice(selectedPoint,1);
      break
  }
  calcMirror();
  reRender();
}

function download(filename, text) {
  var element = document.createElement('a');
  element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(text));
  element.setAttribute('download', filename);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

function introduceLoadedData(loadTools = false){
  operations = loadedProject.operations;
  if (loadTools)tools = loadedProject.tools;
  points = loadedProject.part ?? [];
  miscPoints = loadedProject.miscPoints ?? [];
  zero = loadedProject.workOffset;
  $woPosZ.value = zero;
  stockPoints = loadedProject.stock ?? null;
  constraints = loadedProject.constraints ?? [];
  arcs = loadedProject.arcs ?? [];
  if (stockPoints.length) $stockDiameter.value =(stockPoints[0][1] * 2);
  if (stockPoints.length) $stockLength.value = Math.abs(stockPoints[0][0] - stockPoints[2][0]);
  updateStockPath();
  updateToolList();
  reCalcOps();
  calcMirror();
  reRender();
}

function findClosestPoint(x,y, pointArray){
  let closestIndex = null;
  let closestDist = Infinity;
  pointArray.forEach((point, index) => {
    let dist = Math.sqrt(Math.abs(point[0] - canvasToThousX(x)) ** 2 + Math.abs(point[1] - canvasToThousY(y)) ** 2);
    if (dist < closestDist) {
      closestDist = dist;
      closestIndex = index;
    }
  });
  return closestIndex;
}
function resetAproachPoint(){
  closestPoint = null;
  pointType = null;
  $SetAproachBtn.textContent = "no aproach";
  $SetRetractBtn.textContent = "no retract";
  selectedAproach = null;
  selectedRetract = null;
  retractStyle = null;
  aproachStyle = null;
  reRender(true);
}

function moveOpUp(index){
  if(index > 0){
    let temp = operations[index-1];
    operations[index-1] = operations[index];
    operations[index] = temp;
    reCalcOps();
  }  
}

function moveOpDown(index){
  if(index < operations.length -1){
    let temp = operations[index+1];
    operations[index+1] = operations[index];
    operations[index] = temp;
    reCalcOps();
  }
}

function updateConstraintsList() {
  while ($constraintsList.firstChild) {
    $constraintsList.removeChild($constraintsList.firstChild);
  }
  constraints.forEach((constraint, index) => {
    if(constraint.item2 == selectedPoint || constraint.item1 == selectedPoint){
      let li = document.createElement("li");
      li.classList.add("constraint-item");
      // li.textContent = index + 1;

      let delBtn = document.createElement("button");
      let delConstraintIcon = document.createElement("span");
      delConstraintIcon.classList.add("material-symbols-outlined");
      delConstraintIcon.textContent = "delete";
      delBtn.appendChild(delConstraintIcon);

      let input = document.createElement("button");
      input.classList.add("constraint-input");
      input.textContent = constraint.item1;
      if(constraint.item1 == selectedPoint) input.disabled = true;

      let input2 = document.createElement("button");
      input2.textContent = constraint.item2;
      if(constraint.item2 == selectedPoint) input2.disabled = true;
      input2.classList.add("constraint-input");

      input2.onclick = () => {
        if(constraint.type == "fixed") return;
        isSelecting = "constraintSelectPoint2";
        currEditingConstraint = index;
        input2.style.backgroundColor = "#34d399";
      }

      let typeDD = document.createElement("button");
      typeDD.textContent = constraint.type == "none" ? "no Type" :constraint.type;

      let typeDDContainer = document.createElement("div");

      typeDDContainer.classList.add("pu");
      typeDDContainer.classList.add("constraintDD");
      let XDistBtn = document.createElement("button");
      XDistBtn.textContent = "X Dist";

      XDistBtn.onclick = () => {
        constraint.type = "XDist";
        typeDD.textContent = "X Dist";
        typeDDContainer.classList.add("invisible");
        reRender();
      }

      let YDistBtn = document.createElement("button");
      YDistBtn.textContent = "Y Dist";

      YDistBtn.onclick = () => {
        constraint.type = "YDist";
        typeDD.textContent = "Y Dist";
        typeDDContainer.classList.add("invisible");
        reRender();
      }

      let fixedBtn = document.createElement("button");
      fixedBtn.textContent = "Fixed";

      fixedBtn.onclick = () => {
        constraint.type = "fixed";
        typeDD.textContent = "fixed";
        constraint.item2 = null;
        typeDDContainer.classList.add("invisible");
        reRender();
      }
      typeDDContainer.appendChild(XDistBtn);
      typeDDContainer.appendChild(YDistBtn);
      typeDDContainer.appendChild(fixedBtn);
      typeDDContainer.classList.add("dropdown-content","invisible");
      
      typeDD.onclick = () => {
        if(typeDDContainer.classList.contains("invisible")){
          closeAllPopups("ALL");
          typeDDContainer.classList.remove("invisible");
        } else{
          closeAllPopups("ALL");
        }
      }
      typeDD.style.width = "70px";
      
      let valueInput = document.createElement("input");
      valueInput.type = "number";
      valueInput.value = constraint.value ?? 0;
      valueInput.classList.add("constraint-value-input");
      valueInput.step = .1;
      valueInput.onchange = (e) => {
        constraint.value = parseFloat(e.target.value);
        applyConstraint(constraint);
        calcMirror();
        reRender();
      }
      let ref1Text =document.createElement("span");
      ref1Text.textContent =" item 1";

      let ref2Text =document.createElement("span");
      ref2Text.textContent =" item 2";

      let valueText =document.createElement("span")
      valueText.textContent ="value ";

      li.appendChild(ref1Text);
      li.appendChild(input);
      li.appendChild(typeDDContainer);
      li.appendChild(ref2Text);
      li.appendChild(input2);
      li.appendChild(typeDD);
      li.appendChild(valueText);
      li.appendChild(valueInput);

      delBtn.onclick = () => {
        constraints.splice(index, 1);
        updateConstraintsList();
        reRender();
      }
      li.appendChild(delBtn);
      $constraintsList.appendChild(li);
    }
  });
};

function applyConstraint(constraint){
  let editIndex = constraint.type == "YDist" ? 1 :(constraint.type == "XDist" ? 0 : -1);
  if(editIndex == -1) return
  if(constraints.filter(c => (c.item1 == constraint.item2) && c.type == "fixed").length > 0 ){
    let NewYPos = +points[constraint.item2][editIndex] +constraint.value;
    points[constraint.item1][editIndex] = NewYPos >= 0 ? NewYPos : 0;
  }else{
    let NewYPos = +points[constraint.item1][editIndex] + Number(constraint.value.toFixed(5));
    points[constraint.item2][editIndex] = NewYPos >= 0 ? NewYPos.toFixed(5) : 0;
  }
}

function updateConstraints(){
  constraints.forEach(item=>{
    applyConstraint(item)
  });
}

function show(el){
   switch(el.length){
    case undefined:
      el.classList.remove('invisible');
    break;
    default:
      el.forEach((element) => {
        element.classList.remove('invisible');
      });
    break;
  }
}

function hide(el){
  switch(el.length){
    case undefined:
      el.classList.add('invisible');
    break;
    default:
      el.forEach((element) => { element.classList.add('invisible'); });
    break;
  }
}

calcMirror();
$inputX.disabled = true;
$inputY.disabled = true;
resetNewOpParams();
if (tools && tools.length){
  isRecalcNeeded(tools.length-1);
  updateToolList();
}
$cad.classList.add("selected-btn");
resetOpParams()
reRender();
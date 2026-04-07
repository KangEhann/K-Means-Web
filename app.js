let map = L.map('map').setView([-2.5, 118], 5);
let markers = [];
let dataPoints = [];

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
.addTo(map);

function addPoint(){
  let lat = parseFloat(document.getElementById("lat").value);
  let lng = parseFloat(document.getElementById("lng").value);

  if(!lat || !lng) return alert("Isi koordinat!");

  dataPoints.push([lat, lng]);

  let marker = L.marker([lat,lng]).addTo(map);
  markers.push(marker);

  document.getElementById("total").innerText = dataPoints.length;
}

function runKMeans(){
  let k = parseInt(document.getElementById("k").value);

  if(dataPoints.length < k){
    alert("Data kurang!");
    return;
  }

  let centroids = dataPoints.slice(0, k);
  let clusters = [];

  for(let i=0;i<10;i++){
    clusters = Array.from({length:k}, ()=>[]);

    dataPoints.forEach(p=>{
      let distances = centroids.map(c =>
        Math.hypot(p[0]-c[0], p[1]-c[1])
      );

      let minIndex = distances.indexOf(Math.min(...distances));
      clusters[minIndex].push(p);
    });

    centroids = clusters.map(cluster=>{
      let avgX = cluster.reduce((sum,p)=>sum+p[0],0)/cluster.length;
      let avgY = cluster.reduce((sum,p)=>sum+p[1],0)/cluster.length;
      return [avgX, avgY];
    });
  }

  showClusters(clusters);
}

function showClusters(clusters){
  let colors = ["red","blue","green","orange","purple"];

  markers.forEach(m=>map.removeLayer(m));
  markers=[];

  clusters.forEach((cluster,i)=>{
    cluster.forEach(p=>{
      let marker = L.circleMarker(p,{
        color: colors[i % colors.length]
      }).addTo(map);

      markers.push(marker);
    });
  });
}

function saveData(){
  localStorage.setItem("data", JSON.stringify(dataPoints));
  alert("Tersimpan!");
}

function loadData(){
  let data = JSON.parse(localStorage.getItem("data")) || [];
  dataPoints = data;

  dataPoints.forEach(p=>{
    let marker = L.marker(p).addTo(map);
    markers.push(marker);
  });

  document.getElementById("total").innerText = dataPoints.length;
}

function reset(){
  location.reload();
}